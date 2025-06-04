/**
 * Enhanced Query Executor
 * Provides advanced query execution with performance monitoring and result formatting
 */

import * as vscode from 'vscode';

export interface QueryResult {
    data: any[][];
    columns: ColumnInfo[];
    executionTime: number;
    rowCount: number;
    queryId?: string;
    performance?: QueryPerformance;
    metadata?: QueryMetadata;
}

export interface ColumnInfo {
    name: string;
    type: string;
    nullable: boolean;
    maxLength?: number;
    precision?: number;
    scale?: number;
}

export interface QueryPerformance {
    duration: number;
    bytesScanned: number;
    cost?: number;
    planSummary?: string;
    queueTime?: number;
    executionNodes?: number;
}

export interface QueryMetadata {
    database: string;
    schema?: string;
    tables: string[];
    queryType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'CREATE' | 'ALTER' | 'DROP' | 'OTHER';
    isReadOnly: boolean;
    timestamp: Date;
}

export interface QueryExecutionOptions {
    timeout?: number;
    maxRows?: number;
    includePerformanceData?: boolean;
    cacheResults?: boolean;
    profile?: string;
}

export interface QueryExecutionContext {
    connectionParams: any;
    sessionId?: string;
    userId?: string;
    workspaceId?: string;
}

export class QueryExecutor {
    private executionHistory: Map<string, QueryResult> = new Map();
    private activeQueries: Map<string, { 
        startTime: Date; 
        cancellationToken?: vscode.CancellationToken;
        promise?: Promise<QueryResult>;
    }> = new Map();

    constructor(
        private context: vscode.ExtensionContext,
        private connectionTool: any // Will be typed properly when integrated
    ) {}

    /**
     * Execute a SQL query with enhanced monitoring and result processing
     */
    async executeQuery(
        sql: string, 
        executionContext: QueryExecutionContext,
        options: QueryExecutionOptions = {}
    ): Promise<QueryResult> {
        const queryId = this.generateQueryId();
        const startTime = new Date();

        try {
            // Validate and sanitize query
            const queryMetadata = this.analyzeQuery(sql);
            
            // Apply execution options
            const processedSql = this.preprocessQuery(sql, options);
            
            // Track active query
            this.activeQueries.set(queryId, { startTime });

            // Execute query through connection tool
            const rawResult = await this.executeRawQuery(
                processedSql, 
                executionContext.connectionParams,
                options
            );

            // Process and enhance results
            const result: QueryResult = {
                data: rawResult.rows || [],
                columns: this.extractColumnInfo(rawResult.fields || []),
                executionTime: Date.now() - startTime.getTime(),
                rowCount: rawResult.rowCount || rawResult.rows?.length || 0,
                queryId,
                performance: await this.collectPerformanceData(queryId, startTime, options),
                metadata: queryMetadata
            };

            // Cache results if requested
            if (options.cacheResults) {
                this.cacheQueryResult(queryId, result);
            }

            // Clean up tracking
            this.activeQueries.delete(queryId);

            return result;

        } catch (error) {
            this.activeQueries.delete(queryId);
            throw this.enhanceQueryError(error, sql, queryId);
        }
    }

    /**
     * Cancel a running query
     */
    async cancelQuery(queryId: string): Promise<boolean> {
        const activeQuery = this.activeQueries.get(queryId);
        if (!activeQuery) {
            return false;
        }

        try {
            // TODO: Implement actual query cancellation through JDBC
            this.activeQueries.delete(queryId);
            return true;
        } catch (error) {
            console.error(`Failed to cancel query ${queryId}:`, error);
            return false;
        }
    }

    /**
     * Get information about currently running queries
     */
    getActiveQueries(): Array<{
        queryId: string;
        startTime: Date;
        duration: number;
    }> {
        const now = new Date();
        return Array.from(this.activeQueries.entries()).map(([queryId, info]) => ({
            queryId,
            startTime: info.startTime,
            duration: now.getTime() - info.startTime.getTime()
        }));
    }

    /**
     * Get cached query result
     */
    getCachedResult(queryId: string): QueryResult | undefined {
        return this.executionHistory.get(queryId);
    }

    /**
     * Clear query execution cache
     */
    clearCache(): void {
        this.executionHistory.clear();
    }

    /**
     * Execute raw query through connection tool
     */
    private async executeRawQuery(
        sql: string, 
        connectionParams: any, 
        options: QueryExecutionOptions
    ): Promise<any> {
        // This will integrate with the existing RedshiftJDBCOAuthTool
        // For now, returning a mock structure
        return await this.connectionTool.executeQuery({
            sql,
            ...connectionParams,
            timeout: options.timeout || 30000,
            maxRows: options.maxRows || 1000
        });
    }

    /**
     * Analyze query to extract metadata
     */
    private analyzeQuery(sql: string): QueryMetadata {
        const cleanSql = sql.trim().toLowerCase();
          // Determine query type
        let queryType: QueryMetadata['queryType'] = 'OTHER';
        if (cleanSql.startsWith('select')) {
            queryType = 'SELECT';
        } else if (cleanSql.startsWith('insert')) {
            queryType = 'INSERT';
        } else if (cleanSql.startsWith('update')) {
            queryType = 'UPDATE';
        } else if (cleanSql.startsWith('delete')) {
            queryType = 'DELETE';
        } else if (cleanSql.startsWith('create')) {
            queryType = 'CREATE';
        } else if (cleanSql.startsWith('alter')) {
            queryType = 'ALTER';
        } else if (cleanSql.startsWith('drop')) {
            queryType = 'DROP';
        }

        // Extract table references (simplified)
        const tableMatches = sql.match(/(?:from|join|into|update)\s+([a-zA-Z_][a-zA-Z0-9_]*(?:\.[a-zA-Z_][a-zA-Z0-9_]*)?)/gi);
        const tables = tableMatches?.map(match => 
            match.replace(/^(?:from|join|into|update)\s+/i, '').trim()
        ) || [];

        return {
            database: '', // Will be filled by caller
            tables: [...new Set(tables)], // Remove duplicates
            queryType,
            isReadOnly: queryType === 'SELECT',
            timestamp: new Date()
        };
    }

    /**
     * Preprocess query based on execution options
     */
    private preprocessQuery(sql: string, options: QueryExecutionOptions): string {
        let processedSql = sql.trim();

        // Add LIMIT clause if maxRows is specified and not already present
        if (options.maxRows && !processedSql.toLowerCase().includes('limit')) {
            if (processedSql.toLowerCase().startsWith('select')) {
                processedSql += ` LIMIT ${options.maxRows}`;
            }
        }

        return processedSql;
    }

    /**
     * Extract column information from query result fields
     */
    private extractColumnInfo(fields: any[]): ColumnInfo[] {
        return fields.map(field => ({
            name: field.name || '',
            type: field.dataTypeID ? this.mapDataType(field.dataTypeID) : 'unknown',
            nullable: field.nullable !== false,
            maxLength: field.columnLength,
            precision: field.precision,
            scale: field.scale
        }));
    }

    /**
     * Map PostgreSQL/Redshift data type IDs to readable names
     */
    private mapDataType(dataTypeID: number): string {
        const typeMap: { [key: number]: string } = {
            16: 'boolean',
            20: 'bigint',
            21: 'smallint',
            23: 'integer',
            25: 'text',
            700: 'real',
            701: 'double precision',
            1043: 'varchar',
            1082: 'date',
            1083: 'time',
            1114: 'timestamp',
            1184: 'timestamptz',
            1700: 'numeric'
        };
        
        return typeMap[dataTypeID] || `type_${dataTypeID}`;
    }

    /**
     * Collect performance data for the executed query
     */
    private async collectPerformanceData(
        queryId: string, 
        startTime: Date, 
        options: QueryExecutionOptions
    ): Promise<QueryPerformance | undefined> {
        if (!options.includePerformanceData) {
            return undefined;
        }

        try {
            // In a real implementation, this would query Redshift system tables
            // for performance metrics like STL_QUERY, SVL_QUERY_SUMMARY, etc.
            const duration = Date.now() - startTime.getTime();

            return {
                duration,
                bytesScanned: 0, // Would be retrieved from system tables
                cost: undefined,
                planSummary: undefined,
                queueTime: undefined,
                executionNodes: undefined
            };
        } catch (error) {
            console.warn('Failed to collect performance data:', error);
            return undefined;
        }
    }

    /**
     * Cache query result for potential reuse
     */
    private cacheQueryResult(queryId: string, result: QueryResult): void {
        // Implement size-based cache eviction if needed
        const maxCacheSize = 50;
        
        if (this.executionHistory.size >= maxCacheSize) {
            // Remove oldest entry
            const firstKey = this.executionHistory.keys().next().value;
            if (firstKey) {
                this.executionHistory.delete(firstKey);
            }
        }

        this.executionHistory.set(queryId, result);
    }

    /**
     * Enhance error information for better user experience
     */
    private enhanceQueryError(error: any, sql: string, queryId: string): Error {
        const enhancedError = new Error(`Query execution failed (${queryId}): ${error.message}`);
        
        // Add query context to error
        (enhancedError as any).queryId = queryId;
        (enhancedError as any).sql = sql;
        (enhancedError as any).originalError = error;

        // Add common troubleshooting suggestions
        let suggestions: string[] = [];
        
        if (error.message?.includes('permission')) {
            suggestions.push('Check if you have the necessary permissions for the referenced tables/schemas');
        }
        
        if (error.message?.includes('timeout')) {
            suggestions.push('Consider adding WHERE clauses to limit the data processed');
            suggestions.push('Try increasing the query timeout setting');
        }
        
        if (error.message?.includes('syntax')) {
            suggestions.push('Check SQL syntax - Redshift uses PostgreSQL-compatible SQL');
        }

        if (suggestions.length > 0) {
            (enhancedError as any).suggestions = suggestions;
        }

        return enhancedError;
    }

    /**
     * Generate unique query ID
     */
    private generateQueryId(): string {
        return `query_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Get execution statistics
     */
    getExecutionStatistics(): {
        totalQueriesExecuted: number;
        averageExecutionTime: number;
        cachedQueries: number;
        activeQueries: number;
    } {
        const executionTimes = Array.from(this.executionHistory.values())
            .map(result => result.executionTime);

        return {
            totalQueriesExecuted: this.executionHistory.size,
            averageExecutionTime: executionTimes.length > 0 
                ? executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length 
                : 0,
            cachedQueries: this.executionHistory.size,
            activeQueries: this.activeQueries.size
        };
    }
}
