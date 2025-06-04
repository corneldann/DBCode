/**
 * Schema Explorer
 * Provides interactive schema browsing and metadata management for Redshift databases
 */

import * as vscode from 'vscode';

export interface DatabaseSchema {
    name: string;
    tables: TableInfo[];
    views: ViewInfo[];
    functions: FunctionInfo[];
    procedures: ProcedureInfo[];
    schemas: SchemaInfo[];
    refreshedAt: Date;
}

export interface SchemaInfo {
    name: string;
    owner: string;
    description?: string;
    tables: TableInfo[];
    views: ViewInfo[];
}

export interface TableInfo {
    name: string;
    schema: string;
    type: 'table' | 'view' | 'materialized_view' | 'external_table';
    owner: string;
    columns: ColumnInfo[];
    indexes: IndexInfo[];
    constraints: ConstraintInfo[];
    statistics: TableStatistics;
    description?: string;
    tags?: string[];
    dependencies: TableDependency[];
    sampleData?: any[][];
    createdAt?: Date;
    lastModified?: Date;
}

export interface ColumnInfo {
    name: string;
    type: string;
    nullable: boolean;
    defaultValue?: string;
    maxLength?: number;
    precision?: number;
    scale?: number;
    description?: string;
    isPrimaryKey: boolean;
    isForeignKey: boolean;
    isUnique: boolean;
    ordinalPosition: number;
    statistics?: ColumnStatistics;
}

export interface ColumnStatistics {
    distinctValues?: number;
    nullPercentage?: number;
    minValue?: any;
    maxValue?: any;
    avgLength?: number;
    mostFrequentValues?: Array<{ value: any; count: number }>;
    dataQualityIssues?: string[];
}

export interface IndexInfo {
    name: string;
    type: 'btree' | 'hash' | 'bitmap' | 'compound' | 'interleaved' | 'distkey' | 'sortkey';
    columns: string[];
    isUnique: boolean;
    isPrimaryKey: boolean;
    definition: string;
}

export interface ConstraintInfo {
    name: string;
    type: 'primary_key' | 'foreign_key' | 'unique' | 'check' | 'not_null';
    columns: string[];
    referencedTable?: string;
    referencedColumns?: string[];
    definition: string;
}

export interface TableStatistics {
    rowCount: number;
    sizeInBytes: number;
    lastAnalyzed?: Date;
    distributionStyle?: string;
    sortKey?: string[];
    compressionRatio?: number;
    skewFactor?: number;
}

export interface ViewInfo {
    name: string;
    schema: string;
    definition: string;
    columns: ColumnInfo[];
    dependencies: TableDependency[];
    isUpdatable: boolean;
    description?: string;
}

export interface FunctionInfo {
    name: string;
    schema: string;
    returnType: string;
    parameters: ParameterInfo[];
    language: string;
    definition: string;
    description?: string;
}

export interface ProcedureInfo {
    name: string;
    schema: string;
    parameters: ParameterInfo[];
    language: string;
    definition: string;
    description?: string;
}

export interface ParameterInfo {
    name: string;
    type: string;
    mode: 'IN' | 'OUT' | 'INOUT';
    defaultValue?: string;
    description?: string;
}

export interface TableDependency {
    referencedTable: string;
    referencedSchema: string;
    dependencyType: 'foreign_key' | 'view_dependency' | 'function_dependency';
    columns?: string[];
}

export interface SchemaSearchOptions {
    query?: string;
    schemas?: string[];
    tableTypes?: ('table' | 'view' | 'materialized_view' | 'external_table')[];
    includeSystemTables?: boolean;
    includeColumns?: boolean;
    maxResults?: number;
}

export interface RelationshipDiagram {
    tables: Array<{
        name: string;
        schema: string;
        position: { x: number; y: number };
        columns: ColumnInfo[];
    }>;
    relationships: Array<{
        fromTable: string;
        fromSchema: string;
        fromColumns: string[];
        toTable: string;
        toSchema: string;
        toColumns: string[];
        type: 'one_to_one' | 'one_to_many' | 'many_to_many';
    }>;
}

export class SchemaExplorer {
    private schemaCache: Map<string, DatabaseSchema> = new Map();
    private lastRefresh: Map<string, Date> = new Map();
    private cacheTimeout = 5 * 60 * 1000; // 5 minutes

    constructor(
        private context: vscode.ExtensionContext,
        private connectionTool: any // Will be typed properly when integrated
    ) {}

    /**
     * Get complete database schema with caching
     */
    async getSchema(
        connectionParams: any, 
        forceRefresh: boolean = false
    ): Promise<DatabaseSchema> {
        const cacheKey = this.getCacheKey(connectionParams);
        const cached = this.schemaCache.get(cacheKey);
        const lastRefresh = this.lastRefresh.get(cacheKey);

        // Return cached data if it's still valid
        if (!forceRefresh && cached && lastRefresh) {
            const age = Date.now() - lastRefresh.getTime();
            if (age < this.cacheTimeout) {
                return cached;
            }
        }

        try {
            const schema = await this.fetchSchemaFromDatabase(connectionParams);
            this.schemaCache.set(cacheKey, schema);
            this.lastRefresh.set(cacheKey, new Date());
            return schema;
        } catch (error) {
            // Return cached data if available, even if expired
            if (cached) {
                console.warn('Schema refresh failed, returning cached data:', error);
                return cached;
            }
            throw error;
        }
    }

    /**
     * Search tables and views by name or description
     */
    async searchSchema(
        connectionParams: any,
        options: SchemaSearchOptions
    ): Promise<{
        tables: TableInfo[];
        views: ViewInfo[];
        totalResults: number;
    }> {
        const schema = await this.getSchema(connectionParams);
        let allTables = [...schema.tables];
        let allViews = [...schema.views];

        // Filter by schema
        if (options.schemas && options.schemas.length > 0) {
            allTables = allTables.filter(t => options.schemas!.includes(t.schema));
            allViews = allViews.filter(v => options.schemas!.includes(v.schema));
        }

        // Filter by table type
        if (options.tableTypes && options.tableTypes.length > 0) {
            allTables = allTables.filter(t => options.tableTypes!.includes(t.type));
        }

        // Text search
        if (options.query) {
            const searchTerm = options.query.toLowerCase();
            allTables = allTables.filter(t => 
                t.name.toLowerCase().includes(searchTerm) ||
                t.description?.toLowerCase().includes(searchTerm) ||
                (options.includeColumns && t.columns.some(c => 
                    c.name.toLowerCase().includes(searchTerm) ||
                    c.description?.toLowerCase().includes(searchTerm)
                ))
            );
            allViews = allViews.filter(v => 
                v.name.toLowerCase().includes(searchTerm) ||
                v.description?.toLowerCase().includes(searchTerm)
            );
        }

        // Filter system tables
        if (!options.includeSystemTables) {
            allTables = allTables.filter(t => 
                !t.schema.startsWith('pg_') && 
                !t.schema.startsWith('information_schema')
            );
            allViews = allViews.filter(v => 
                !v.schema.startsWith('pg_') && 
                !v.schema.startsWith('information_schema')
            );
        }

        const totalResults = allTables.length + allViews.length;

        // Apply limit
        if (options.maxResults) {
            const limit = options.maxResults;
            if (allTables.length > limit) {
                allTables = allTables.slice(0, limit);
                allViews = [];
            } else if (allTables.length + allViews.length > limit) {
                allViews = allViews.slice(0, limit - allTables.length);
            }
        }

        return {
            tables: allTables,
            views: allViews,
            totalResults
        };
    }

    /**
     * Get detailed table information including column statistics
     */
    async getTableDetails(
        connectionParams: any,
        schema: string,
        tableName: string,
        includeStatistics: boolean = true
    ): Promise<TableInfo | undefined> {
        const schemaData = await this.getSchema(connectionParams);
        const table = schemaData.tables.find(t => 
            t.schema === schema && t.name === tableName
        );

        if (!table) {
            return undefined;
        }

        // Fetch additional statistics if requested
        if (includeStatistics && !table.statistics.lastAnalyzed) {
            try {
                const stats = await this.fetchTableStatistics(connectionParams, schema, tableName);
                table.statistics = { ...table.statistics, ...stats };
                
                // Also fetch column statistics
                for (const column of table.columns) {
                    if (!column.statistics) {
                        column.statistics = await this.fetchColumnStatistics(
                            connectionParams, schema, tableName, column.name
                        );
                    }
                }
            } catch (error) {
                console.warn('Failed to fetch table statistics:', error);
            }
        }

        return table;
    }

    /**
     * Get sample data from a table
     */
    async getTableSample(
        connectionParams: any,
        schema: string,
        tableName: string,
        sampleSize: number = 100
    ): Promise<{ columns: ColumnInfo[]; data: any[][]; totalRows?: number }> {
        try {
            const query = `
                SELECT * FROM "${schema}"."${tableName}" 
                TABLESAMPLE SYSTEM(1) 
                LIMIT ${sampleSize}
            `;

            const result = await this.connectionTool.executeQuery({
                sql: query,
                ...connectionParams
            });

            const tableInfo = await this.getTableDetails(connectionParams, schema, tableName, false);
            const columns = tableInfo?.columns || [];

            // Get total row count
            const countQuery = `SELECT COUNT(*) as total_rows FROM "${schema}"."${tableName}"`;
            const countResult = await this.connectionTool.executeQuery({
                sql: countQuery,
                ...connectionParams
            });
            const totalRows = countResult.rows?.[0]?.[0] || 0;

            return {
                columns,
                data: result.rows || [],
                totalRows
            };
        } catch (error) {
            throw new Error(`Failed to fetch table sample: ${error}`);
        }
    }

    /**
     * Generate relationship diagram data
     */
    async generateRelationshipDiagram(
        connectionParams: any,
        schemaNames?: string[]
    ): Promise<RelationshipDiagram> {
        const schema = await this.getSchema(connectionParams);
        let tables = schema.tables;

        // Filter by schemas if specified
        if (schemaNames && schemaNames.length > 0) {
            tables = tables.filter(t => schemaNames.includes(t.schema));
        }

        // Extract relationships from foreign key constraints
        const relationships: RelationshipDiagram['relationships'] = [];
        
        tables.forEach(table => {
            table.constraints
                .filter(c => c.type === 'foreign_key')
                .forEach(constraint => {
                    if (constraint.referencedTable && constraint.referencedColumns) {
                        relationships.push({
                            fromTable: table.name,
                            fromSchema: table.schema,
                            fromColumns: constraint.columns,
                            toTable: constraint.referencedTable,
                            toSchema: table.schema, // Assuming same schema for now
                            toColumns: constraint.referencedColumns,
                            type: 'one_to_many' // Simplified for now
                        });
                    }
                });
        });

        // Generate positions for tables (simple grid layout)
        const tablesWithPositions = tables.map((table, index) => {
            const cols = Math.ceil(Math.sqrt(tables.length));
            const row = Math.floor(index / cols);
            const col = index % cols;
            
            return {
                name: table.name,
                schema: table.schema,
                position: { x: col * 300, y: row * 200 },
                columns: table.columns
            };
        });

        return {
            tables: tablesWithPositions,
            relationships
        };
    }

    /**
     * Get table dependencies (what tables this table depends on and what depends on it)
     */
    async getTableDependencies(
        connectionParams: any,
        schema: string,
        tableName: string
    ): Promise<{
        dependsOn: TableDependency[];
        dependents: TableDependency[];
    }> {
        try {
            // Query to find what this table depends on
            const dependsOnQuery = `
                SELECT 
                    tc.table_schema as referenced_schema,
                    tc.table_name as referenced_table,
                    kcu.column_name,
                    'foreign_key' as dependency_type
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage kcu 
                    ON tc.constraint_name = kcu.constraint_name
                WHERE tc.constraint_type = 'FOREIGN KEY'
                    AND kcu.table_schema = '${schema}'
                    AND kcu.table_name = '${tableName}'
            `;

            // Query to find what depends on this table
            const dependentsQuery = `
                SELECT 
                    kcu.table_schema as dependent_schema,
                    kcu.table_name as dependent_table,
                    kcu.column_name,
                    'foreign_key' as dependency_type
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage kcu 
                    ON tc.constraint_name = kcu.constraint_name
                JOIN information_schema.referential_constraints rc 
                    ON tc.constraint_name = rc.constraint_name
                JOIN information_schema.key_column_usage rkcu 
                    ON rc.unique_constraint_name = rkcu.constraint_name
                WHERE tc.constraint_type = 'FOREIGN KEY'
                    AND rkcu.table_schema = '${schema}'
                    AND rkcu.table_name = '${tableName}'
            `;

            const [dependsOnResult, dependentsResult] = await Promise.all([
                this.connectionTool.executeQuery({ sql: dependsOnQuery, ...connectionParams }),
                this.connectionTool.executeQuery({ sql: dependentsQuery, ...connectionParams })
            ]);

            const dependsOn: TableDependency[] = dependsOnResult.rows?.map((row: any) => ({
                referencedTable: row[1],
                referencedSchema: row[0],
                dependencyType: 'foreign_key' as const,
                columns: [row[2]]
            })) || [];

            const dependents: TableDependency[] = dependentsResult.rows?.map((row: any) => ({
                referencedTable: row[1],
                referencedSchema: row[0],
                dependencyType: 'foreign_key' as const,
                columns: [row[2]]
            })) || [];

            return { dependsOn, dependents };
        } catch (error) {
            console.warn('Failed to fetch table dependencies:', error);
            return { dependsOn: [], dependents: [] };
        }
    }

    /**
     * Analyze data quality for a table
     */
    async analyzeDataQuality(
        connectionParams: any,
        schema: string,
        tableName: string
    ): Promise<{
        overallScore: number;
        issues: Array<{
            type: 'missing_data' | 'duplicate_data' | 'invalid_format' | 'outliers';
            column?: string;
            severity: 'low' | 'medium' | 'high';
            description: string;
            count: number;
        }>;
        columnProfiles: Array<{
            column: string;
            completeness: number;
            uniqueness: number;
            validity: number;
        }>;
    }> {
        const issues: any[] = [];
        const columnProfiles: any[] = [];

        try {
            const tableInfo = await this.getTableDetails(connectionParams, schema, tableName);
            if (!tableInfo) {
                throw new Error('Table not found');
            }

            // Analyze each column
            for (const column of tableInfo.columns) {
                const profile = await this.analyzeColumnQuality(
                    connectionParams, schema, tableName, column
                );
                columnProfiles.push(profile);

                // Add issues based on thresholds
                if (profile.completeness < 0.95) {
                    issues.push({
                        type: 'missing_data',
                        column: column.name,
                        severity: profile.completeness < 0.8 ? 'high' : 'medium',
                        description: `Column ${column.name} has ${((1 - profile.completeness) * 100).toFixed(1)}% missing values`,
                        count: 0 // Would be calculated from actual data
                    });
                }

                if (profile.uniqueness < 0.9 && column.isUnique) {
                    issues.push({
                        type: 'duplicate_data',
                        column: column.name,
                        severity: 'high',
                        description: `Column ${column.name} expected to be unique but has duplicates`,
                        count: 0
                    });
                }
            }

            // Calculate overall score
            const avgCompleteness = columnProfiles.reduce((sum, p) => sum + p.completeness, 0) / columnProfiles.length;
            const avgUniqueness = columnProfiles.reduce((sum, p) => sum + p.uniqueness, 0) / columnProfiles.length;
            const avgValidity = columnProfiles.reduce((sum, p) => sum + p.validity, 0) / columnProfiles.length;
            
            const overallScore = (avgCompleteness + avgUniqueness + avgValidity) / 3;

            return {
                overallScore,
                issues,
                columnProfiles
            };
        } catch (error) {
            console.error('Data quality analysis failed:', error);
            return {
                overallScore: 0,
                issues: [{
                    type: 'missing_data',
                    severity: 'high',
                    description: `Failed to analyze data quality: ${error}`,
                    count: 0
                }],
                columnProfiles: []
            };
        }
    }

    /**
     * Clear schema cache
     */
    clearCache(connectionParams?: any): void {
        if (connectionParams) {
            const cacheKey = this.getCacheKey(connectionParams);
            this.schemaCache.delete(cacheKey);
            this.lastRefresh.delete(cacheKey);
        } else {
            this.schemaCache.clear();
            this.lastRefresh.clear();
        }
    }

    /**
     * Fetch schema from database
     */
    private async fetchSchemaFromDatabase(connectionParams: any): Promise<DatabaseSchema> {
        try {
            // Fetch tables
            const tablesQuery = `
                SELECT 
                    t.table_schema,
                    t.table_name,
                    t.table_type,
                    obj_description(c.oid) as table_comment
                FROM information_schema.tables t
                LEFT JOIN pg_class c ON c.relname = t.table_name
                WHERE t.table_schema NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
                ORDER BY t.table_schema, t.table_name
            `;

            const tablesResult = await this.connectionTool.executeQuery({
                sql: tablesQuery,
                ...connectionParams
            });

            const tables: TableInfo[] = [];
            
            for (const row of tablesResult.rows || []) {
                const [schemaName, tableName, tableType, description] = row;
                
                const tableInfo: TableInfo = {
                    name: tableName,
                    schema: schemaName,
                    type: this.mapTableType(tableType),
                    owner: '',
                    columns: await this.fetchTableColumns(connectionParams, schemaName, tableName),
                    indexes: await this.fetchTableIndexes(connectionParams, schemaName, tableName),
                    constraints: await this.fetchTableConstraints(connectionParams, schemaName, tableName),
                    statistics: await this.fetchTableStatistics(connectionParams, schemaName, tableName),
                    description,
                    dependencies: []
                };

                tables.push(tableInfo);
            }

            return {
                name: connectionParams.database || 'unknown',
                tables,
                views: [], // Would be populated similarly
                functions: [],
                procedures: [],
                schemas: [],
                refreshedAt: new Date()
            };
        } catch (error) {
            throw new Error(`Failed to fetch schema: ${error}`);
        }
    }

    /**
     * Fetch columns for a table
     */
    private async fetchTableColumns(
        connectionParams: any,
        schema: string,
        tableName: string
    ): Promise<ColumnInfo[]> {
        try {
            const columnsQuery = `
                SELECT 
                    column_name,
                    data_type,
                    is_nullable,
                    column_default,
                    character_maximum_length,
                    numeric_precision,
                    numeric_scale,
                    ordinal_position,
                    col_description(pgc.oid, c.ordinal_position) as column_comment
                FROM information_schema.columns c
                LEFT JOIN pg_class pgc ON pgc.relname = c.table_name
                WHERE c.table_schema = '${schema}' AND c.table_name = '${tableName}'
                ORDER BY c.ordinal_position
            `;

            const result = await this.connectionTool.executeQuery({
                sql: columnsQuery,
                ...connectionParams
            });

            return result.rows?.map((row: any) => ({
                name: row[0],
                type: row[1],
                nullable: row[2] === 'YES',
                defaultValue: row[3],
                maxLength: row[4],
                precision: row[5],
                scale: row[6],
                ordinalPosition: row[7],
                description: row[8],
                isPrimaryKey: false, // Would be determined from constraints
                isForeignKey: false,
                isUnique: false
            })) || [];
        } catch (error) {
            console.warn('Failed to fetch table columns:', error);
            return [];
        }
    }

    /**
     * Fetch indexes for a table
     */
    private async fetchTableIndexes(
        connectionParams: any,
        schema: string,
        tableName: string
    ): Promise<IndexInfo[]> {
        // Simplified implementation - would fetch from pg_indexes or similar
        return [];
    }

    /**
     * Fetch constraints for a table
     */
    private async fetchTableConstraints(
        connectionParams: any,
        schema: string,
        tableName: string
    ): Promise<ConstraintInfo[]> {
        // Simplified implementation - would fetch from information_schema.table_constraints
        return [];
    }

    /**
     * Fetch table statistics
     */
    private async fetchTableStatistics(
        connectionParams: any,
        schema: string,
        tableName: string
    ): Promise<TableStatistics> {
        try {
            const statsQuery = `
                SELECT 
                    COUNT(*) as row_count,
                    pg_total_relation_size('"${schema}"."${tableName}"') as size_bytes
            `;

            const result = await this.connectionTool.executeQuery({
                sql: statsQuery,
                ...connectionParams
            });

            const row = result.rows?.[0];
            return {
                rowCount: row?.[0] || 0,
                sizeInBytes: row?.[1] || 0
            };
        } catch (error) {
            return {
                rowCount: 0,
                sizeInBytes: 0
            };
        }
    }

    /**
     * Fetch column statistics
     */
    private async fetchColumnStatistics(
        connectionParams: any,
        schema: string,
        tableName: string,
        columnName: string
    ): Promise<ColumnStatistics> {
        try {
            const statsQuery = `
                SELECT 
                    COUNT(DISTINCT "${columnName}") as distinct_count,
                    COUNT(*) as total_count,
                    COUNT(CASE WHEN "${columnName}" IS NULL THEN 1 END) as null_count,
                    MIN("${columnName}") as min_value,
                    MAX("${columnName}") as max_value
                FROM "${schema}"."${tableName}"
            `;

            const result = await this.connectionTool.executeQuery({
                sql: statsQuery,
                ...connectionParams
            });

            const row = result.rows?.[0];
            const totalCount = row?.[1] || 1;
            const nullCount = row?.[2] || 0;

            return {
                distinctValues: row?.[0] || 0,
                nullPercentage: nullCount / totalCount,
                minValue: row?.[3],
                maxValue: row?.[4]
            };
        } catch (error) {
            return {
                distinctValues: 0,
                nullPercentage: 0
            };
        }
    }

    /**
     * Analyze column data quality
     */
    private async analyzeColumnQuality(
        connectionParams: any,
        schema: string,
        tableName: string,
        column: ColumnInfo
    ): Promise<{
        column: string;
        completeness: number;
        uniqueness: number;
        validity: number;
    }> {
        const stats = column.statistics || await this.fetchColumnStatistics(
            connectionParams, schema, tableName, column.name
        );

        const completeness = 1 - (stats.nullPercentage || 0);
        const uniqueness = column.isUnique ? 1 : 0.9; // Simplified
        const validity = 0.95; // Would be calculated based on data type validation

        return {
            column: column.name,
            completeness,
            uniqueness,
            validity
        };
    }

    /**
     * Map database table type to our enum
     */
    private mapTableType(dbType: string): TableInfo['type'] {
        switch (dbType?.toLowerCase()) {
            case 'base table': return 'table';
            case 'view': return 'view';
            case 'materialized view': return 'materialized_view';
            default: return 'table';
        }
    }

    /**
     * Generate cache key from connection parameters
     */
    private getCacheKey(connectionParams: any): string {
        return `${connectionParams.host}:${connectionParams.database}`;
    }

    /**
     * Get list of schemas
     */
    async getSchemas(connectionParams?: any): Promise<SchemaInfo[]> {
        const schema = await this.getSchema(connectionParams || {});
        return schema.schemas;
    }

    /**
     * Get tables for a specific schema
     */
    async getTables(schemaName: string, connectionParams?: any): Promise<TableInfo[]> {
        const schema = await this.getSchema(connectionParams || {});
        const schemaInfo = schema.schemas.find(s => s.name === schemaName);
        return schemaInfo?.tables || [];
    }

    /**
     * Get views for a specific schema
     */
    async getViews(schemaName: string, connectionParams?: any): Promise<ViewInfo[]> {
        const schema = await this.getSchema(connectionParams || {});
        return schema.views.filter(v => v.schema === schemaName);
    }

    /**
     * Get columns for a specific table
     */
    async getColumns(schemaName: string, tableName: string, connectionParams?: any): Promise<ColumnInfo[]> {
        const tables = await this.getTables(schemaName, connectionParams);
        const table = tables.find(t => t.name === tableName);
        return table?.columns || [];
    }
}
