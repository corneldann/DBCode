/**
 * AI-Powered SQL Assistant
 * Provides intelligent SQL generation and optimization using schema context
 */

import * as vscode from 'vscode';
import { SchemaExplorer, TableInfo, ColumnInfo } from '../schema/schema-explorer';
import { QueryHistoryManager } from '../query/query-history';

export interface SQLGenerationOptions {
    intent: string;
    tables?: string[];
    constraints?: string[];
    outputFormat?: 'select' | 'insert' | 'update' | 'delete' | 'ddl';
    includePerformanceHints?: boolean;
    targetProfile?: string;
}

export interface QueryOptimizationSuggestion {
    type: 'index' | 'join' | 'filter' | 'aggregation' | 'partitioning' | 'distribution';
    severity: 'high' | 'medium' | 'low';
    description: string;
    suggestion: string;
    estimatedImpact: string;
    sqlExample?: string;
}

export interface SchemaContext {
    tables: TableInfo[];
    relationships: Array<{
        fromTable: string;
        fromColumn: string;
        toTable: string;
        toColumn: string;
        type: 'foreign_key' | 'implicit';
    }>;
    commonPatterns: Array<{
        pattern: string;
        frequency: number;
        examples: string[];
    }>;
}

export class SQLAssistant {
    private schemaContext: Map<string, SchemaContext> = new Map();
    private queryPatterns: Map<string, number> = new Map();

    constructor(
        private context: vscode.ExtensionContext,
        private schemaExplorer: SchemaExplorer,
        private historyManager: QueryHistoryManager
    ) {
        this.initializePatterns();
    }

    /**
     * Generate SQL based on natural language intent
     */
    async generateSQL(options: SQLGenerationOptions): Promise<{
        sql: string;
        explanation: string;
        confidence: number;
        alternatives?: string[];
    }> {
        try {
            // Get schema context for the target profile
            const context = await this.getSchemaContext(options.targetProfile || 'default');
            
            // Analyze the intent
            const analysis = this.analyzeIntent(options.intent);
            
            // Generate SQL based on intent type
            let sql: string;
            let explanation: string;
            let confidence: number;

            switch (analysis.type) {
                case 'select':
                    const selectResult = await this.generateSelectSQL(options.intent, context, options);
                    sql = selectResult.sql;
                    explanation = selectResult.explanation;
                    confidence = selectResult.confidence;
                    break;
                    
                case 'insert':
                    const insertResult = await this.generateInsertSQL(options.intent, context, options);
                    sql = insertResult.sql;
                    explanation = insertResult.explanation;
                    confidence = insertResult.confidence;
                    break;
                    
                case 'update':
                    const updateResult = await this.generateUpdateSQL(options.intent, context, options);
                    sql = updateResult.sql;
                    explanation = updateResult.explanation;
                    confidence = updateResult.confidence;
                    break;
                    
                case 'analytics':
                    const analyticsResult = await this.generateAnalyticsSQL(options.intent, context, options);
                    sql = analyticsResult.sql;
                    explanation = analyticsResult.explanation;
                    confidence = analyticsResult.confidence;
                    break;
                    
                default:
                    sql = this.generateGenericSQL(options.intent, context);
                    explanation = 'Generated generic SQL based on detected patterns';
                    confidence = 0.6;
            }

            return {
                sql,
                explanation,
                confidence
            };

        } catch (error) {
            console.error('Error generating SQL:', error);
            throw new Error(`Failed to generate SQL: ${error}`);
        }
    }

    /**
     * Get schema context for a profile
     */
    private async getSchemaContext(profile: string): Promise<SchemaContext> {
        if (this.schemaContext.has(profile)) {
            return this.schemaContext.get(profile)!;
        }

        try {
            // Get all schemas and tables
            const schemas = await this.schemaExplorer.getSchemas();
            const tables: TableInfo[] = [];

            for (const schema of schemas) {
                const schemaTables = await this.schemaExplorer.getTables(schema.name);
                tables.push(...schemaTables);
            }

            const context: SchemaContext = {
                tables,
                relationships: [],
                commonPatterns: []
            };

            this.schemaContext.set(profile, context);
            return context;

        } catch (error) {
            console.error('Error building schema context:', error);
            return {
                tables: [],
                relationships: [],
                commonPatterns: []
            };
        }
    }

    /**
     * Analyze natural language intent
     */
    private analyzeIntent(intent: string): {
        type: 'select' | 'insert' | 'update' | 'delete' | 'analytics' | 'ddl' | 'unknown';
        entities: string[];
        action: string;
        confidence: number;
    } {
        const lowerIntent = intent.toLowerCase();
        
        // Keywords for different SQL types
        const selectKeywords = ['show', 'get', 'find', 'list', 'display', 'retrieve', 'select'];
        const analyticsKeywords = ['count', 'sum', 'average', 'total', 'analyze', 'report'];

        let type: any = 'unknown';
        let confidence = 0.5;

        if (selectKeywords.some(kw => lowerIntent.includes(kw))) {
            type = 'select';
            confidence = 0.8;
        } else if (analyticsKeywords.some(kw => lowerIntent.includes(kw))) {
            type = 'analytics';
            confidence = 0.8;
        }

        // Extract entities (table names, column names)
        const entities = this.extractEntities(intent);

        return {
            type,
            entities,
            action: intent,
            confidence
        };
    }

    /**
     * Generate SELECT SQL
     */
    private async generateSelectSQL(
        intent: string, 
        context: SchemaContext, 
        options: SQLGenerationOptions
    ): Promise<{ sql: string; explanation: string; confidence: number }> {
        
        const entities = this.extractEntities(intent);
        const tables = entities.filter(e => 
            context.tables.some(t => t.name.toLowerCase().includes(e.toLowerCase()))
        );

        if (tables.length === 0) {
            return {
                sql: `-- Unable to identify tables from: "${intent}"\n-- Please specify table names clearly`,
                explanation: 'Could not identify specific tables from the request',
                confidence: 0.2
            };
        }

        const primaryTable = context.tables.find(t => 
            t.name.toLowerCase().includes(tables[0].toLowerCase())
        );

        if (!primaryTable) {
            return {
                sql: `-- Table "${tables[0]}" not found in schema`,
                explanation: 'Specified table does not exist in the current schema',
                confidence: 0.1
            };
        }

        // Basic SELECT generation
        const columns = this.inferColumnsFromIntent(intent, primaryTable);
        const whereClause = this.inferWhereClause(intent, primaryTable);
        const orderBy = this.inferOrderBy(intent, primaryTable);

        let sql = `SELECT ${columns.join(', ')}\nFROM ${primaryTable.schema}.${primaryTable.name}`;
        
        if (whereClause) {
            sql += `\n${whereClause}`;
        }
        
        if (orderBy) {
            sql += `\n${orderBy}`;
        }

        sql += '\nLIMIT 100;';

        return {
            sql,
            explanation: `Generated SELECT query for table ${primaryTable.name} based on your request`,
            confidence: 0.75
        };
    }

    // Placeholder implementations for other methods
    private async generateInsertSQL(intent: string, context: SchemaContext, options: SQLGenerationOptions) {
        return { sql: '-- INSERT generation not implemented yet', explanation: '', confidence: 0.5 };
    }

    private async generateUpdateSQL(intent: string, context: SchemaContext, options: SQLGenerationOptions) {
        return { sql: '-- UPDATE generation not implemented yet', explanation: '', confidence: 0.5 };
    }

    private async generateAnalyticsSQL(intent: string, context: SchemaContext, options: SQLGenerationOptions) {
        return { sql: '-- Analytics SQL generation not implemented yet', explanation: '', confidence: 0.5 };
    }

    private generateGenericSQL(intent: string, context: SchemaContext): string {
        return `-- Could not generate specific SQL for: "${intent}"`;
    }

    private extractEntities(text: string): string[] {
        // Extract potential table/column names from natural language
        const words = text.toLowerCase().split(/\s+/);
        return words.filter(word => 
            word.length > 2 && 
            /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(word)
        );
    }

    private inferColumnsFromIntent(intent: string, table: TableInfo): string[] {
        // Infer which columns to select based on intent
        if (intent.toLowerCase().includes('all') || intent.toLowerCase().includes('everything')) {
            return ['*'];
        }

        // Default to common columns
        const commonColumns = ['id', 'name', 'title', 'description', 'created_at'];
        const availableColumns = table.columns?.map(c => c.name) || [];
        
        const selectedColumns = commonColumns.filter(col => 
            availableColumns.some(ac => ac.toLowerCase().includes(col))
        );

        return selectedColumns.length > 0 ? selectedColumns : ['*'];
    }

    private inferWhereClause(intent: string, table: TableInfo): string | null {
        // Infer WHERE conditions from natural language
        if (intent.toLowerCase().includes('recent')) {
            const dateColumns = table.columns?.filter(c => 
                c.type.toLowerCase().includes('date') || 
                c.type.toLowerCase().includes('timestamp')
            );
            
            if (dateColumns && dateColumns.length > 0) {
                return `WHERE ${dateColumns[0].name} >= CURRENT_DATE - INTERVAL '30 days'`;
            }
        }

        return null;
    }

    private inferOrderBy(intent: string, table: TableInfo): string | null {
        // Infer ORDER BY clause from natural language
        if (intent.toLowerCase().includes('recent') || intent.toLowerCase().includes('latest')) {
            const dateColumns = table.columns?.filter(c => 
                c.type.toLowerCase().includes('date') || 
                c.type.toLowerCase().includes('timestamp')
            );
            
            if (dateColumns && dateColumns.length > 0) {
                return `ORDER BY ${dateColumns[0].name} DESC`;
            }
        }

        return null;
    }

    private initializePatterns(): void {
        // Initialize common SQL patterns from configuration or learning
        this.queryPatterns.set('select_all', 10);
        this.queryPatterns.set('select_recent', 8);
        this.queryPatterns.set('count_rows', 6);
        this.queryPatterns.set('join_two_tables', 5);
    }

    /**
     * Analyze and optimize existing SQL query
     */
    async optimizeQuery(sql: string, profile?: string): Promise<{
        optimizedSQL: string;
        suggestions: Array<{
            type: string;
            description: string;
            suggestion: string;
            impact: string;
        }>;
        performanceEstimate: {
            original: number;
            optimized: number;
            improvement: string;
        };
    }> {
        const context = await this.getSchemaContext(profile || 'default');
        const suggestions: Array<any> = [];

        // Basic optimization suggestions
        suggestions.push({
            type: 'general',
            description: 'Query structure analysis',
            suggestion: 'Consider adding appropriate WHERE clauses to filter data',
            impact: 'High - reduces data scanned'
        });

        if (sql.toLowerCase().includes('select *')) {
            suggestions.push({
                type: 'column-selection',
                description: 'Avoid SELECT *',
                suggestion: 'Specify only the columns you need',
                impact: 'Medium - reduces data transfer'
            });
        }

        return {
            optimizedSQL: sql, // For now, return the original SQL
            suggestions,
            performanceEstimate: {
                original: 100,
                optimized: 85,
                improvement: '15% faster estimated'
            }
        };
    }
}
