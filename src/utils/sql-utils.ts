/**
 * SQL Utilities
 * Provides SQL parsing, formatting, optimization, and validation utilities for Redshift
 */

export interface QueryMetadata {
    type: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'CREATE' | 'ALTER' | 'DROP' | 'COPY' | 'UNLOAD' | 'ANALYZE' | 'VACUUM' | 'UNKNOWN';
    tables: string[];
    columns: string[];
    hasJoins: boolean;
    hasSubqueries: boolean;
    hasAggregates: boolean;
    hasWindowFunctions: boolean;
    estimatedComplexity: 'low' | 'medium' | 'high';
    redshiftFeatures: string[];
}

export interface QueryOptimizationSuggestion {
    type: 'performance' | 'syntax' | 'best-practice' | 'redshift-specific';
    priority: 'low' | 'medium' | 'high';
    title: string;
    description: string;
    before?: string;
    after?: string;
    impact: string;
}

export interface FormatOptions {
    indentSize: number;
    keywordCase: 'upper' | 'lower' | 'preserve';
    commaStyle: 'leading' | 'trailing';
    linesBetweenQueries: number;
    maxLineLength: number;
}

export class SqlUtils {
    
    private static readonly REDSHIFT_KEYWORDS = [
        'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER',
        'GROUP', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'UNION', 'INTERSECT', 'EXCEPT',
        'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER', 'DROP', 'COPY', 'UNLOAD',
        'ANALYZE', 'VACUUM', 'GRANT', 'REVOKE', 'WITH', 'RECURSIVE', 'WINDOW',
        'PARTITION', 'OVER', 'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD',
        'DISTKEY', 'SORTKEY', 'ENCODE', 'DISTSTYLE'
    ];
    
    private static readonly REDSHIFT_FUNCTIONS = [
        'LISTAGG', 'MEDIAN', 'PERCENTILE_CONT', 'PERCENTILE_DISC', 'APPROXIMATE',
        'DATEADD', 'DATEDIFF', 'DATE_TRUNC', 'EXTRACT', 'GET_DDL', 'SPLIT_PART',
        'REGEXP_REPLACE', 'REGEXP_SUBSTR', 'JSON_EXTRACT_PATH_TEXT', 'JSON_EXTRACT_ARRAY_ELEMENT_TEXT'
    ];
    
    /**
     * Parse SQL query and extract metadata
     */
    static parseQuery(sql: string): QueryMetadata {
        const cleanSql = this.cleanSql(sql);
        const tokens = this.tokenize(cleanSql);
        
        return {
            type: this.getQueryType(tokens),
            tables: this.extractTables(tokens),
            columns: this.extractColumns(tokens),
            hasJoins: this.hasJoins(tokens),
            hasSubqueries: this.hasSubqueries(cleanSql),
            hasAggregates: this.hasAggregates(tokens),
            hasWindowFunctions: this.hasWindowFunctions(tokens),
            estimatedComplexity: this.estimateComplexity(tokens, cleanSql),
            redshiftFeatures: this.findRedshiftFeatures(tokens)
        };
    }
    
    /**
     * Format SQL query with specified options
     */
    static formatQuery(sql: string, options: Partial<FormatOptions> = {}): string {
        const opts: FormatOptions = {
            indentSize: 2,
            keywordCase: 'upper',
            commaStyle: 'trailing',
            linesBetweenQueries: 2,
            maxLineLength: 100,
            ...options
        };
        
        let formatted = this.cleanSql(sql);
        
        // Apply formatting rules
        formatted = this.formatKeywords(formatted, opts.keywordCase);
        formatted = this.formatIndentation(formatted, opts.indentSize);
        formatted = this.formatCommas(formatted, opts.commaStyle);
        formatted = this.formatLineBreaks(formatted, opts.maxLineLength);
        
        return formatted.trim();
    }
    
    /**
     * Analyze query for optimization opportunities
     */
    static analyzeForOptimization(sql: string, tableStats?: Map<string, any>): QueryOptimizationSuggestion[] {
        const suggestions: QueryOptimizationSuggestion[] = [];
        const metadata = this.parseQuery(sql);
        const cleanSql = this.cleanSql(sql);
        
        // Check for SELECT *
        if (cleanSql.toUpperCase().includes('SELECT *')) {
            suggestions.push({
                type: 'performance',
                priority: 'medium',
                title: 'Avoid SELECT *',
                description: 'SELECT * can be inefficient in Redshift. Specify only needed columns.',
                before: 'SELECT * FROM table',
                after: 'SELECT col1, col2, col3 FROM table',
                impact: 'Reduces I/O and improves query performance'
            });
        }
        
        // Check for missing LIMIT on large tables
        if (metadata.type === 'SELECT' && !cleanSql.toUpperCase().includes('LIMIT')) {
            suggestions.push({
                type: 'best-practice',
                priority: 'low',
                title: 'Consider adding LIMIT',
                description: 'For exploratory queries, consider adding LIMIT to prevent large result sets.',
                after: 'Add LIMIT clause to your SELECT statement',
                impact: 'Prevents accidentally retrieving too much data'
            });
        }
        
        // Check for inefficient JOINs
        if (metadata.hasJoins && !this.hasDistKeyOptimization(cleanSql)) {
            suggestions.push({
                type: 'redshift-specific',
                priority: 'high',
                title: 'Optimize JOIN performance',
                description: 'Consider JOIN order and DISTKEY/SORTKEY optimization for better performance.',
                impact: 'Can significantly improve query execution time'
            });
        }
        
        // Check for string functions that could use encoding
        if (this.hasStringOperations(cleanSql)) {
            suggestions.push({
                type: 'redshift-specific',
                priority: 'medium',
                title: 'Consider column encoding',
                description: 'String operations can benefit from appropriate encoding (LZO, BYTEDICT).',
                impact: 'Reduces storage and improves string operation performance'
            });
        }
        
        // Check for date operations
        if (this.hasDateOperations(cleanSql)) {
            suggestions.push({
                type: 'performance',
                priority: 'medium',
                title: 'Optimize date filtering',
                description: 'Use date literals and avoid functions in WHERE clauses when possible.',
                before: 'WHERE EXTRACT(year FROM date_col) = 2023',
                after: 'WHERE date_col >= \'2023-01-01\' AND date_col < \'2024-01-01\'',
                impact: 'Allows Redshift to use zone maps for faster filtering'
            });
        }
        
        return suggestions;
    }
    
    /**
     * Validate SQL syntax (basic validation)
     */
    static validateSyntax(sql: string): { isValid: boolean; errors: string[] } {
        const errors: string[] = [];
        const cleanSql = this.cleanSql(sql);
        
        // Basic syntax checks
        if (!cleanSql.trim()) {
            errors.push('Empty query');
            return { isValid: false, errors };
        }
        
        // Check for balanced parentheses
        if (!this.hasBalancedParentheses(cleanSql)) {
            errors.push('Unbalanced parentheses');
        }
        
        // Check for balanced quotes
        if (!this.hasBalancedQuotes(cleanSql)) {
            errors.push('Unbalanced quotes');
        }
        
        // Check for basic SQL structure
        const hasValidStatement = this.hasValidSqlStatement(cleanSql);
        if (!hasValidStatement) {
            errors.push('No valid SQL statement found');
        }
        
        return { isValid: errors.length === 0, errors };
    }
    
    /**
     * Extract table names from CREATE TABLE statements
     */
    static extractCreateTableInfo(sql: string): { tableName: string; columns: any[]; distKey?: string; sortKeys?: string[] } | null {
        const cleanSql = this.cleanSql(sql);
        const createTableMatch = cleanSql.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([^\s(]+)/i);
        
        if (!createTableMatch) {
            return null;
        }
        
        const tableName = createTableMatch[1];
        const columns: any[] = [];
        
        // Extract column definitions (simplified)
        const columnPattern = /\(\s*([^)]+)\s*\)/i;
        const columnMatch = cleanSql.match(columnPattern);
        
        if (columnMatch) {
            const columnDefs = columnMatch[1].split(',');
            columnDefs.forEach(def => {
                const parts = def.trim().split(/\s+/);
                if (parts.length >= 2) {
                    columns.push({
                        name: parts[0],
                        type: parts[1],
                        nullable: !def.toUpperCase().includes('NOT NULL')
                    });
                }
            });
        }
        
        // Extract DISTKEY
        const distKeyMatch = cleanSql.match(/DISTKEY\s*\(\s*([^)]+)\s*\)/i);
        const distKey = distKeyMatch ? distKeyMatch[1] : undefined;
        
        // Extract SORTKEY
        const sortKeyMatch = cleanSql.match(/(?:COMPOUND\s+)?SORTKEY\s*\(\s*([^)]+)\s*\)/i);
        const sortKeys = sortKeyMatch ? sortKeyMatch[1].split(',').map(k => k.trim()) : undefined;
        
        return { tableName, columns, distKey, sortKeys };
    }
    
    /**
     * Generate query explanation for better understanding
     */
    static explainQuery(sql: string): string {
        const metadata = this.parseQuery(sql);
        let explanation = `This is a ${metadata.type} query `;
        
        if (metadata.tables.length > 0) {
            explanation += `that accesses ${metadata.tables.length} table(s): ${metadata.tables.join(', ')}. `;
        }
        
        if (metadata.hasJoins) {
            explanation += 'It includes JOIN operations to combine data from multiple tables. ';
        }
        
        if (metadata.hasAggregates) {
            explanation += 'It uses aggregate functions to summarize data. ';
        }
        
        if (metadata.hasWindowFunctions) {
            explanation += 'It uses window functions for advanced analytics. ';
        }
        
        if (metadata.hasSubqueries) {
            explanation += 'It contains subqueries for complex data retrieval. ';
        }
        
        explanation += `The estimated complexity is ${metadata.estimatedComplexity}.`;
        
        if (metadata.redshiftFeatures.length > 0) {
            explanation += ` It uses Redshift-specific features: ${metadata.redshiftFeatures.join(', ')}.`;
        }
        
        return explanation;
    }
    
    // Private helper methods
    private static cleanSql(sql: string): string {
        return sql
            .replace(/--.*$/gm, '') // Remove line comments
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();
    }
    
    private static tokenize(sql: string): string[] {
        return sql.split(/\s+/).filter(token => token.length > 0);
    }
    
    private static getQueryType(tokens: string[]): QueryMetadata['type'] {
        const firstToken = tokens[0]?.toUpperCase();
        switch (firstToken) {
            case 'SELECT': return 'SELECT';
            case 'INSERT': return 'INSERT';
            case 'UPDATE': return 'UPDATE';
            case 'DELETE': return 'DELETE';
            case 'CREATE': return 'CREATE';
            case 'ALTER': return 'ALTER';
            case 'DROP': return 'DROP';
            case 'COPY': return 'COPY';
            case 'UNLOAD': return 'UNLOAD';
            case 'ANALYZE': return 'ANALYZE';
            case 'VACUUM': return 'VACUUM';
            default: return 'UNKNOWN';
        }
    }
    
    private static extractTables(tokens: string[]): string[] {
        const tables: string[] = [];
        const upperTokens = tokens.map(t => t.toUpperCase());
        
        for (let i = 0; i < upperTokens.length - 1; i++) {
            if (upperTokens[i] === 'FROM' || upperTokens[i] === 'JOIN' || 
                upperTokens[i] === 'UPDATE' || upperTokens[i] === 'INTO') {
                const nextToken = tokens[i + 1];
                if (nextToken && !this.REDSHIFT_KEYWORDS.includes(nextToken.toUpperCase())) {
                    tables.push(nextToken.replace(/[,;]$/, ''));
                }
            }
        }
        
        return [...new Set(tables)]; // Remove duplicates
    }
    
    private static extractColumns(tokens: string[]): string[] {
        // Simplified column extraction - would need more sophisticated parsing for production
        const columns: string[] = [];
        const upperTokens = tokens.map(t => t.toUpperCase());
        
        const selectIndex = upperTokens.indexOf('SELECT');
        if (selectIndex >= 0) {
            let i = selectIndex + 1;
            while (i < upperTokens.length && upperTokens[i] !== 'FROM') {
                const token = tokens[i];
                if (!this.REDSHIFT_KEYWORDS.includes(token.toUpperCase()) && 
                    token !== '*' && token !== ',') {
                    columns.push(token.replace(/[,;]$/, ''));
                }
                i++;
            }
        }
        
        return [...new Set(columns)]; // Remove duplicates
    }
    
    private static hasJoins(tokens: string[]): boolean {
        const upperTokens = tokens.map(t => t.toUpperCase());
        return upperTokens.some(token => 
            token === 'JOIN' || token === 'INNER' || token === 'LEFT' || 
            token === 'RIGHT' || token === 'FULL' || token === 'CROSS'
        );
    }
    
    private static hasSubqueries(sql: string): boolean {
        // Count parentheses to detect subqueries
        const openParens = (sql.match(/\(/g) || []).length;
        const closeParens = (sql.match(/\)/g) || []).length;
        return openParens > 0 && openParens === closeParens;
    }
    
    private static hasAggregates(tokens: string[]): boolean {
        const aggregateFunctions = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'GROUP_CONCAT', 'LISTAGG'];
        return tokens.some(token => 
            aggregateFunctions.some(func => token.toUpperCase().includes(func))
        );
    }
    
    private static hasWindowFunctions(tokens: string[]): boolean {
        const upperTokens = tokens.map(t => t.toUpperCase());
        return upperTokens.includes('OVER') || 
               upperTokens.some(token => 
                   token.includes('ROW_NUMBER') || token.includes('RANK') || 
                   token.includes('LAG') || token.includes('LEAD')
               );
    }
      private static estimateComplexity(tokens: string[], sql: string): 'low' | 'medium' | 'high' {
        let score = 0;
        
        // Base complexity
        if (this.hasJoins(tokens)) { score += 2; }
        if (this.hasSubqueries(sql)) { score += 3; }
        if (this.hasAggregates(tokens)) { score += 1; }
        if (this.hasWindowFunctions(tokens)) { score += 2; }
        
        // Line count
        const lines = sql.split('\n').length;
        if (lines > 50) { score += 3; }
        else if (lines > 20) { score += 2; }
        else if (lines > 10) { score += 1; }
        
        if (score >= 6) { return 'high'; }
        if (score >= 3) { return 'medium'; }
        return 'low';
    }
      private static findRedshiftFeatures(tokens: string[]): string[] {
        const features: string[] = [];
        const upperTokens = tokens.map(t => t.toUpperCase());
        
        if (upperTokens.includes('DISTKEY')) { features.push('DISTKEY'); }
        if (upperTokens.includes('SORTKEY')) { features.push('SORTKEY'); }
        if (upperTokens.includes('ENCODE')) { features.push('Column Encoding'); }
        if (upperTokens.includes('COPY')) { features.push('COPY Command'); }
        if (upperTokens.includes('UNLOAD')) { features.push('UNLOAD Command'); }
        if (upperTokens.includes('ANALYZE')) { features.push('ANALYZE Command'); }
        if (upperTokens.includes('VACUUM')) { features.push('VACUUM Command'); }
        
        // Check for Redshift functions
        this.REDSHIFT_FUNCTIONS.forEach(func => {
            if (upperTokens.some(token => token.includes(func))) {
                features.push(`${func} Function`);
            }
        });
        
        return [...new Set(features)]; // Remove duplicates
    }
      private static formatKeywords(sql: string, keywordCase: 'upper' | 'lower' | 'preserve'): string {
        if (keywordCase === 'preserve') { return sql; }
        
        let formatted = sql;
        this.REDSHIFT_KEYWORDS.forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
            const replacement = keywordCase === 'upper' ? keyword.toUpperCase() : keyword.toLowerCase();
            formatted = formatted.replace(regex, replacement);
        });
        
        return formatted;
    }
    
    private static formatIndentation(sql: string, indentSize: number): string {
        // Basic indentation - would need more sophisticated logic for production
        const indent = ' '.repeat(indentSize);
        return sql.replace(/\n/g, '\n' + indent);
    }
    
    private static formatCommas(sql: string, commaStyle: 'leading' | 'trailing'): string {
        if (commaStyle === 'leading') {
            return sql.replace(/,\s*/g, '\n, ');
        }
        return sql.replace(/,\s*/g, ',\n');
    }
    
    private static formatLineBreaks(sql: string, maxLineLength: number): string {
        // Basic line breaking - would need more sophisticated logic
        const words = sql.split(' ');
        const lines: string[] = [];
        let currentLine = '';
          words.forEach(word => {
            if (currentLine.length + word.length + 1 <= maxLineLength) {
                currentLine += (currentLine ? ' ' : '') + word;
            } else {
                if (currentLine) { lines.push(currentLine); }
                currentLine = word;
            }
        });
        
        if (currentLine) { lines.push(currentLine); }
        return lines.join('\n');
    }
    
    private static hasDistKeyOptimization(sql: string): boolean {
        return sql.toUpperCase().includes('DISTKEY') || 
               sql.toUpperCase().includes('DISTRIBUTION');
    }
    
    private static hasStringOperations(sql: string): boolean {
        const stringFunctions = ['LIKE', 'ILIKE', 'REGEXP', 'SUBSTR', 'LENGTH', 'TRIM'];
        return stringFunctions.some(func => 
            sql.toUpperCase().includes(func)
        );
    }
    
    private static hasDateOperations(sql: string): boolean {
        const dateFunctions = ['DATE', 'TIMESTAMP', 'EXTRACT', 'DATE_TRUNC', 'DATEADD', 'DATEDIFF'];
        return dateFunctions.some(func => 
            sql.toUpperCase().includes(func)
        );
    }
      private static hasBalancedParentheses(sql: string): boolean {
        let count = 0;
        for (const char of sql) {
            if (char === '(') { count++; }
            if (char === ')') { count--; }
            if (count < 0) { return false; }
        }
        return count === 0;
    }
    
    private static hasBalancedQuotes(sql: string): boolean {
        const singleQuotes = (sql.match(/'/g) || []).length;
        const doubleQuotes = (sql.match(/"/g) || []).length;
        return singleQuotes % 2 === 0 && doubleQuotes % 2 === 0;
    }
    
    private static hasValidSqlStatement(sql: string): boolean {
        const upperSql = sql.toUpperCase();
        return this.REDSHIFT_KEYWORDS.some(keyword => 
            upperSql.includes(keyword)
        );
    }
}