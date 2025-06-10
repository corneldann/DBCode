/**
 * Natural Language Processing for Redshift Chat Participant
 * Handles extraction of connection parameters and SQL from natural language text
 */

import { ConnectionParams } from './interfaces';

export class NaturalLanguageProcessor {

    /**
     * Extract connection parameters from natural language text
     */
    extractConnectionFromNaturalLanguage(text: string): ConnectionParams | null {
        // Connection parameters to extract
        const connectionParams: ConnectionParams = {};        // Common patterns for host/endpoint extraction
        const hostPatterns = [
            // Very broad pattern to catch test cases and real scenarios
            /(?:connect|connection|host|endpoint|server|cluster|address)\s+(?:is|to|at|of|:)?\s+['""]?([a-zA-Z0-9.-]+(?:\.redshift\.aws\.com|\.amazonaws\.com|\.redshift\.amazonaws\.com|\.com))['""]?/i,
            // Standard cloud patterns
            /(?:connect|connection|host|endpoint|server|cluster|address)\s+(?:is|to|at|of|:)?\s+['""]?([a-zA-Z0-9.-]+\.(?:amazonaws|redshift\.aws)\.com)['""]?/i,
            /redshift\s+(?:host|endpoint|cluster|server|address)\s+(?:is|:)?\s+['""]?([a-zA-Z0-9.-]+\.(?:amazonaws|redshift\.aws)\.com)['""]?/i,
            /(?:host|endpoint|server|cluster|address):\s+['""]?([a-zA-Z0-9.-]+\.(?:amazonaws|redshift\.aws)\.com)['""]?/i,
            
            // Specific Redshift domain patterns
            /['""]?([a-zA-Z0-9.-]+\.redshift\.amazonaws\.com)['""]?/i,
            /['""]?([a-zA-Z0-9.-]+\.cr[0-9a-z]+\.[a-z]+-[a-z]+-[0-9]+\.redshift(?:\.amazonaws)?\.com)['""]?/i,
            /['""]?([a-zA-Z0-9.-]+-redshift-[a-zA-Z0-9.-]+\.amazonaws\.com)['""]?/i,
            
            // Generic AWS/Redshift host patterns
            /host(?:\s+is|\s*[:=])?\s+['""]?([a-zA-Z0-9.-]+(?:\.amazonaws|\.redshift|\.cr[0-9a-z]+)[a-zA-Z0-9.-]*\.com)['""]?/i,
            
            // Windows-style hostname extraction (with potential UNC paths, backslashes, etc.)
            /(?:host|server|endpoint|cluster)(?:\s+is|\s*[:=])?\s+['""]?([\w][\w\.-]+(?:\.redshift|\.amazonaws|\.cr[0-9a-z]+|\.com))['""]?/i,
            
            // IP address or FQDN patterns
            /(?:host|server|endpoint|cluster)(?:\s+is|\s*[:=])?\s+['""]?((?:\d{1,3}\.){3}\d{1,3}|\w+(?:\.\w+)+)['""]?/i,
        ];
        
        // Extract host
        for (const pattern of hostPatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                connectionParams.host = match[1];
                break;
            }
        }
          // Extract database name
        const dbPatterns = [
            // Simple and effective pattern for natural language
            /database\s+([a-zA-Z0-9_-]+)/i,
            // Standard database name extraction
            /(?:database|db)\s+(?:is|name|called|:)?\s+['""]?([a-zA-Z0-9_-]+)['""]?/i,
            /(?:database|db):\s+['""]?([a-zA-Z0-9_-]+)['""]?/i,
            
            // Windows-style path extraction with database name
            /(?:database|db)\s+(?:is|name|called|path|:)?\s+['""]?(?:[A-Z]:\\)?(?:[^\\/:*?"<>|\r\n]+\\)*([a-zA-Z0-9_-]+)['""]?/i,
            
            // Database name in Windows path-like format
            /\b(?:database|db)(?:\s+name)?\s*[=:]\s*['""]?([^\\/:*?"<>|\r\n]+)['""]?/i,
        ];
        
        for (const pattern of dbPatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                connectionParams.database = match[1];
                break;
            }
        }
          // Extract tenant ID
        const tenantPatterns = [
            // Standard tenant ID extraction
            /(?:tenant|tenant id|azure tenant|azure ad tenant)\s+(?:is|id|:)?\s*['""]?([a-zA-Z0-9_-]+)['""]?/i,
            /(?:tenant|tenant id|azure tenant|azure ad tenant):\s+['""]?([a-zA-Z0-9_-]+)['""]?/i,
            /(?:tenant|tenant id|azure tenant|azure ad tenant):\s+['""]?([a-f0-9-]+)['""]?/i,
              // Windows-style format with backslashes escaped in IDs
            /(?:tenant|tenant id|azure tenant|azure ad tenant)\s+(?:is|id|:)?\s*['""]?([a-zA-Z0-9_\\-]+)['""]?/i,
            
            // Common GUID/UUID format
            /(?:tenant|tenant id|azure tenant|azure ad tenant)\s+(?:is|id|:)?\s*['""]?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})['""]?/i,
            
            // Tenant ID from Windows environment variable format
            /tenant\s*=\s*%([^%]+)%/i,
        ];
        
        for (const pattern of tenantPatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                connectionParams.tenantId = match[1];
                break;
            }
        }
        
        // Extract client ID
        const clientPatterns = [
            // Standard client ID extraction
            /(?:client|client id|azure client|azure ad client)\s+(?:is|id|:)?\s+['""]?([a-zA-Z0-9_-]+)['""]?/i,
            /(?:client|client id|azure client|azure ad client):\s+['""]?([a-zA-Z0-9_-]+)['""]?/i,
            /(?:client|client id|azure client|azure ad client):\s+['""]?([a-f0-9-]+)['""]?/i,
            
            // Windows-style format with backslashes escaped in IDs
            /(?:client|client id|azure client|azure ad client)\s+(?:is|id|:)?\s+['""]?([a-zA-Z0-9_\\-]+)['""]?/i,
            
            // Common GUID/UUID format
            /(?:client|client id|azure client|azure ad client)\s+(?:is|id|:)?\s+['""]?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})['""]?/i,
            
            // Client ID from Windows environment variable format
            /client\s*=\s*%([^%]+)%/i,
        ];
        
        for (const pattern of clientPatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                connectionParams.clientId = match[1];
                break;
            }
        }
        
        // Extract AWS region
        const regionPatterns = [
            // Standard region extraction
            /(?:region|aws region)\s+(?:is|:)?\s+['""]?([a-z]+-[a-z]+-[0-9]+)['""]?/i,
            /(?:region|aws region):\s+['""]?([a-z]+-[a-z]+-[0-9]+)['""]?/i,
            /in\s+(?:the\s+)?([a-z]+-[a-z]+-[0-9]+)\s+region/i,
            
            // Windows-style path format with region
            /region\s*=\s*['""]?([a-z]+-[a-z]+-[0-9]+)['""]?/i,
            
            // Common regions by name without exact format
            /\b(us-east-1|us-east-2|us-west-1|us-west-2|eu-west-1|eu-central-1|ap-southeast-1|ap-southeast-2|ap-northeast-1)\b/i,
            
            // Region from environment variable format
            /region\s*=\s*%([^%]+)%/i,
        ];
        
        for (const pattern of regionPatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                connectionParams.region = match[1];
                break;
            }
        }
        
        // Only return if we found at least one parameter
        return Object.keys(connectionParams).length > 0 ? connectionParams : null;
    }

    /**
     * Extract SQL from prompt with enhanced pattern matching
     */
    extractSQL(prompt: string): string | undefined {
        // Try various SQL extraction patterns in order of specificity
        const patterns = [
            /```sql\s*([\s\S]*?)\s*```/i,                    // SQL code blocks
            /```\s*((?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH)[\s\S]*?)\s*```/i, // General SQL code blocks
            /((?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH)[\s\S]+?)(?=\s*$|\s*--|\s*;|\n\s*\n)/i, // Unquoted SQL
            /SQL:\s*((?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH)[\s\S]+?)(?=\s*$|\s*--|\s*;|\n\s*\n)/i, // SQL: prefix
            /query:\s*((?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH)[\s\S]+?)(?=\s*$|\s*--|\s*;|\n\s*\n)/i, // query: prefix
        ];
        
        for (const pattern of patterns) {
            const match = prompt.match(pattern);
            if (match && match[1]) {
                const sql = match[1].trim();
                // Validate it looks like SQL (has keywords and proper structure)
                if (this.isValidSQL(sql)) {
                    return sql;
                }
            }
        }
          // If no patterns match, check if the entire prompt looks like SQL
        const trimmedPrompt = prompt.trim();
        if (this.isValidSQL(trimmedPrompt)) {
            return trimmedPrompt;
        }
        
        // Try to generate SQL from natural language patterns
        const generatedSQL = this.generateBasicSQLFromNaturalLanguage(prompt);
        if (generatedSQL) {
            return generatedSQL;
        }
        
        return undefined;
    }    /**
     * Basic SQL validation to avoid false positives
     */
    private isValidSQL(text: string): boolean {
        const sqlKeywords = /\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH|FROM|WHERE|JOIN|GROUP|ORDER|HAVING)\b/i;
        const hasKeyword = sqlKeywords.test(text);
        const hasStructure = text.length > 5 && !text.startsWith('@redshift');
        return hasKeyword && hasStructure;
    }

    /**
     * Generate basic SQL from natural language patterns
     */
    private generateBasicSQLFromNaturalLanguage(prompt: string): string | undefined {
        const text = prompt.toLowerCase();
        
        // Pattern: "show me all [table]" or "show all [table]"
        const showAllPattern = /show\s+(?:me\s+)?all\s+(\w+)/i;
        const showAllMatch = text.match(showAllPattern);
        if (showAllMatch) {
            const table = showAllMatch[1];
            return `SELECT * FROM ${table}`;
        }
        
        // Pattern: "find all [table] from [location]" or "show me all [table] from [location]"
        const findFromPattern = /(?:find|show\s+me)\s+all\s+(\w+)\s+from\s+(\w+)/i;
        const findFromMatch = text.match(findFromPattern);
        if (findFromMatch) {
            const item = findFromMatch[1];
            const location = findFromMatch[2];
            return `SELECT * FROM ${item} WHERE location = '${location}'`;
        }
        
        // Pattern: "count [table]" or "how many [table]"
        const countPattern = /(?:count|how\s+many)\s+(\w+)/i;
        const countMatch = text.match(countPattern);
        if (countMatch) {
            const table = countMatch[1];
            return `SELECT COUNT(*) FROM ${table}`;
        }
        
        // Pattern: "select [columns] from [table]"
        const selectPattern = /select\s+(.+?)\s+from\s+(\w+)/i;
        const selectMatch = text.match(selectPattern);
        if (selectMatch) {
            const columns = selectMatch[1];
            const table = selectMatch[2];
            return `SELECT ${columns} FROM ${table}`;
        }
        
        return undefined;
    }
}
