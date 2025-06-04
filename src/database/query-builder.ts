/**
 * SQL Query Builder and Utilities
 */

export class QueryBuilder {
    
    /**
     * Build schema information query
     */
    static buildSchemaQuery(schema?: string, table?: string): string {
        const schemaFilter = schema ? `AND table_schema = '${schema}'` : "AND table_schema = 'public'";
        const tableFilter = table ? `AND table_name = '${table}'` : '';

        return `
            SELECT 
                table_name,
                column_name,
                data_type,
                is_nullable,
                column_default
            FROM information_schema.columns
            WHERE table_catalog = current_database()
            ${schemaFilter}
            ${tableFilter}
            ORDER BY table_name, ordinal_position
        `.trim();
    }

    /**
     * Build connection test query
     */
    static buildConnectionTestQuery(): string {
        return `
            SELECT 
                current_user as username,
                current_database() as database,
                version() as version,
                current_timestamp as timestamp
        `.trim();
    }

    /**
     * Build table list query
     */
    static buildTableListQuery(schema: string = 'public'): string {
        return `
            SELECT 
                table_name,
                table_type,
                table_schema
            FROM information_schema.tables
            WHERE table_schema = '${schema}'
            ORDER BY table_name
        `.trim();
    }

    /**
     * Validate SQL syntax (basic check)
     */
    static validateSQL(sql: string): { isValid: boolean; error?: string } {
        const trimmed = sql.trim();
        
        if (!trimmed) {
            return { isValid: false, error: 'SQL query is empty' };
        }
        
        // Check for basic SQL keywords
        const sqlKeywords = /\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH|SHOW|DESCRIBE)\b/i;
        if (!sqlKeywords.test(trimmed)) {
            return { isValid: false, error: 'No SQL keywords found' };
        }
          // Check for balanced parentheses
        let parenCount = 0;
        for (const char of trimmed) {
            if (char === '(') {
                parenCount++;
            }
            if (char === ')') {
                parenCount--;
            }
            if (parenCount < 0) {
                return { isValid: false, error: 'Unbalanced parentheses' };
            }
        }
        
        if (parenCount !== 0) {
            return { isValid: false, error: 'Unbalanced parentheses' };
        }
        
        return { isValid: true };
    }

    /**
     * Format query results for display
     */
    static formatResults(results: any): string {
        if (!results.rows || results.rows.length === 0) {
            return '*No rows returned*';
        }

        // Create table header
        const headers = results.columns.map((col: any) => col.name).join(' | ');
        const separator = results.columns.map(() => '---').join(' | ');
        
        let output = `| ${headers} |\n| ${separator} |\n`;
        
        // Show first 10 rows
        const displayRows = results.rows.slice(0, 10);
        for (const row of displayRows) {
            output += `| ${row.join(' | ')} |\n`;
        }
        
        if (results.rows.length > 10) {
            output += `\n*Showing first 10 of ${results.rows.length} rows*`;
        }
        
        return output;
    }
}
