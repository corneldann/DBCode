/**
 * Connection Profile Manager
 * Manages connection profiles, history, and favorites for Redshift connections
 */

import * as vscode from 'vscode';

export interface ConnectionProfile {
    id: string;
    name: string;
    host: string;
    database: string;
    tenantId: string;
    clientId: string;
    region: string;
    description?: string;
    tags?: string[];
    createdAt: Date;
    lastUsed?: Date;
    isFavorite: boolean;
    isDefault: boolean;
}

export interface RedshiftSettings {
    defaultHost?: string;
    defaultDatabase?: string;
    defaultRegion?: string;
    connectionHistory: ConnectionProfile[];
    favoriteConnections: ConnectionProfile[];
    maxHistoryEntries: number;
    autoSaveConnections: boolean;
}

export interface ConnectionValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}

export class ConnectionProfileManager {
    private static readonly STORAGE_KEY = 'redshift.connectionProfiles';
    private static readonly HISTORY_KEY = 'redshift.connectionHistory';
    private static readonly SETTINGS_KEY = 'redshift.settings';
    
    private context: vscode.ExtensionContext;    private profiles: Map<string, ConnectionProfile> = new Map();
    private settings!: RedshiftSettings;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.loadProfiles();
        this.loadSettings();
    }

    /**
     * Load connection profiles from storage
     */
    private async loadProfiles(): Promise<void> {
        try {
            const storedProfiles = await this.context.globalState.get<ConnectionProfile[]>(
                ConnectionProfileManager.STORAGE_KEY, 
                []
            );
            
            this.profiles.clear();
            storedProfiles.forEach(profile => {
                this.profiles.set(profile.id, {
                    ...profile,
                    createdAt: new Date(profile.createdAt),
                    lastUsed: profile.lastUsed ? new Date(profile.lastUsed) : undefined
                });
            });
        } catch (error) {
            console.error('Failed to load connection profiles:', error);
            vscode.window.showErrorMessage('Failed to load connection profiles');
        }
    }

    /**
     * Load settings from VS Code configuration
     */
    private loadSettings(): void {
        const config = vscode.workspace.getConfiguration('redshift');
        this.settings = {
            defaultHost: config.get('defaultHost'),
            defaultDatabase: config.get('defaultDatabase'),
            defaultRegion: config.get('defaultRegion', 'us-east-1'),
            connectionHistory: [],
            favoriteConnections: [],
            maxHistoryEntries: config.get('maxHistoryEntries', 10),
            autoSaveConnections: config.get('autoSaveConnections', true)
        };
    }

    /**
     * Save profiles to storage
     */
    private async saveProfiles(): Promise<void> {
        try {
            const profileArray = Array.from(this.profiles.values());
            await this.context.globalState.update(
                ConnectionProfileManager.STORAGE_KEY, 
                profileArray
            );
        } catch (error) {
            console.error('Failed to save connection profiles:', error);
            throw new Error('Failed to save connection profiles');
        }
    }

    /**
     * Create a new connection profile
     */
    async createProfile(
        name: string,
        host: string,
        database: string,
        tenantId: string,
        clientId: string,
        region: string,
        options?: {
            description?: string;
            tags?: string[];
            isFavorite?: boolean;
            isDefault?: boolean;
        }
    ): Promise<ConnectionProfile> {
        // Validate input
        const validation = this.validateConnectionParams({ host, database, tenantId, clientId, region });
        if (!validation.isValid) {
            throw new Error(`Invalid connection parameters: ${validation.errors.join(', ')}`);
        }

        // Check for duplicate names
        const existingProfile = Array.from(this.profiles.values()).find(p => p.name === name);
        if (existingProfile) {
            throw new Error(`Profile with name "${name}" already exists`);
        }

        // If setting as default, remove default from other profiles
        if (options?.isDefault) {
            this.profiles.forEach(profile => {
                profile.isDefault = false;
            });
        }

        const profile: ConnectionProfile = {
            id: this.generateProfileId(),
            name,
            host,
            database,
            tenantId,
            clientId,
            region,
            description: options?.description,
            tags: options?.tags || [],
            createdAt: new Date(),
            isFavorite: options?.isFavorite || false,
            isDefault: options?.isDefault || false
        };

        this.profiles.set(profile.id, profile);
        await this.saveProfiles();

        return profile;
    }

    /**
     * Update an existing connection profile
     */
    async updateProfile(id: string, updates: Partial<ConnectionProfile>): Promise<ConnectionProfile> {
        const profile = this.profiles.get(id);
        if (!profile) {
            throw new Error(`Profile with ID ${id} not found`);
        }

        // Validate connection parameters if they're being updated
        if (updates.host || updates.database || updates.tenantId || updates.clientId || updates.region) {
            const params = {
                host: updates.host || profile.host,
                database: updates.database || profile.database,
                tenantId: updates.tenantId || profile.tenantId,
                clientId: updates.clientId || profile.clientId,
                region: updates.region || profile.region
            };
            
            const validation = this.validateConnectionParams(params);
            if (!validation.isValid) {
                throw new Error(`Invalid connection parameters: ${validation.errors.join(', ')}`);
            }
        }

        // If setting as default, remove default from other profiles
        if (updates.isDefault) {
            this.profiles.forEach(p => {
                if (p.id !== id) {p.isDefault = false;}
            });
        }

        const updatedProfile = { ...profile, ...updates };
        this.profiles.set(id, updatedProfile);
        await this.saveProfiles();

        return updatedProfile;
    }

    /**
     * Delete a connection profile
     */
    async deleteProfile(id: string): Promise<void> {
        if (!this.profiles.has(id)) {
            throw new Error(`Profile with ID ${id} not found`);
        }

        this.profiles.delete(id);
        await this.saveProfiles();
    }

    /**
     * Get all connection profiles
     */
    getAllProfiles(): ConnectionProfile[] {
        return Array.from(this.profiles.values()).sort((a, b) => {
            // Sort by: default first, then favorites, then by last used, then by name
            if (a.isDefault !== b.isDefault) {return a.isDefault ? -1 : 1;}
            if (a.isFavorite !== b.isFavorite) {return a.isFavorite ? -1 : 1;}
            if (a.lastUsed && b.lastUsed) {return b.lastUsed.getTime() - a.lastUsed.getTime();}
            if (a.lastUsed && !b.lastUsed) {return -1;}
            if (!a.lastUsed && b.lastUsed) {return 1;}
            return a.name.localeCompare(b.name);
        });
    }

    /**
     * Get favorite profiles
     */
    getFavoriteProfiles(): ConnectionProfile[] {
        return this.getAllProfiles().filter(p => p.isFavorite);
    }

    /**
     * Get recently used profiles
     */
    getRecentProfiles(limit: number = 5): ConnectionProfile[] {
        return this.getAllProfiles()
            .filter(p => p.lastUsed)
            .sort((a, b) => (b.lastUsed!.getTime() - a.lastUsed!.getTime()))
            .slice(0, limit);
    }

    /**
     * Get default profile
     */
    getDefaultProfile(): ConnectionProfile | undefined {
        return Array.from(this.profiles.values()).find(p => p.isDefault);
    }

    /**
     * Get profile by ID
     */
    getProfile(id: string): ConnectionProfile | undefined {
        return this.profiles.get(id);
    }

    /**
     * Search profiles by name or tags
     */
    searchProfiles(query: string): ConnectionProfile[] {
        const lowerQuery = query.toLowerCase();
        return this.getAllProfiles().filter(profile => 
            profile.name.toLowerCase().includes(lowerQuery) ||
            profile.description?.toLowerCase().includes(lowerQuery) ||
            profile.tags?.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
            profile.host.toLowerCase().includes(lowerQuery) ||
            profile.database.toLowerCase().includes(lowerQuery)
        );
    }

    /**
     * Mark profile as used (updates lastUsed timestamp)
     */
    async markProfileUsed(id: string): Promise<void> {
        const profile = this.profiles.get(id);
        if (profile) {
            profile.lastUsed = new Date();
            await this.saveProfiles();
        }
    }

    /**
     * Toggle favorite status of a profile
     */
    async toggleFavorite(id: string): Promise<ConnectionProfile> {
        const profile = this.profiles.get(id);
        if (!profile) {
            throw new Error(`Profile with ID ${id} not found`);
        }

        profile.isFavorite = !profile.isFavorite;
        await this.saveProfiles();
        return profile;
    }

    /**
     * Validate connection parameters
     */
    validateConnectionParams(params: {
        host: string;
        database: string;
        tenantId: string;
        clientId: string;
        region: string;
    }): ConnectionValidationResult {
        const errors: string[] = [];
        const warnings: string[] = [];

        // Validate host
        if (!params.host || params.host.trim().length === 0) {
            errors.push('Host is required');
        } else if (!this.isValidHostname(params.host)) {
            errors.push('Host must be a valid hostname or IP address');
        }

        // Validate database
        if (!params.database || params.database.trim().length === 0) {
            errors.push('Database is required');
        } else if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(params.database)) {
            warnings.push('Database name should contain only letters, numbers, and underscores');
        }

        // Validate tenant ID (should be a GUID)
        if (!params.tenantId || params.tenantId.trim().length === 0) {
            errors.push('Tenant ID is required');
        } else if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.tenantId)) {
            errors.push('Tenant ID must be a valid GUID');
        }

        // Validate client ID (should be a GUID)
        if (!params.clientId || params.clientId.trim().length === 0) {
            errors.push('Client ID is required');
        } else if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.clientId)) {
            errors.push('Client ID must be a valid GUID');
        }

        // Validate region
        if (!params.region || params.region.trim().length === 0) {
            errors.push('Region is required');
        } else if (!/^[a-z]+-[a-z]+-\d+$/.test(params.region)) {
            warnings.push('Region should be in format like us-east-1');
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }

    /**
     * Generate a unique profile ID
     */
    private generateProfileId(): string {
        return `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Validate hostname/IP address
     */
    private isValidHostname(hostname: string): boolean {
        // Basic hostname validation
        const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        
        return hostnameRegex.test(hostname) || ipRegex.test(hostname);
    }

    /**
     * Export profiles to JSON
     */
    exportProfiles(): string {
        const profiles = this.getAllProfiles();
        return JSON.stringify(profiles, null, 2);
    }

    /**
     * Import profiles from JSON
     */
    async importProfiles(jsonData: string, options?: { overwrite?: boolean; skipDuplicates?: boolean }): Promise<{
        imported: number;
        skipped: number;
        errors: string[];
    }> {
        const result = { imported: 0, skipped: 0, errors: [] as string[] };
        
        try {
            const importedProfiles: ConnectionProfile[] = JSON.parse(jsonData);
            
            for (const profile of importedProfiles) {
                try {
                    // Check if profile already exists
                    const existingProfile = Array.from(this.profiles.values()).find(p => p.name === profile.name);
                    
                    if (existingProfile) {
                        if (options?.overwrite) {
                            await this.updateProfile(existingProfile.id, profile);
                            result.imported++;
                        } else if (options?.skipDuplicates) {
                            result.skipped++;
                        } else {
                            result.errors.push(`Profile "${profile.name}" already exists`);
                        }
                    } else {
                        await this.createProfile(
                            profile.name,
                            profile.host,
                            profile.database,
                            profile.tenantId,
                            profile.clientId,
                            profile.region,
                            {
                                description: profile.description,
                                tags: profile.tags,
                                isFavorite: profile.isFavorite,
                                isDefault: false // Never import as default
                            }
                        );
                        result.imported++;
                    }
                } catch (error) {
                    result.errors.push(`Failed to import profile "${profile.name}": ${error}`);
                }
            }
        } catch (error) {
            result.errors.push(`Invalid JSON format: ${error}`);
        }

        return result;
    }
}
