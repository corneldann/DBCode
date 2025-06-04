/**
 * Follow-up Provider for Redshift Chat Participant
 * Provides contextual follow-up suggestions based on chat history
 */

import * as vscode from 'vscode';

export class FollowupProvider implements vscode.ChatFollowupProvider {

    provideFollowups(
        result: vscode.ChatResult, 
        context: vscode.ChatContext, 
        token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.ChatFollowup[]> {
        // Helper function to extract SQL queries from Copilot messages
        function extractSQLQuery(message: string): string {
            // Look for SQL after a code block marker, SELECT statement, or "query:" text
            const queryPatterns = [
                /SELECT\s+[\w\*]+\s+FROM\s+[\w\.]+/i,            // Basic SELECT FROM pattern
                /SELECT\s+[\w\*\.(),\s]+\s+FROM\s+[\w\.]+/i,      // More complex SELECT with functions
                /SELECT\s+[\w\*\.(),\s]+(\s+AS\s+[\w]+)?[,\s]*/i, // SELECT with aliases but no FROM
                /SELECT\s+current_[a-z_()]+/i,                    // Special functions like current_date
                /SELECT\s+version\(\)/i                           // Version function
            ];
            
            for (const pattern of queryPatterns) {
                const match = message.match(pattern);
                if (match) {
                    const sqlStart = message.indexOf(match[0]);
                    // Extract from start of match until end of line or common ending
                    let sqlEnd = message.indexOf('\n\n', sqlStart);
                    if (sqlEnd === -1) {
                        sqlEnd = message.indexOf(';', sqlStart);
                    }
                    if (sqlEnd === -1) {
                        sqlEnd = message.length;
                    }
                    
                    return message.substring(sqlStart, sqlEnd + 1).trim();
                }
            }
            return '';
        }

        // Enhanced followups for better Copilot integration
        const lastMessageTurn = context.history.at(-1);
        const lastMessageContent = lastMessageTurn && 'content' in lastMessageTurn 
            ? String(lastMessageTurn.content) 
            : '';
        
        // Base followup options always available
        const followups = [
            {
                prompt: 'Show me how to setup JDBC',
                label: '🔧 Setup JDBC',
                command: 'setup'
            },
            {
                prompt: 'Test my connection',
                label: '🔗 Test Connection',
                command: 'test'
            },
            {
                prompt: 'Show available tables',
                label: '📋 Describe Schema',
                command: 'describe'
            }
        ];
        
        // Add connection button when credentials appear in the conversation
        // Look for key connection parameters in the message text
        if (lastMessageContent) {
            // Connection parameter patterns - enhanced for Windows environments
            const hostPattern = /(?:host|endpoint|server|cluster)[\s:=]+([\w.-]+\.(?:amazonaws\.com|redshift\.amazonaws\.com|cr[0-9a-z]+\.[a-z]+-[a-z]+-[0-9]+\.redshift(?:\.amazonaws)?\.com|[\w.-]+\.com))/i;
            const dbPattern = /(?:database|db)[\s:=]+(\w+)/i;
            const tenantPattern = /(?:tenant|tenant id)[\s:=]+([a-f0-9-]+)/i;
            const clientPattern = /(?:client|client id)[\s:=]+([a-f0-9-]+)/i;
            const regionPattern = /(?:region)[\s:=]+([a-z]+-[a-z]+-\d+)/i;
            
            // Additional Windows-specific patterns
            const winHostPattern = /(?:host|server|address)\s*=\s*["']?([\w.-]+\.\w+)["']?/i;
            const winDbPattern = /(?:database|db)\s*=\s*["']?([^"'\\/:*?<>|\r\n]+)["']?/i;
            
            // GUID pattern for tenant/client IDs
            const guidPattern = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
            
            // Try to extract connection parameters from standard patterns
            let hostMatch = lastMessageContent.match(hostPattern);
            let dbMatch = lastMessageContent.match(dbPattern);
            let tenantMatch = lastMessageContent.match(tenantPattern);
            let clientMatch = lastMessageContent.match(clientPattern);
            let regionMatch = lastMessageContent.match(regionPattern);
            
            // Try Windows-specific patterns if standard ones didn't match
            if (!hostMatch) {
                hostMatch = lastMessageContent.match(winHostPattern);
            }
            if (!dbMatch) {
                dbMatch = lastMessageContent.match(winDbPattern);
            }
            
            // Look for GUIDs that might be tenant or client IDs
            if (!tenantMatch || !clientMatch) {
                // Find individual GUIDs
                const guid1 = lastMessageContent.match(new RegExp(guidPattern.source, 'i'));
                if (guid1) {
                    // Find a second GUID that doesn't match the first one
                    const restOfContent = lastMessageContent.replace(guid1[0], '');
                    const guid2 = restOfContent.match(new RegExp(guidPattern.source, 'i'));
                    
                    // If we found two distinct GUIDs
                    if (guid2) {
                        // Assign them to tenant and client if needed
                        if (!tenantMatch) {
                            tenantMatch = guid1;
                        }
                        if (!clientMatch) {
                            clientMatch = guid2;
                        }
                    } else {
                        // Only one GUID found
                        if (!tenantMatch) {
                            tenantMatch = guid1;
                        } else if (!clientMatch) {
                            clientMatch = guid1;
                        }
                    }
                }
            }
            
            // If we found at least 3 connection parameters, add a "Test Connection" button
            if ((hostMatch && dbMatch && tenantMatch) || 
                (hostMatch && dbMatch && clientMatch) ||
                (hostMatch && tenantMatch && clientMatch)) {
                
                // Build a connection command with the extracted parameters
                const host = hostMatch ? hostMatch[1] : '';
                const db = dbMatch ? dbMatch[1] : '';
                const tenant = tenantMatch ? tenantMatch[1] : '';
                const client = clientMatch ? clientMatch[1] : '';
                const region = regionMatch ? regionMatch[1] : 'us-east-1'; // Default region
                
                // Add this as the top followup option
                followups.unshift({
                    prompt: `@redshift test host=${host} database=${db} tenant=${tenant} client=${client} region=${region}`,
                    label: '🔑 Connect with Extracted Credentials',
                    command: 'test'
                });
            }
        }
        
        // Add query execution options when Copilot suggests SQL
        if (lastMessageContent && 
            lastMessageContent.includes('SELECT') && 
            (lastMessageContent.includes('FROM') || 
             lastMessageContent.includes('current_') || 
             lastMessageContent.includes('version()'))) {
            
            // Extract just the SQL portion from the message for cleaner followups
            let sqlQuery = lastMessageContent;
            if (lastMessageContent.includes('```sql')) {
                const sqlMatch = lastMessageContent.match(/```sql\n([\s\S]*?)```/);
                sqlQuery = sqlMatch ? sqlMatch[1].trim() : extractSQLQuery(lastMessageContent);
            } else {
                sqlQuery = extractSQLQuery(lastMessageContent);
            }
            
            // Only add if we have a valid-looking SQL query
            if (sqlQuery && sqlQuery.includes('SELECT')) {
                followups.unshift({
                    prompt: `@redshift query\n\n${sqlQuery}`,
                    label: '▶️ Run This SQL Query',
                    command: 'query'
                });
            }
        }
        
        return followups;
    }
}
