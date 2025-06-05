/**
 * Natural Language Processing Utilities
 * Provides NLP capabilities for SQL query generation, intent recognition, and natural language interfaces
 */

export interface QueryIntent {
    type: 'select' | 'insert' | 'update' | 'delete' | 'create' | 'analyze' | 'explain' | 'optimize' | 'unknown';
    confidence: number;
    entities: ExtractedEntity[];
    tables: string[];
    columns: string[];
    conditions: string[];
    operations: string[];
    aggregations: string[];
    metadata: Record<string, any>;
}

export interface ExtractedEntity {
    type: 'table' | 'column' | 'value' | 'function' | 'operator' | 'keyword';
    value: string;
    confidence: number;
    position: { start: number; end: number };
    context?: string;
}

export interface SqlTemplate {
    template: string;
    parameters: string[];
    description: string;
    examples: string[];
    complexity: 'basic' | 'intermediate' | 'advanced';
}

export interface ConversationContext {
    previousQueries: string[];
    currentSchema?: string;
    currentTable?: string;
    userPreferences: Record<string, any>;
    sessionMetadata: Record<string, any>;
}

export class NlpUtils {
    
    private static readonly SQL_KEYWORDS = [
        'select', 'from', 'where', 'join', 'inner', 'left', 'right', 'full', 'outer',
        'group', 'order', 'having', 'limit', 'offset', 'insert', 'update', 'delete',
        'create', 'alter', 'drop', 'table', 'view', 'index', 'database', 'schema',
        'and', 'or', 'not', 'in', 'exists', 'between', 'like', 'is', 'null',
        'count', 'sum', 'avg', 'min', 'max', 'distinct', 'as', 'on', 'union',
        'intersect', 'except', 'case', 'when', 'then', 'else', 'end'
    ];
    
    private static readonly INTENT_PATTERNS = {
        select: [
            /\b(?:show|display|get|find|retrieve|list|see)\b/i,
            /\b(?:what|which|how many)\b/i,
            /\bselect\b/i
        ],
        insert: [
            /\b(?:add|insert|create|put)\b.*\b(?:into|in)\b/i,
            /\bnew\s+(?:record|row|entry)\b/i
        ],
        update: [
            /\b(?:update|modify|change|edit|set)\b/i,
            /\bchange\s+.*\s+to\b/i
        ],
        delete: [
            /\b(?:delete|remove|drop)\b/i,
            /\bget\s+rid\s+of\b/i
        ],
        create: [
            /\bcreate\s+(?:table|view|index)\b/i,
            /\bmake\s+(?:a\s+)?(?:new\s+)?table\b/i
        ],
        analyze: [
            /\b(?:analyze|statistics|analyze table)\b/i,
            /\bupdate\s+statistics\b/i
        ],
        explain: [
            /\b(?:explain|plan|execution plan)\b/i,
            /\bhow\s+(?:does|will).*(?:run|execute)\b/i
        ],
        optimize: [
            /\b(?:optimize|improve|performance|faster)\b/i,
            /\bmake\s+.*\s+(?:faster|better)\b/i
        ]
    };
    
    private static readonly REDSHIFT_SPECIFIC_TERMS = [
        'distkey', 'sortkey', 'encode', 'compression', 'distribution',
        'workload management', 'wlm', 'vacuum', 'analyze', 'copy', 'unload',
        'manifest', 'columnar', 'spectrum', 'federated', 'cluster',
        'node', 'slice', 'leader', 'compute'
    ];
    
    /**
     * Analyze natural language input to determine SQL intent
     */
    static analyzeIntent(input: string, context?: ConversationContext): QueryIntent {
        const normalizedInput = this.normalizeInput(input);
        const tokens = this.tokenize(normalizedInput);
        
        // Determine intent type
        const intentType = this.classifyIntent(normalizedInput);
        const confidence = this.calculateIntentConfidence(normalizedInput, intentType);
        
        // Extract entities
        const entities = this.extractEntities(normalizedInput, tokens);
        
        // Extract specific SQL components
        const tables = this.extractTables(entities, context);
        const columns = this.extractColumns(entities, context);
        const conditions = this.extractConditions(normalizedInput, entities);
        const operations = this.extractOperations(normalizedInput, entities);
        const aggregations = this.extractAggregations(normalizedInput, entities);
        
        return {
            type: intentType,
            confidence,
            entities,
            tables,
            columns,
            conditions,
            operations,
            aggregations,
            metadata: {
                originalInput: input,
                normalizedInput,
                tokenCount: tokens.length,
                hasRedshiftTerms: this.hasRedshiftSpecificTerms(normalizedInput)
            }
        };
    }
    
    /**
     * Generate SQL from natural language query intent
     */
    static generateSqlFromIntent(intent: QueryIntent, context?: ConversationContext): string {
        const template = this.selectTemplate(intent);
        let sql = template.template;
        
        // Replace placeholders with extracted entities
        sql = this.replacePlaceholders(sql, intent, context);
        
        // Apply Redshift-specific optimizations
        sql = this.applyRedshiftOptimizations(sql, intent);
        
        return sql;
    }
    
    /**
     * Suggest query improvements based on natural language patterns
     */
    static suggestQueryImprovements(query: string, naturalLanguageDescription?: string): string[] {
        const suggestions: string[] = [];
        
        if (naturalLanguageDescription) {
            const intent = this.analyzeIntent(naturalLanguageDescription);
            
            // Check if query matches intent
            if (!this.queryMatchesIntent(query, intent)) {
                suggestions.push('Query might not match the described intent');
            }
            
            // Suggest missing elements
            if (intent.aggregations.length > 0 && !this.hasAggregations(query)) {
                suggestions.push(`Consider adding aggregation functions: ${intent.aggregations.join(', ')}`);
            }
            
            if (intent.conditions.length > 0 && !this.hasConditions(query)) {
                suggestions.push('Consider adding WHERE conditions based on your description');
            }
        }
        
        return suggestions;
    }
    
    /**
     * Extract key phrases for autocomplete and suggestions
     */
    static extractKeyPhrases(input: string): string[] {
        const normalizedInput = this.normalizeInput(input);
        const tokens = this.tokenize(normalizedInput);
        const phrases: string[] = [];
        
        // Extract noun phrases (simplified)
        for (let i = 0; i < tokens.length - 1; i++) {
            const bigram = `${tokens[i]} ${tokens[i + 1]}`;
            if (this.isRelevantPhrase(bigram)) {
                phrases.push(bigram);
            }
        }
        
        // Extract trigrams
        for (let i = 0; i < tokens.length - 2; i++) {
            const trigram = `${tokens[i]} ${tokens[i + 1]} ${tokens[i + 2]}`;
            if (this.isRelevantPhrase(trigram)) {
                phrases.push(trigram);
            }
        }
        
        return [...new Set(phrases)];
    }
    
    /**
     * Generate natural language explanation of SQL query
     */
    static explainQueryInNaturalLanguage(sql: string): string {
        const upperSql = sql.toUpperCase();
        let explanation = '';
        
        // Determine query type
        if (upperSql.includes('SELECT')) {
            explanation = 'This query retrieves ';
            
            // Check for specific columns vs SELECT *
            if (upperSql.includes('SELECT *')) {
                explanation += 'all columns ';
            } else {
                explanation += 'specific columns ';
            }
            
            // Extract table names
            const fromMatch = sql.match(/FROM\s+([^\s,]+)/i);
            if (fromMatch) {
                explanation += `from the ${fromMatch[1]} table`;
            }
            
            // Check for JOINs
            if (upperSql.includes('JOIN')) {
                explanation += ' and combines data from multiple tables';
            }
            
            // Check for WHERE conditions
            if (upperSql.includes('WHERE')) {
                explanation += ' with specific filtering conditions';
            }
            
            // Check for GROUP BY
            if (upperSql.includes('GROUP BY')) {
                explanation += ' and groups the results';
            }
            
            // Check for ORDER BY
            if (upperSql.includes('ORDER BY')) {
                explanation += ' and sorts the output';
            }
            
            // Check for LIMIT
            if (upperSql.includes('LIMIT')) {
                explanation += ' and limits the number of results';
            }
        }
        
        return explanation + '.';
    }
    
    /**
     * Suggest natural language alternatives for complex SQL
     */
    static suggestNaturalLanguageAlternatives(sql: string): string[] {
        const suggestions: string[] = [];
        const upperSql = sql.toUpperCase();
        
        // Suggest simpler ways to express the query
        if (upperSql.includes('SELECT COUNT(*)')) {
            suggestions.push('How many records are there?');
            suggestions.push('What is the total count?');
        }
        
        if (upperSql.includes('GROUP BY')) {
            suggestions.push('Show me a summary grouped by...');
            suggestions.push('Break down the data by...');
        }
        
        if (upperSql.includes('ORDER BY')) {
            suggestions.push('Sort the results by...');
            suggestions.push('Arrange the data in order of...');
        }
        
        if (upperSql.includes('JOIN')) {
            suggestions.push('Combine data from multiple tables');
            suggestions.push('Show related information from different tables');
        }
        
        return suggestions;
    }
    
    // Private helper methods
    private static normalizeInput(input: string): string {
        return input
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }
    
    private static tokenize(input: string): string[] {
        return input.split(/\s+/).filter(token => token.length > 0);
    }
    
    private static classifyIntent(input: string): QueryIntent['type'] {
        for (const [intent, patterns] of Object.entries(this.INTENT_PATTERNS)) {
            if (patterns.some(pattern => pattern.test(input))) {
                return intent as QueryIntent['type'];
            }
        }
        return 'unknown';
    }
    
    private static calculateIntentConfidence(input: string, intent: QueryIntent['type']): number {
        if (intent === 'unknown') { return 0.1; }
        
        const patterns = this.INTENT_PATTERNS[intent] || [];
        const matchCount = patterns.filter(pattern => pattern.test(input)).length;
        const baseConfidence = Math.min(0.9, 0.3 + (matchCount * 0.2));
        
        // Boost confidence for SQL keywords
        const hasKeywords = this.SQL_KEYWORDS.some(keyword => 
            input.includes(keyword)
        );
        
        return hasKeywords ? Math.min(0.95, baseConfidence + 0.2) : baseConfidence;
    }
    
    private static extractEntities(input: string, tokens: string[]): ExtractedEntity[] {
        const entities: ExtractedEntity[] = [];
        
        tokens.forEach((token, index) => {
            const start = input.indexOf(token);
            const end = start + token.length;
            
            // Classify token
            if (this.SQL_KEYWORDS.includes(token)) {
                entities.push({
                    type: 'keyword',
                    value: token,
                    confidence: 0.9,
                    position: { start, end }
                });
            } else if (this.isLikelyTableName(token)) {
                entities.push({
                    type: 'table',
                    value: token,
                    confidence: 0.7,
                    position: { start, end }
                });
            } else if (this.isLikelyColumnName(token)) {
                entities.push({
                    type: 'column',
                    value: token,
                    confidence: 0.6,
                    position: { start, end }
                });
            }
        });
        
        return entities;
    }
    
    private static extractTables(entities: ExtractedEntity[], context?: ConversationContext): string[] {
        const tables = entities
            .filter(e => e.type === 'table')
            .map(e => e.value);
        
        // Add context-based tables
        if (context?.currentTable) {
            tables.push(context.currentTable);
        }
        
        return [...new Set(tables)];
    }
    
    private static extractColumns(entities: ExtractedEntity[], context?: ConversationContext): string[] {
        return entities
            .filter(e => e.type === 'column')
            .map(e => e.value);
    }
    
    private static extractConditions(input: string, entities: ExtractedEntity[]): string[] {
        const conditions: string[] = [];
        
        // Look for common condition patterns
        const conditionPatterns = [
            /where\s+(.+?)(?:\s+(?:group|order|limit)|$)/i,
            /having\s+(.+?)(?:\s+(?:order|limit)|$)/i
        ];
        
        conditionPatterns.forEach(pattern => {
            const match = input.match(pattern);
            if (match) {
                conditions.push(match[1].trim());
            }
        });
        
        return conditions;
    }
    
    private static extractOperations(input: string, entities: ExtractedEntity[]): string[] {
        const operations: string[] = [];
        const operationWords = ['sum', 'count', 'average', 'max', 'min', 'total'];
        
        operationWords.forEach(op => {
            if (input.includes(op)) {
                operations.push(op);
            }
        });
        
        return operations;
    }
    
    private static extractAggregations(input: string, entities: ExtractedEntity[]): string[] {
        const aggregations: string[] = [];
        const aggWords = ['count', 'sum', 'average', 'avg', 'maximum', 'max', 'minimum', 'min', 'total'];
        
        aggWords.forEach(agg => {
            if (input.includes(agg)) {
                aggregations.push(agg.toUpperCase());
            }
        });
        
        return [...new Set(aggregations)];
    }
    
    private static selectTemplate(intent: QueryIntent): SqlTemplate {
        const templates: Record<string, SqlTemplate> = {
            select: {
                template: 'SELECT {columns} FROM {table} {conditions} {groupBy} {orderBy} {limit}',
                parameters: ['columns', 'table', 'conditions', 'groupBy', 'orderBy', 'limit'],
                description: 'Basic SELECT query template',
                examples: ['SELECT * FROM users', 'SELECT name, email FROM customers WHERE active = true'],
                complexity: 'basic'
            },
            insert: {
                template: 'INSERT INTO {table} ({columns}) VALUES ({values})',
                parameters: ['table', 'columns', 'values'],
                description: 'Basic INSERT query template',
                examples: ['INSERT INTO users (name, email) VALUES (\'John\', \'john@example.com\')'],
                complexity: 'basic'
            },
            update: {
                template: 'UPDATE {table} SET {assignments} {conditions}',
                parameters: ['table', 'assignments', 'conditions'],
                description: 'Basic UPDATE query template',
                examples: ['UPDATE users SET active = false WHERE last_login < \'2023-01-01\''],
                complexity: 'basic'
            }
        };
        
        return templates[intent.type] || templates.select;
    }
    
    private static replacePlaceholders(sql: string, intent: QueryIntent, context?: ConversationContext): string {
        let result = sql;
        
        // Replace basic placeholders
        if (intent.tables.length > 0) {
            result = result.replace('{table}', intent.tables[0]);
        }
        
        if (intent.columns.length > 0) {
            result = result.replace('{columns}', intent.columns.join(', '));
        } else {
            result = result.replace('{columns}', '*');
        }
        
        if (intent.conditions.length > 0) {
            result = result.replace('{conditions}', `WHERE ${intent.conditions.join(' AND ')}`);
        } else {
            result = result.replace('{conditions}', '');
        }
        
        // Clean up extra spaces
        result = result.replace(/\s+/g, ' ').trim();
        
        return result;
    }
    
    private static applyRedshiftOptimizations(sql: string, intent: QueryIntent): string {
        // Add LIMIT for exploratory queries
        if (intent.type === 'select' && !sql.toUpperCase().includes('LIMIT')) {
            sql += ' LIMIT 1000';
        }
        
        return sql;
    }
    
    private static hasRedshiftSpecificTerms(input: string): boolean {
        return this.REDSHIFT_SPECIFIC_TERMS.some(term => 
            input.toLowerCase().includes(term.toLowerCase())
        );
    }
    
    private static queryMatchesIntent(query: string, intent: QueryIntent): boolean {
        const upperQuery = query.toUpperCase();
        
        switch (intent.type) {
            case 'select':
                return upperQuery.includes('SELECT');
            case 'insert':
                return upperQuery.includes('INSERT');
            case 'update':
                return upperQuery.includes('UPDATE');
            case 'delete':
                return upperQuery.includes('DELETE');
            default:
                return true;
        }
    }
    
    private static hasAggregations(query: string): boolean {
        const aggFunctions = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];
        return aggFunctions.some(func => query.toUpperCase().includes(func));
    }
    
    private static hasConditions(query: string): boolean {
        return query.toUpperCase().includes('WHERE');
    }
    
    private static isRelevantPhrase(phrase: string): boolean {
        // Check if phrase contains meaningful database-related terms
        const relevantWords = ['table', 'column', 'data', 'record', 'row', 'field', 'database', 'query'];
        return relevantWords.some(word => phrase.includes(word));
    }
    
    private static isLikelyTableName(token: string): boolean {
        // Simple heuristic - table names are often plural nouns
        return token.length > 2 && 
               !this.SQL_KEYWORDS.includes(token) &&
               (token.endsWith('s') || token.endsWith('_table') || token.includes('_'));
    }
    
    private static isLikelyColumnName(token: string): boolean {
        // Simple heuristic - column names often contain underscores or are descriptive
        return token.length > 2 && 
               !this.SQL_KEYWORDS.includes(token) &&
               (token.includes('_') || token.endsWith('_id') || token.endsWith('_name'));
    }
}