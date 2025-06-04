/**
 * Query History Manager
 * Manages storage and retrieval of query execution history with search and filtering capabilities
 */

import * as vscode from 'vscode';
import { QueryResult, QueryMetadata } from './query-executor';

export interface QueryHistoryEntry {
    id: string;
    sql: string;
    timestamp: Date;
    executionTime: number;
    rowCount: number;
    status: 'success' | 'error';
    errorMessage?: string;
    connectionProfile?: string;
    metadata?: QueryMetadata;
    tags?: string[];
    isFavorite: boolean;
    notes?: string;
}

export interface QuerySearchOptions {
    text?: string;
    dateRange?: {
        start: Date;
        end: Date;
    };
    status?: 'success' | 'error';
    connectionProfile?: string;
    tags?: string[];
    limit?: number;
    offset?: number;
}

export interface QueryHistoryStatistics {
    totalQueries: number;
    successfulQueries: number;
    failedQueries: number;
    averageExecutionTime: number;
    mostUsedTables: string[];
    queryTypeDistribution: { [type: string]: number };
    dailyQueryCounts: { [date: string]: number };
}

export class QueryHistoryManager {
    private static readonly STORAGE_KEY = 'redshift.queryHistory';
    private static readonly FAVORITES_KEY = 'redshift.favoriteQueries';
    private static readonly SETTINGS_KEY = 'redshift.historySettings';

    private history: Map<string, QueryHistoryEntry> = new Map();
    private favorites: Set<string> = new Set();    private settings: {
        maxHistoryEntries: number;
        retentionDays: number;
        autoSaveEnabled: boolean;
        includeSystemQueries: boolean;
    } = {
        maxHistoryEntries: 1000,
        retentionDays: 90,
        autoSaveEnabled: true,
        includeSystemQueries: false
    };

    constructor(private context: vscode.ExtensionContext) {
        this.loadSettings();
        this.loadHistory();
        this.loadFavorites();
        this.startPeriodicCleanup();
    }

    /**
     * Add a query execution to history
     */
    async addQuery(
        sql: string,
        result: QueryResult,
        connectionProfile?: string,
        tags?: string[]
    ): Promise<string> {
        const entry: QueryHistoryEntry = {
            id: this.generateEntryId(),
            sql: sql.trim(),
            timestamp: new Date(),
            executionTime: result.executionTime,
            rowCount: result.rowCount,
            status: 'success',
            connectionProfile,
            metadata: result.metadata,
            tags: tags || [],
            isFavorite: false,
            notes: ''
        };

        this.history.set(entry.id, entry);
        await this.saveHistory();

        // Trigger cleanup if we exceed max entries
        if (this.history.size > this.settings.maxHistoryEntries) {
            await this.cleanupOldEntries();
        }

        return entry.id;
    }

    /**
     * Add a failed query to history
     */
    async addFailedQuery(
        sql: string,
        errorMessage: string,
        executionTime: number,
        connectionProfile?: string
    ): Promise<string> {
        const entry: QueryHistoryEntry = {
            id: this.generateEntryId(),
            sql: sql.trim(),
            timestamp: new Date(),
            executionTime,
            rowCount: 0,
            status: 'error',
            errorMessage,
            connectionProfile,
            tags: [],
            isFavorite: false,
            notes: ''
        };

        this.history.set(entry.id, entry);
        await this.saveHistory();

        return entry.id;
    }

    /**
     * Search query history with filtering options
     */
    searchHistory(options: QuerySearchOptions = {}): QueryHistoryEntry[] {
        let results = Array.from(this.history.values());

        // Filter by text search
        if (options.text) {
            const searchTerm = options.text.toLowerCase();
            results = results.filter(entry => 
                entry.sql.toLowerCase().includes(searchTerm) ||
                entry.notes?.toLowerCase().includes(searchTerm) ||
                entry.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        // Filter by date range
        if (options.dateRange) {
            results = results.filter(entry => 
                entry.timestamp >= options.dateRange!.start &&
                entry.timestamp <= options.dateRange!.end
            );
        }

        // Filter by status
        if (options.status) {
            results = results.filter(entry => entry.status === options.status);
        }

        // Filter by connection profile
        if (options.connectionProfile) {
            results = results.filter(entry => 
                entry.connectionProfile === options.connectionProfile
            );
        }

        // Filter by tags
        if (options.tags && options.tags.length > 0) {
            results = results.filter(entry =>
                options.tags!.some(tag => entry.tags?.includes(tag))
            );
        }

        // Sort by timestamp (newest first)
        results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        // Apply pagination
        if (options.offset) {
            results = results.slice(options.offset);
        }
        if (options.limit) {
            results = results.slice(0, options.limit);
        }

        return results;
    }

    /**
     * Get query history entry by ID
     */
    getEntry(id: string): QueryHistoryEntry | undefined {
        return this.history.get(id);
    }

    /**
     * Get recent queries (last N queries)
     */
    getRecentQueries(limit: number = 10): QueryHistoryEntry[] {
        return this.searchHistory({ limit });
    }

    /**
     * Get favorite queries
     */
    getFavoriteQueries(): QueryHistoryEntry[] {
        return Array.from(this.history.values())
            .filter(entry => entry.isFavorite)
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }

    /**
     * Toggle favorite status of a query
     */
    async toggleFavorite(id: string): Promise<boolean> {
        const entry = this.history.get(id);
        if (!entry) {
            return false;
        }

        entry.isFavorite = !entry.isFavorite;
        
        if (entry.isFavorite) {
            this.favorites.add(id);
        } else {
            this.favorites.delete(id);
        }

        await this.saveHistory();
        await this.saveFavorites();
        return entry.isFavorite;
    }

    /**
     * Add notes to a query
     */
    async addNotes(id: string, notes: string): Promise<boolean> {
        const entry = this.history.get(id);
        if (!entry) {
            return false;
        }

        entry.notes = notes;
        await this.saveHistory();
        return true;
    }

    /**
     * Add tags to a query
     */
    async addTags(id: string, tags: string[]): Promise<boolean> {
        const entry = this.history.get(id);
        if (!entry) {
            return false;
        }

        entry.tags = [...new Set([...(entry.tags || []), ...tags])];
        await this.saveHistory();
        return true;
    }

    /**
     * Remove tags from a query
     */
    async removeTags(id: string, tags: string[]): Promise<boolean> {
        const entry = this.history.get(id);
        if (!entry) {
            return false;
        }

        entry.tags = entry.tags?.filter(tag => !tags.includes(tag)) || [];
        await this.saveHistory();
        return true;
    }

    /**
     * Delete a query from history
     */
    async deleteQuery(id: string): Promise<boolean> {
        if (!this.history.has(id)) {
            return false;
        }

        this.history.delete(id);
        this.favorites.delete(id);
        await this.saveHistory();
        await this.saveFavorites();
        return true;
    }

    /**
     * Clear all history
     */
    async clearHistory(): Promise<void> {
        this.history.clear();
        this.favorites.clear();
        await this.saveHistory();
        await this.saveFavorites();
    }

    /**
     * Get query history statistics
     */
    getStatistics(): QueryHistoryStatistics {
        const entries = Array.from(this.history.values());
        
        const successful = entries.filter(e => e.status === 'success');
        const failed = entries.filter(e => e.status === 'error');
        
        // Calculate average execution time
        const avgExecTime = successful.length > 0
            ? successful.reduce((sum, e) => sum + e.executionTime, 0) / successful.length
            : 0;

        // Find most used tables
        const tableUsage: { [table: string]: number } = {};
        entries.forEach(entry => {
            entry.metadata?.tables.forEach(table => {
                tableUsage[table] = (tableUsage[table] || 0) + 1;
            });
        });
        
        const mostUsedTables = Object.entries(tableUsage)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10)
            .map(([table]) => table);

        // Query type distribution
        const queryTypeDistribution: { [type: string]: number } = {};
        entries.forEach(entry => {
            const type = entry.metadata?.queryType || 'OTHER';
            queryTypeDistribution[type] = (queryTypeDistribution[type] || 0) + 1;
        });

        // Daily query counts (last 30 days)
        const dailyQueryCounts: { [date: string]: number } = {};
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        entries
            .filter(entry => entry.timestamp >= thirtyDaysAgo)
            .forEach(entry => {
                const dateKey = entry.timestamp.toISOString().split('T')[0];
                dailyQueryCounts[dateKey] = (dailyQueryCounts[dateKey] || 0) + 1;
            });

        return {
            totalQueries: entries.length,
            successfulQueries: successful.length,
            failedQueries: failed.length,
            averageExecutionTime: avgExecTime,
            mostUsedTables,
            queryTypeDistribution,
            dailyQueryCounts
        };
    }

    /**
     * Export history to JSON
     */
    exportHistory(): string {
        const exportData = {
            history: Array.from(this.history.values()),
            favorites: Array.from(this.favorites),
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };
        
        return JSON.stringify(exportData, null, 2);
    }

    /**
     * Import history from JSON
     */
    async importHistory(jsonData: string, options?: { 
        overwrite?: boolean; 
        mergeMode?: 'skip' | 'overwrite' | 'rename' 
    }): Promise<{
        imported: number;
        skipped: number;
        errors: string[];
    }> {
        const result = { imported: 0, skipped: 0, errors: [] as string[] };

        try {
            const importData = JSON.parse(jsonData);
            
            if (!importData.history || !Array.isArray(importData.history)) {
                result.errors.push('Invalid history data format');
                return result;
            }

            for (const entry of importData.history) {
                try {
                    // Validate entry structure
                    if (!entry.id || !entry.sql || !entry.timestamp) {
                        result.errors.push(`Invalid entry structure: ${entry.id || 'unknown'}`);
                        continue;
                    }

                    // Convert timestamp string back to Date
                    entry.timestamp = new Date(entry.timestamp);

                    // Handle existing entries
                    if (this.history.has(entry.id)) {
                        if (options?.overwrite) {
                            this.history.set(entry.id, entry);
                            result.imported++;
                        } else if (options?.mergeMode === 'rename') {
                            entry.id = this.generateEntryId();
                            this.history.set(entry.id, entry);
                            result.imported++;
                        } else {
                            result.skipped++;
                        }
                    } else {
                        this.history.set(entry.id, entry);
                        result.imported++;
                    }
                } catch (error) {
                    result.errors.push(`Failed to import entry ${entry.id}: ${error}`);
                }
            }

            // Import favorites if available
            if (importData.favorites && Array.isArray(importData.favorites)) {
                importData.favorites.forEach((id: string) => {
                    if (this.history.has(id)) {
                        this.favorites.add(id);
                        const entry = this.history.get(id);
                        if (entry) {
                            entry.isFavorite = true;
                        }
                    }
                });
            }

            await this.saveHistory();
            await this.saveFavorites();

        } catch (error) {
            result.errors.push(`JSON parsing failed: ${error}`);
        }

        return result;
    }

    /**
     * Load settings from VS Code configuration
     */
    private loadSettings(): void {
        const config = vscode.workspace.getConfiguration('redshift.history');
        this.settings = {
            maxHistoryEntries: config.get('maxEntries', 1000),
            retentionDays: config.get('retentionDays', 90),
            autoSaveEnabled: config.get('autoSave', true),
            includeSystemQueries: config.get('includeSystemQueries', false)
        };
    }

    /**
     * Load history from storage
     */
    private async loadHistory(): Promise<void> {
        try {
            const storedHistory = await this.context.globalState.get<QueryHistoryEntry[]>(
                QueryHistoryManager.STORAGE_KEY, 
                []
            );
            
            this.history.clear();
            storedHistory.forEach(entry => {
                // Convert timestamp string back to Date if needed
                if (typeof entry.timestamp === 'string') {
                    entry.timestamp = new Date(entry.timestamp);
                }
                this.history.set(entry.id, entry);
            });
        } catch (error) {
            console.error('Failed to load query history:', error);
        }
    }

    /**
     * Save history to storage
     */
    private async saveHistory(): Promise<void> {
        if (!this.settings.autoSaveEnabled) {
            return;
        }

        try {
            const historyArray = Array.from(this.history.values());
            await this.context.globalState.update(
                QueryHistoryManager.STORAGE_KEY, 
                historyArray
            );
        } catch (error) {
            console.error('Failed to save query history:', error);
        }
    }

    /**
     * Load favorites from storage
     */
    private async loadFavorites(): Promise<void> {
        try {
            const storedFavorites = await this.context.globalState.get<string[]>(
                QueryHistoryManager.FAVORITES_KEY, 
                []
            );
            
            this.favorites = new Set(storedFavorites);
        } catch (error) {
            console.error('Failed to load favorite queries:', error);
        }
    }

    /**
     * Save favorites to storage
     */
    private async saveFavorites(): Promise<void> {
        try {
            const favoritesArray = Array.from(this.favorites);
            await this.context.globalState.update(
                QueryHistoryManager.FAVORITES_KEY, 
                favoritesArray
            );
        } catch (error) {
            console.error('Failed to save favorite queries:', error);
        }
    }

    /**
     * Clean up old entries based on retention settings
     */
    private async cleanupOldEntries(): Promise<void> {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - this.settings.retentionDays);

        let entriesRemoved = 0;
        
        // Remove entries older than retention period
        for (const [id, entry] of this.history.entries()) {
            if (entry.timestamp < cutoffDate && !entry.isFavorite) {
                this.history.delete(id);
                this.favorites.delete(id);
                entriesRemoved++;
            }
        }

        // If still over limit, remove oldest non-favorite entries
        if (this.history.size > this.settings.maxHistoryEntries) {
            const sortedEntries = Array.from(this.history.entries())
                .filter(([, entry]) => !entry.isFavorite)
                .sort(([, a], [, b]) => a.timestamp.getTime() - b.timestamp.getTime());

            const toRemove = this.history.size - this.settings.maxHistoryEntries;
            for (let i = 0; i < Math.min(toRemove, sortedEntries.length); i++) {
                const [id] = sortedEntries[i];
                this.history.delete(id);
                this.favorites.delete(id);
                entriesRemoved++;
            }
        }

        if (entriesRemoved > 0) {
            await this.saveHistory();
            await this.saveFavorites();
            console.log(`Cleaned up ${entriesRemoved} old query history entries`);
        }
    }

    /**
     * Start periodic cleanup task
     */
    private startPeriodicCleanup(): void {
        // Run cleanup every 24 hours
        setInterval(async () => {
            await this.cleanupOldEntries();
        }, 24 * 60 * 60 * 1000);
    }

    /**
     * Generate unique entry ID
     */
    private generateEntryId(): string {
        return `query_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
