/**
 * Redshift SQL Enhancements
 * Enhanced support for Amazon Redshift's PostgreSQL-compatible SQL dialect with PL/pgSQL features
 * 
 * Based on AWS Redshift documentation:
 * https://docs.aws.amazon.com/redshift/latest/dg/c_redshift-and-postgres-sql.html
 */

import * as vscode from 'vscode';

/**
 * Redshift SQL dialect features and compatibility
 */
export interface RedshiftSQLFeatures {
    // PostgreSQL compatibility level
    postgresqlVersion: string;
    supportedPLpgSQLFeatures: string[];
    redshiftSpecificFunctions: string[];
    distributionKeySupport: boolean;
    sortKeySupport: boolean;
    compressionSupport: boolean;
    
    // Data type support
    supportedDataTypes: RedshiftDataType[];
    unsupportedPostgresFeatures: string[];
}

export interface RedshiftDataType {
    name: string;
    postgresEquivalent?: string;
    redshiftSpecific: boolean;
    compressionEncodings: string[];
    description: string;
    examples: string[];
}

/**
 * Enhanced SQL validation for Redshift compatibility
 */
export class RedshiftSQLValidator {
    private static readonly REDSHIFT_DATA_TYPES: RedshiftDataType[] = [
        {
            name: 'SMALLINT',
            postgresEquivalent: 'SMALLINT',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'LZO', 'MOSTLY8', 'MOSTLY16', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: '2-byte signed integer',
            examples: ['SMALLINT', 'SMALLINT ENCODE MOSTLY8']
        },
        {
            name: 'INTEGER',
            postgresEquivalent: 'INTEGER',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'LZO', 'MOSTLY8', 'MOSTLY16', 'MOSTLY32', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: '4-byte signed integer',
            examples: ['INTEGER', 'INT', 'INT ENCODE DELTA']
        },
        {
            name: 'BIGINT',
            postgresEquivalent: 'BIGINT',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'LZO', 'MOSTLY8', 'MOSTLY16', 'MOSTLY32', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: '8-byte signed integer',
            examples: ['BIGINT', 'BIGINT ENCODE AZ64']
        },
        {
            name: 'DECIMAL',
            postgresEquivalent: 'DECIMAL',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'LZO', 'MOSTLY8', 'MOSTLY16', 'MOSTLY32', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'Exact numeric with user-defined precision',
            examples: ['DECIMAL(10,2)', 'NUMERIC(18,4) ENCODE ZSTD']
        },
        {
            name: 'REAL',
            postgresEquivalent: 'REAL',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: '4-byte floating point',
            examples: ['REAL', 'FLOAT4']
        },
        {
            name: 'DOUBLE PRECISION',
            postgresEquivalent: 'DOUBLE PRECISION',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: '8-byte floating point',
            examples: ['DOUBLE PRECISION', 'FLOAT8']
        },
        {
            name: 'BOOLEAN',
            postgresEquivalent: 'BOOLEAN',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'True/false value',
            examples: ['BOOLEAN', 'BOOL']
        },
        {
            name: 'CHAR',
            postgresEquivalent: 'CHAR',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'LZO', 'RAW', 'RUNLENGTH', 'TEXT255', 'TEXT32K', 'ZSTD'],
            description: 'Fixed-length character string',
            examples: ['CHAR(10)', 'CHARACTER(5) ENCODE LZO']
        },
        {
            name: 'VARCHAR',
            postgresEquivalent: 'VARCHAR',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'LZO', 'RAW', 'RUNLENGTH', 'TEXT255', 'TEXT32K', 'ZSTD'],
            description: 'Variable-length character string',
            examples: ['VARCHAR(255)', 'VARCHAR(MAX)', 'CHARACTER VARYING(100) ENCODE TEXT255']
        },
        {
            name: 'DATE',
            postgresEquivalent: 'DATE',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'Calendar date (year, month, day)',
            examples: ['DATE', 'DATE ENCODE DELTA32K']
        },
        {
            name: 'TIMESTAMP',
            postgresEquivalent: 'TIMESTAMP',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'Date and time without time zone',
            examples: ['TIMESTAMP', 'TIMESTAMP WITHOUT TIME ZONE']
        },
        {
            name: 'TIMESTAMPTZ',
            postgresEquivalent: 'TIMESTAMPTZ',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'Date and time with time zone',
            examples: ['TIMESTAMPTZ', 'TIMESTAMP WITH TIME ZONE']
        },
        {
            name: 'TIME',
            postgresEquivalent: 'TIME',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'DELTA', 'DELTA32K', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'Time of day without time zone',
            examples: ['TIME', 'TIME WITHOUT TIME ZONE']
        },
        {
            name: 'TIMETZ',
            postgresEquivalent: 'TIMETZ',
            redshiftSpecific: false,
            compressionEncodings: ['AZ64', 'BYTEDICT', 'RAW', 'RUNLENGTH', 'ZSTD'],
            description: 'Time of day with time zone',
            examples: ['TIMETZ', 'TIME WITH TIME ZONE']
        },
        {
            name: 'GEOMETRY',
            redshiftSpecific: true,
            compressionEncodings: ['RAW', 'ZSTD'],
            description: 'Spatial data for geographic information systems',
            examples: ['GEOMETRY', 'GEOMETRY ENCODE ZSTD']
        },
        {
            name: 'GEOGRAPHY',
            redshiftSpecific: true,
            compressionEncodings: ['RAW', 'ZSTD'],
            description: 'Spatial data on Earth surface using longitude/latitude',
            examples: ['GEOGRAPHY', 'GEOGRAPHY ENCODE ZSTD']
        },
        {
            name: 'HLLSKETCH',
            redshiftSpecific: true,
            compressionEncodings: ['RAW', 'ZSTD'],
            description: 'HyperLogLog sketch for cardinality estimation',
            examples: ['HLLSKETCH', 'HLLSKETCH ENCODE ZSTD']
        },
        {
            name: 'SUPER',
            redshiftSpecific: true,
            compressionEncodings: ['RAW', 'ZSTD'],
            description: 'Schemaless data type for semi-structured data (JSON, etc.)',
            examples: ['SUPER', 'SUPER ENCODE ZSTD']
        }
    ];

    private static readonly REDSHIFT_SPECIFIC_FUNCTIONS = [
        // Date/Time functions
        'DATEADD', 'DATEDIFF', 'DATE_PART', 'DATE_TRUNC', 'EXTRACT',
        'GETDATE', 'SYSDATE', 'TIMEOFDAY', 'TIMEZONE',
        
        // String functions
        'CHARINDEX', 'LEFT', 'RIGHT', 'LEN', 'REVERSE', 'REPLICATE',
        'SPLIT_PART', 'REGEXP_REPLACE', 'REGEXP_SUBSTR', 'REGEXP_COUNT',
        'TRANSLATE', 'CHR', 'ASCII',
        
        // JSON functions
        'JSON_EXTRACT_PATH_TEXT', 'JSON_EXTRACT_ARRAY_ELEMENT_TEXT',
        'JSON_SERIALIZE', 'JSON_PARSE', 'IS_VALID_JSON', 'IS_VALID_JSON_ARRAY',
        
        // Aggregate functions
        'MEDIAN', 'PERCENTILE_CONT', 'PERCENTILE_DISC', 'APPROXIMATE_COUNT',
        'APPROXIMATE_PERCENTILE', 'LISTAGG',
        
        // Window functions
        'RATIO_TO_REPORT', 'CUME_DIST', 'PERCENT_RANK', 'NTILE',
        'FIRST_VALUE', 'LAST_VALUE', 'NTH_VALUE',
        
        // System functions
        'CURRENT_SCHEMA', 'CURRENT_SCHEMAS', 'HAS_DATABASE_PRIVILEGE',
        'HAS_SCHEMA_PRIVILEGE', 'HAS_TABLE_PRIVILEGE', 'PG_BACKEND_PID',
        'PG_CANCEL_BACKEND', 'SLICE_NUM', 'USER',
        
        // Data conversion
        'CONVERT_TIMEZONE', 'TO_CHAR', 'TO_DATE', 'TO_NUMBER',
        
        // HyperLogLog functions
        'HLL', 'HLL_COMBINE', 'HLL_CARDINALITY',
        
        // Spatial functions (PostGIS-like)
        'ST_AsEWKT', 'ST_AsText', 'ST_GeomFromText', 'ST_Point',
        'ST_DWithin', 'ST_Distance', 'ST_Area', 'ST_Length'
    ];

    private static readonly PLPGSQL_SUPPORTED_FEATURES = [
        'Variables and constants',
        'Control structures (IF, LOOP, FOR, WHILE)',
        'Exception handling (BEGIN/EXCEPTION/END)',
        'Functions and procedures',
        'Cursors',
        'Arrays',
        'Records and row types',
        'Dynamic SQL with EXECUTE',
        'User-defined functions (UDFs)',
        'Stored procedures'
    ];

    private static readonly UNSUPPORTED_POSTGRES_FEATURES = [
        'Triggers',
        'Rules',
        'Inheritance',
        'Check constraints',
        'Exclusion constraints',
        'Partial indexes',
        'Expression indexes',
        'Custom data types',
        'Extensions',
        'Foreign data wrappers',
        'Tablespaces',
        'Sequences with CACHE > 1',
        'LISTEN/NOTIFY',
        'Advisory locks',
        'Full text search',
        'XML data type and functions',
        'Arrays as column types',
        'Composite types',
        'Domains',
        'User-defined operators',
        'User-defined aggregates'
    ];

    /**
     * Validate SQL for Redshift compatibility
     */
    static validateRedshiftSQL(sql: string): {
        isValid: boolean;
        errors: string[];
        warnings: string[];
        suggestions: string[];
        redshiftFeatures: string[];
    } {
        const errors: string[] = [];
        const warnings: string[] = [];
        const suggestions: string[] = [];
        const redshiftFeatures: string[] = [];

        const upperSQL = sql.toUpperCase();

        // Check for unsupported PostgreSQL features
        this.UNSUPPORTED_POSTGRES_FEATURES.forEach(feature => {
            if (this.containsFeature(upperSQL, feature)) {
                errors.push(`Unsupported PostgreSQL feature: ${feature}`);
            }
        });

        // Check for Redshift-specific optimizations
        if (upperSQL.includes('CREATE TABLE') && !upperSQL.includes('DISTKEY')) {
            suggestions.push('Consider adding a DISTKEY for better query performance');
        }

        if (upperSQL.includes('CREATE TABLE') && !upperSQL.includes('SORTKEY')) {
            suggestions.push('Consider adding a SORTKEY for better query performance');
        }

        // Check for proper encoding usage
        if (upperSQL.includes('VARCHAR') && !upperSQL.includes('ENCODE')) {
            suggestions.push('Consider adding compression encoding for VARCHAR columns (e.g., ENCODE LZO)');
        }

        // Detect Redshift-specific features
        this.REDSHIFT_SPECIFIC_FUNCTIONS.forEach(func => {
            if (upperSQL.includes(func)) {
                redshiftFeatures.push(func);
            }
        });

        // Check for COPY command best practices
        if (upperSQL.includes('COPY') && !upperSQL.includes('COMPUPDATE OFF')) {
            warnings.push('Consider using COMPUPDATE OFF with COPY for better performance');
        }

        // Check for VACUUM recommendations
        if (upperSQL.includes('DELETE') || upperSQL.includes('UPDATE')) {
            suggestions.push('Consider running VACUUM after DELETE/UPDATE operations');
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            suggestions,
            redshiftFeatures
        };
    }

    /**
     * Check if SQL contains a specific feature
     */
    private static containsFeature(sql: string, feature: string): boolean {
        const featurePatterns: { [key: string]: RegExp } = {
            'Triggers': /CREATE\s+TRIGGER/i,
            'Rules': /CREATE\s+RULE/i,
            'Inheritance': /INHERITS\s*\(/i,
            'Check constraints': /CHECK\s*\(/i,
            'Exclusion constraints': /EXCLUDE\s+USING/i,
            'Partial indexes': /WHERE\s+.+\s*\)\s*$/i, // Simplified pattern
            'Extensions': /CREATE\s+EXTENSION/i,
            'LISTEN/NOTIFY': /(LISTEN|NOTIFY)\s+/i,
            'Full text search': /(@@|TO_TSVECTOR|TO_TSQUERY)/i
        };

        const pattern = featurePatterns[feature];
        return pattern ? pattern.test(sql) : false;
    }

    /**
     * Get data type recommendations for Redshift
     */
    static getDataTypeRecommendations(dataType: string): {
        isSupported: boolean;
        recommendation?: string;
        compressionOptions: string[];
        bestPractices: string[];
    } {
        const normalizedType = dataType.toUpperCase().replace(/\([^)]*\)/g, '');
        const redshiftType = this.REDSHIFT_DATA_TYPES.find(
            dt => dt.name === normalizedType || dt.postgresEquivalent === normalizedType
        );

        if (!redshiftType) {
            return {
                isSupported: false,
                recommendation: 'Consider using a supported Redshift data type',
                compressionOptions: [],
                bestPractices: ['Review Redshift documentation for supported data types']
            };
        }

        const bestPractices: string[] = [];
        if (redshiftType.compressionEncodings.length > 0) {
            bestPractices.push(`Consider compression: ${redshiftType.compressionEncodings.slice(0, 3).join(', ')}`);
        }

        if (redshiftType.name.includes('VARCHAR')) {
            bestPractices.push('Use appropriate size to optimize storage');
            bestPractices.push('Consider TEXT255 encoding for short strings');
        }

        if (redshiftType.name.includes('INT')) {
            bestPractices.push('Use DELTA encoding for sequential data');
            bestPractices.push('Consider MOSTLY8/MOSTLY16 for data with many repeated values');
        }

        return {
            isSupported: true,
            compressionOptions: redshiftType.compressionEncodings,
            bestPractices
        };
    }
}

/**
 * Enhanced PL/pgSQL support for Redshift
 */
export class RedshiftPLpgSQLHelper {
    /**
     * Generate a Redshift-compatible stored procedure template
     */
    static generateStoredProcedureTemplate(
        procedureName: string,
        parameters: Array<{ name: string; type: string; mode?: 'IN' | 'OUT' | 'INOUT' }> = [],
        language: 'plpgsql' | 'sql' = 'plpgsql'
    ): string {
        const paramList = parameters.map(p => 
            `${p.mode || 'IN'} ${p.name} ${p.type}`
        ).join(',\n    ');

        return `-- Redshift Stored Procedure Template
CREATE OR REPLACE PROCEDURE ${procedureName}(
    ${paramList}
)
LANGUAGE ${language}
AS $$
BEGIN
    -- Procedure logic here
    
    -- Example: Logging and error handling
    BEGIN
        -- Your business logic
        RAISE INFO 'Procedure % started', '${procedureName}';
        
        -- Example transaction handling
        -- COMMIT; -- Explicit commit if needed
        
    EXCEPTION
        WHEN OTHERS THEN
            -- Error handling
            RAISE EXCEPTION 'Error in procedure %: %', '${procedureName}', SQLERRM;
    END;
    
    RAISE INFO 'Procedure % completed successfully', '${procedureName}';
END;
$$;

-- Example usage:
-- CALL ${procedureName}(${parameters.map(p => `parameter_value`).join(', ')});
`;
    }

    /**
     * Generate a Redshift-compatible user-defined function template
     */
    static generateUDFTemplate(
        functionName: string,
        parameters: Array<{ name: string; type: string }> = [],
        returnType: string = 'TEXT',
        language: 'plpgsql' | 'sql' = 'plpgsql'
    ): string {
        const paramList = parameters.map(p => `${p.name} ${p.type}`).join(', ');

        return `-- Redshift User-Defined Function Template
CREATE OR REPLACE FUNCTION ${functionName}(${paramList})
RETURNS ${returnType}
LANGUAGE ${language}
IMMUTABLE -- Use IMMUTABLE, STABLE, or VOLATILE as appropriate
AS $$
${language === 'plpgsql' ? `
DECLARE
    result_var ${returnType};
BEGIN
    -- Function logic here
    
    -- Example processing
    result_var := 'Default result';
    
    -- Return the result
    RETURN result_var;
    
EXCEPTION
    WHEN OTHERS THEN
        -- Error handling
        RAISE EXCEPTION 'Error in function %: %', '${functionName}', SQLERRM;
        RETURN NULL;
END;
` : `
    -- SQL function body
    SELECT 'Default result';
`}
$$;

-- Example usage:
-- SELECT ${functionName}(${parameters.map(p => `parameter_value`).join(', ')});
`;
    }

    /**
     * Get PL/pgSQL best practices for Redshift
     */
    static getPLpgSQLBestPractices(): {
        category: string;
        practices: string[];
    }[] {
        return [
            {
                category: 'Performance',
                practices: [
                    'Use IMMUTABLE functions when possible for better optimization',
                    'Minimize the use of cursors; prefer set-based operations',
                    'Use appropriate transaction boundaries in procedures',
                    'Consider using temporary tables for complex operations',
                    'Avoid recursive functions for large datasets'
                ]
            },
            {
                category: 'Error Handling',
                practices: [
                    'Always include exception handling in procedures',
                    'Use meaningful error messages with SQLERRM',
                    'Log procedure execution for debugging',
                    'Use appropriate exception types (SQLSTATE codes)',
                    'Clean up resources in exception handlers'
                ]
            },
            {
                category: 'Security',
                practices: [
                    'Use SECURITY DEFINER carefully and only when necessary',
                    'Validate all input parameters',
                    'Use parameterized queries to prevent SQL injection',
                    'Grant minimal necessary privileges',
                    'Avoid dynamic SQL construction from user input'
                ]
            },
            {
                category: 'Maintainability',
                practices: [
                    'Use consistent naming conventions',
                    'Include comprehensive comments and documentation',
                    'Keep procedures focused on single responsibilities',
                    'Use variables with descriptive names',
                    'Version your procedure definitions'
                ]
            },
            {
                category: 'Redshift-Specific',
                practices: [
                    'Consider data distribution when working with large tables',
                    'Use ANALYZE and VACUUM operations appropriately',
                    'Leverage Redshift-specific functions for better performance',
                    'Consider using COPY for bulk data operations',
                    'Monitor WLM (Workload Management) queue usage'
                ]
            }
        ];
    }

    /**
     * Generate common PL/pgSQL patterns for Redshift
     */
    static getCommonPatterns(): Array<{
        name: string;
        description: string;
        template: string;
        useCase: string;
    }> {
        return [
            {
                name: 'Error Handling Pattern',
                description: 'Robust error handling with logging',
                template: `BEGIN
    -- Your main logic here
    RAISE INFO 'Starting operation: %', operation_name;
    
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Duplicate key error: %', SQLERRM;
    WHEN foreign_key_violation THEN
        RAISE EXCEPTION 'Foreign key constraint error: %', SQLERRM;
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Unexpected error: %', SQLERRM;
END;`,
                useCase: 'Data integrity operations, batch processing'
            },
            {
                name: 'Conditional Processing',
                description: 'IF-THEN-ELSE logic with multiple conditions',
                template: `IF condition1 THEN
    -- Action for condition1
    result := 'Option 1';
ELSIF condition2 THEN
    -- Action for condition2
    result := 'Option 2';
ELSE
    -- Default action
    result := 'Default';
END IF;`,
                useCase: 'Business rule implementation, data validation'
            },
            {
                name: 'Loop Processing',
                description: 'FOR loop for iterating over query results',
                template: `FOR record IN SELECT * FROM table_name WHERE condition LOOP
    -- Process each record
    RAISE INFO 'Processing record: %', record.id;
    
    -- Your processing logic here
    
END LOOP;`,
                useCase: 'Row-by-row processing, data transformation'
            },
            {
                name: 'Dynamic SQL',
                description: 'Safe dynamic SQL execution',
                template: `sql_statement := 'SELECT * FROM ' || quote_ident(table_name) || 
                   ' WHERE ' || quote_ident(column_name) || ' = $1';
                   
EXECUTE sql_statement USING parameter_value;`,
                useCase: 'Table name parameterization, dynamic filtering'
            },
            {
                name: 'Cursor Usage',
                description: 'Explicit cursor for memory-efficient processing',
                template: `DECLARE
    cur CURSOR FOR SELECT * FROM large_table WHERE condition;
    rec RECORD;
BEGIN
    OPEN cur;
    LOOP
        FETCH cur INTO rec;
        EXIT WHEN NOT FOUND;
        
        -- Process record
        
    END LOOP;
    CLOSE cur;
END;`,
                useCase: 'Large dataset processing, memory optimization'
            }
        ];
    }
}

/**
 * Redshift SQL formatting with PostgreSQL compatibility
 */
export class RedshiftSQLFormatter {
    /**
     * Format SQL with Redshift-specific enhancements
     */
    static formatRedshiftSQL(sql: string, options: {
        includeCompressionHints?: boolean;
        includeDistributionHints?: boolean;
        optimizeForRedshift?: boolean;
        formatPLpgSQL?: boolean;
    } = {}): string {
        let formatted = sql;

        if (options.formatPLpgSQL) {
            formatted = this.formatPLpgSQLBlocks(formatted);
        }

        if (options.includeCompressionHints) {
            formatted = this.addCompressionHints(formatted);
        }

        if (options.includeDistributionHints) {
            formatted = this.addDistributionHints(formatted);
        }

        if (options.optimizeForRedshift) {
            formatted = this.applyRedshiftOptimizations(formatted);
        }

        return formatted;
    }

    /**
     * Format PL/pgSQL blocks with proper indentation
     */
    private static formatPLpgSQLBlocks(sql: string): string {
        // Add proper indentation for PL/pgSQL blocks
        return sql
            .replace(/\bBEGIN\b/gi, 'BEGIN')
            .replace(/\bEND\b/gi, 'END')
            .replace(/\bIF\b/gi, 'IF')
            .replace(/\bTHEN\b/gi, 'THEN')
            .replace(/\bELSE\b/gi, 'ELSE')
            .replace(/\bELSIF\b/gi, 'ELSIF')
            .replace(/\bLOOP\b/gi, 'LOOP')
            .replace(/\bFOR\b/gi, 'FOR')
            .replace(/\bWHILE\b/gi, 'WHILE')
            .replace(/\bEXCEPTION\b/gi, 'EXCEPTION')
            .replace(/\bWHEN\b/gi, 'WHEN')
            .replace(/\bRAISE\b/gi, 'RAISE');
    }

    /**
     * Add compression encoding suggestions
     */
    private static addCompressionHints(sql: string): string {
        return sql.replace(
            /(\w+)\s+(VARCHAR\(\d+\))/gi,
            '$1 $2 ENCODE LZO'
        ).replace(
            /(\w+)\s+(INTEGER|INT)/gi,
            '$1 $2 ENCODE DELTA'
        );
    }

    /**
     * Add distribution key suggestions
     */
    private static addDistributionHints(sql: string): string {
        if (sql.toUpperCase().includes('CREATE TABLE') && !sql.toUpperCase().includes('DISTKEY')) {
            return sql.replace(
                /CREATE TABLE/gi,
                'CREATE TABLE -- Consider adding: DISTKEY(column_name)'
            );
        }
        return sql;
    }

    /**
     * Apply Redshift-specific optimizations
     */
    private static applyRedshiftOptimizations(sql: string): string {
        let optimized = sql;

        // Suggest COPY instead of INSERT for bulk operations
        if (optimized.toUpperCase().includes('INSERT INTO') && optimized.split('\n').length > 10) {
            optimized = `-- Consider using COPY for bulk inserts:\n-- COPY table_name FROM 's3://bucket/data.csv' CREDENTIALS 'aws_access_key_id=xxx;aws_secret_access_key=xxx' CSV;\n\n${optimized}`;
        }

        // Add ANALYZE suggestions after data modifications
        if (optimized.toUpperCase().includes('INSERT') || optimized.toUpperCase().includes('UPDATE') || optimized.toUpperCase().includes('DELETE')) {
            optimized += `\n\n-- Consider running: ANALYZE table_name;`;
        }

        return optimized;
    }
}
