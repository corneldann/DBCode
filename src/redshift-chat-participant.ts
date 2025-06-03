/**
 * GitHub Copilot Chat Participant for Amazon Redshift
 * 
 * This file implements a Copilot Chat participant that appears when you type @redshift
 * in VS Code Chat. It provides interactive access to Redshift databases with OAuth SSO.
 */

import * as vscode from 'vscode';
import { RedshiftJDBCOAuthTool, RedshiftSSLOptions } from './redshift-jdbc-oauth-tool';

// Interface for storing connection session state
interface ConnectionSession {
    host?: string;
    database?: string;
    tenantId?: string;
    clientId?: string;
    region?: string;
    clusterId?: string;
    isConnected?: boolean;
    lastConnectionTime?: Date;
}

// Chat participant for Redshift database interactions
export class RedshiftChatParticipant {
    private redshiftTool: RedshiftJDBCOAuthTool;
    private connectionSession: ConnectionSession = {};
    
    constructor() {
        this.redshiftTool = new RedshiftJDBCOAuthTool();
    }

    /**
     * Save connection parameters to session state
     */
    private saveConnectionSession(params: any): void {
        if (params.host) {
            this.connectionSession.host = params.host;
        }
        if (params.database) {
            this.connectionSession.database = params.database;
        }
        if (params.tenantId) {
            this.connectionSession.tenantId = params.tenantId;
        }
        if (params.clientId) {
            this.connectionSession.clientId = params.clientId;
        }
        if (params.region) {
            this.connectionSession.region = params.region;
        }
        
        this.connectionSession.lastConnectionTime = new Date();
        console.log('💾 Saved connection session:', this.connectionSession);
    }

    /**
     * Get current connection parameters, merging session state with provided params
     */
    private getConnectionParams(params: any): any {
        return {
            host: params.host || this.connectionSession.host,
            database: params.database || this.connectionSession.database,
            tenantId: params.tenantId || this.connectionSession.tenantId,
            clientId: params.clientId || this.connectionSession.clientId,
            region: params.region || this.connectionSession.region,
        };
    }

    /**
     * Check if we have complete connection parameters
     */
    private hasCompleteConnection(params?: any): boolean {
        const connParams = params ? this.getConnectionParams(params) : this.connectionSession;
        return !!(connParams.host && connParams.database && connParams.tenantId && 
                 connParams.clientId && connParams.region);
    }

    /**
     * Get friendly connection status message
     */
    private getConnectionStatus(): string {
        if (this.hasCompleteConnection()) {
            const session = this.connectionSession;
            return `✅ **Connection Remembered**
- **Host**: ${session.host}
- **Database**: ${session.database}  
- **Region**: ${session.region}
- **Last Connected**: ${session.lastConnectionTime?.toLocaleString() || 'Never'}

You can now run queries without specifying connection parameters!`;
        }
        return `❌ **No Connection Saved**

Please provide connection parameters with your first command.`;
    }

    /**
     * Clear saved connection session
     */
    private async clearConnectionSession(stream: vscode.ChatResponseStream): Promise<void> {
        const hadConnection = this.hasCompleteConnection();
        this.connectionSession = {};
        
        if (hadConnection) {
            stream.markdown(`🗑️ **Connection Session Cleared**

All saved connection parameters have been removed. You'll need to provide connection details with your next command.

Use \`@redshift test\` to establish a new connection.`);
        } else {
            stream.markdown(`ℹ️ **No Connection Session Found**

There were no saved connection parameters to clear.

Use \`@redshift test\` to establish a connection.`);
        }
    }

    /**
     * Handle chat requests for the Redshift participant
     */
    async handleChatRequest(
        request: vscode.ChatRequest,
        context: vscode.ChatContext,
        stream: vscode.ChatResponseStream,
        token: vscode.CancellationToken
    ): Promise<void> {
        try {
            // Show thinking indicator
            stream.progress('🔍 Analyzing your Redshift request...');

            // Parse the user's request
            const command = this.parseCommand(request.prompt);
            
            switch (command.action) {
                case 'help':
                    await this.showHelp(stream);
                    break;
                
                case 'setup':
                    await this.setupJDBC(stream);
                    break;
                
                case 'clear':
                    await this.clearConnectionSession(stream);
                    break;
                
                case 'connect':
                case 'test':
                    await this.testConnection(command, stream);
                    break;
                
                case 'query':
                    await this.executeQuery(command, stream);
                    break;
                
                case 'describe':
                case 'schema':
                    await this.describeSchema(command, stream);
                    break;
                
                default:
                    await this.handleGeneralRequest(request.prompt, stream, token);
                    break;
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            stream.markdown(`❌ **Error:** ${errorMessage}`);
        }
    }

    /**
     * Parse user command from chat input
     */
    private parseCommand(prompt: string): any {
        const lowerPrompt = prompt.toLowerCase();
        
        if (lowerPrompt.includes('help') || lowerPrompt.includes('?')) {
            return { action: 'help' };
        }
        
        if (lowerPrompt.includes('setup') || lowerPrompt.includes('install')) {
            return { action: 'setup' };
        }
        
        if (lowerPrompt.includes('clear') || lowerPrompt.includes('reset') || lowerPrompt.includes('forget')) {
            return { action: 'clear' };
        }
        
        if (lowerPrompt.includes('connect') || lowerPrompt.includes('test')) {
            return { 
                action: 'test',
                host: this.extractParameter(prompt, 'host'),
                database: this.extractParameter(prompt, 'database'),
                tenantId: this.extractParameter(prompt, 'tenant'),
                clientId: this.extractParameter(prompt, 'client'),
                region: this.extractParameter(prompt, 'region'),
            };
        }
        
        if (lowerPrompt.includes('query') || lowerPrompt.includes('select') || lowerPrompt.includes('sql')) {
            return {
                action: 'query',
                sql: this.extractSQL(prompt),
                host: this.extractParameter(prompt, 'host'),
                database: this.extractParameter(prompt, 'database'),
                tenantId: this.extractParameter(prompt, 'tenant'),
                clientId: this.extractParameter(prompt, 'client'),
                region: this.extractParameter(prompt, 'region'),
            };
        }
        
        if (lowerPrompt.includes('describe') || lowerPrompt.includes('schema') || lowerPrompt.includes('table')) {
            return {
                action: 'describe',
                schema: this.extractParameter(prompt, 'schema'),
                table: this.extractParameter(prompt, 'table'),
                host: this.extractParameter(prompt, 'host'),
                database: this.extractParameter(prompt, 'database'),
                tenantId: this.extractParameter(prompt, 'tenant'),
                clientId: this.extractParameter(prompt, 'client'),
                region: this.extractParameter(prompt, 'region'),
            };
        }
        
        return { action: 'general', prompt };
    }

    /**
     * Extract parameter value from prompt
     */
    private extractParameter(prompt: string, param: string): string | undefined {
        const patterns = [
            new RegExp(`${param}[\\s:=]+([\\w.-]+)`, 'i'),
            new RegExp(`--${param}[\\s=]+([\\w.-]+)`, 'i'),
            new RegExp(`-${param[0]}[\\s=]+([\\w.-]+)`, 'i'),
        ];
        
        for (const pattern of patterns) {
            const match = prompt.match(pattern);
            if (match) {
                return match[1];
            }
        }
        
        return undefined;
    }

    /**
     * Extract SQL from prompt with enhanced pattern matching
     */
    private extractSQL(prompt: string): string | undefined {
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
        
        return undefined;
    }

    /**
     * Basic SQL validation to avoid false positives
     */
    private isValidSQL(text: string): boolean {
        const sqlKeywords = /\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH|FROM|WHERE|JOIN|GROUP|ORDER|HAVING)\b/i;
        const hasKeyword = sqlKeywords.test(text);
        const hasStructure = text.length > 5 && !text.startsWith('@redshift');
        return hasKeyword && hasStructure;
    }

    /**
     * Show help information
     */
    private async showHelp(stream: vscode.ChatResponseStream): Promise<void> {
        stream.markdown(`# 🚀 Redshift Chat Assistant

I can help you connect to and query Amazon Redshift databases with OAuth SSO authentication.

## 📊 Connection Status

${this.getConnectionStatus()}

## 🔧 Available Commands

### Setup & Connection
- \`@redshift setup\` - Install and configure JDBC components
- \`@redshift test host=your-host database=dev tenant=xxx client=xxx region=us-east-1\` - Test connection
- \`@redshift clear\` - Clear saved connection parameters

### Database Operations  
- \`@redshift query\` - Execute SQL queries
- \`@redshift describe schema=public\` - Show table structure
- \`@redshift describe table=users\` - Show specific table columns

### Examples

**Test Connection:**
\`\`\`
@redshift test host=redshift-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1
\`\`\`

**Execute Query (with saved connection):**
\`\`\`
@redshift query

SELECT * FROM users LIMIT 10;
\`\`\`

**Execute Query (with explicit connection):**
\`\`\`
@redshift query host=redshift-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1

SELECT * FROM users LIMIT 10;
\`\`\`

**Describe Schema:**
\`\`\`
@redshift describe schema=public
\`\`\`

## 🔐 OAuth Configuration
This tool uses Azure AD OAuth for secure authentication, providing DBeaver-compatible SSO.

Need help with setup? Just ask!`);
    }

    /**
     * Setup JDBC environment
     */
    private async setupJDBC(stream: vscode.ChatResponseStream): Promise<void> {
        stream.progress('🔧 Setting up JDBC environment...');
        
        try {
            await this.redshiftTool.setupJDBC();
            
            stream.markdown(`✅ **JDBC Setup Completed Successfully!**

🔧 **What was installed:**
- Amazon Redshift JDBC driver (v2.1.0.25)
- Java compilation environment  
- OAuth/SSO authentication components
- DBeaver compatibility layer

🚀 **Ready for Redshift connectivity!**

**Next steps:**
1. Test your connection: \`@redshift test host=your-host ...\`
2. Execute queries: \`@redshift query ...\`
3. Explore schema: \`@redshift describe ...\`

Need help with connection parameters? Just ask!`);
            
        } catch (error) {
            stream.markdown(`❌ **Setup Failed**

Error: ${error instanceof Error ? error.message : String(error)}

Please check your Java installation and try again.`);
        }
    }

    /**
     * Test database connection
     */
    private async testConnection(command: any, stream: vscode.ChatResponseStream): Promise<void> {
        // Merge provided parameters with saved session
        const connectionParams = this.getConnectionParams(command);
        
        if (!connectionParams.host || !connectionParams.database || !connectionParams.tenantId || 
            !connectionParams.clientId || !connectionParams.region) {
            stream.markdown(`❌ **Missing Connection Parameters**

Please provide all required parameters:
\`\`\`
@redshift test host=your-host database=your-db tenant=your-tenant client=your-client region=your-region
\`\`\`

**Required:**
- \`host\` - Redshift cluster endpoint
- \`database\` - Database name
- \`tenant\` - Azure AD tenant ID
- \`client\` - Azure AD client ID  
- \`region\` - AWS region

${this.hasCompleteConnection() ? '**Note:** You have a saved connection, but some parameters are missing for this test.' : ''}`);
            return;
        }

        stream.progress('🔗 Testing Redshift connection...');

        try {
            const options = {
                host: connectionParams.host,
                port: 5439,
                database: connectionParams.database,
                tenantId: connectionParams.tenantId,
                clientId: connectionParams.clientId,
                scope: `openid api://${connectionParams.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                region: connectionParams.region,
                clusterId: '',
            };

            const isConnected = await this.redshiftTool.testConnection(options);

            if (isConnected) {
                // Save the successful connection parameters
                this.saveConnectionSession(connectionParams);
                this.connectionSession.isConnected = true;
                
                stream.markdown(`✅ **Connection Successful!**

🔗 **Connected to:**
- **Host:** ${connectionParams.host}:5439
- **Database:** ${connectionParams.database}
- **Region:** ${connectionParams.region}
- **Auth:** Azure AD OAuth

🚀 **Ready to execute queries!**

💾 **Connection parameters saved** - You can now run queries without specifying connection details!

Try: \`@redshift query SELECT current_user, current_database();\``);
            } else {
                stream.markdown(`❌ **Connection Failed**

Please verify:
- Network connectivity to ${connectionParams.host}
- Azure AD credentials (tenant: ${connectionParams.tenantId})
- Database permissions
- Firewall/security group settings`);
            }
        } catch (error) {
            stream.markdown(`❌ **Connection Error**

${error instanceof Error ? error.message : String(error)}

Please check your parameters and try again.`);
        }
    }

    /**
     * Execute SQL query
     */
    private async executeQuery(command: any, stream: vscode.ChatResponseStream): Promise<void> {
        if (!command.sql) {
            const helpMessage = this.hasCompleteConnection() ? 
`**With saved connection:**
\`\`\`
@redshift query

SELECT * FROM your_table LIMIT 10;
\`\`\`` :
`**Provide connection parameters:**
\`\`\`
@redshift query host=... database=... tenant=... client=... region=...

SELECT * FROM your_table LIMIT 10;
\`\`\``;

            stream.markdown(`❌ **No SQL Query Provided**

Please include your SQL query:

${helpMessage}`);
            return;
        }

        // Merge provided parameters with saved session
        const connectionParams = this.getConnectionParams(command);
        
        if (!this.hasCompleteConnection(command)) {
            const missingParams = [];
            if (!connectionParams.host) {
                missingParams.push('host');
            }
            if (!connectionParams.database) {
                missingParams.push('database');
            }
            if (!connectionParams.tenantId) {
                missingParams.push('tenant');
            }
            if (!connectionParams.clientId) {
                missingParams.push('client');
            }
            if (!connectionParams.region) {
                missingParams.push('region');
            }
            
            const missingMessage = this.hasCompleteConnection() ? 
`Some required parameters are missing. Please provide them or use \`@redshift clear\` to reset and test a new connection.` :
`Please provide connection details or test a connection first with \`@redshift test\`.`;
            
            stream.markdown(`❌ **Missing Connection Parameters**

Missing: ${missingParams.join(', ')}

${missingMessage}

**Required parameters:**
\`\`\`
@redshift query host=your-host database=your-db tenant=your-tenant client=your-client region=your-region

${command.sql}
\`\`\``);
            return;
        }

        stream.progress('⚡ Executing SQL query...');

        try {
            const options: RedshiftSSLOptions = {
                ...connectionParams,
                port: 5439,
                scope: `openid api://${connectionParams.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                clusterId: '',
                sql: command.sql,
            };

            const result = await this.redshiftTool.executeQuery(options);

            // Update connection session to indicate successful use
            this.connectionSession.isConnected = true;
            this.connectionSession.lastConnectionTime = new Date();

            stream.markdown(`✅ **Query Executed Successfully**

**Query:** \`${command.sql}\`
**Rows:** ${result.rowCount}
**Connection:** ${connectionParams.host}/${connectionParams.database}

**Results:**`);

            if (result.rowCount > 0) {
                // Create table header
                const headers = result.columns.map(col => col.name).join(' | ');
                const separator = result.columns.map(() => '---').join(' | ');
                
                stream.markdown(`\n| ${headers} |\n| ${separator} |`);
                
                // Show first 10 rows
                const displayRows = result.rows.slice(0, 10);
                for (const row of displayRows) {
                    stream.markdown(`| ${row.join(' | ')} |`);
                }
                
                if (result.rows.length > 10) {
                    stream.markdown(`\n*Showing first 10 of ${result.rows.length} rows*`);
                }
            } else {
                stream.markdown('*No rows returned*');
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            
            // Enhanced error analysis and user guidance
            const guidance = this.analyzeErrorAndProvideGuidance(errorMessage);
            
            stream.markdown(`❌ **Query Failed**

**Error:** ${errorMessage}

**💡 Suggested Solutions:**
${guidance}

**🔧 Quick Fixes:**
- Check your SQL syntax with a simple query: \`SELECT current_user, current_database();\`
- Verify table/column names exist: \`@redshift describe schema=public\`
- Test connection: \`@redshift test\`
- Get help: \`@redshift help\`

**📚 Common Issues:**
- **Missing semicolon** - Try adding \`;\" at the end
- **Case sensitivity** - Use lowercase for table/column names  
- **Permissions** - Ensure you have SELECT access to the table
- **Schema** - Try specifying schema: \`schema.table_name\``);
        }
    }

    /**
     * Analyze error messages and provide contextual guidance
     */
    private analyzeErrorAndProvideGuidance(errorMessage: string): string {
        const lowercaseError = errorMessage.toLowerCase();
        
        if (lowercaseError.includes('relation') && lowercaseError.includes('does not exist')) {
            return `• **Table/view not found** - Check if the table exists: \`@redshift describe\`
• Try with schema prefix: \`schema_name.table_name\`
• Verify you're connected to the correct database`;
        }
        
        if (lowercaseError.includes('column') && lowercaseError.includes('does not exist')) {
            return `• **Column not found** - List columns: \`@redshift describe table=your_table\`
• Check column name spelling and case
• Verify the column exists in this table`;
        }
        
        if (lowercaseError.includes('permission') || lowercaseError.includes('access')) {
            return `• **Permission denied** - Contact your database administrator
• Verify your user has SELECT permissions
• Check if you're in the correct database/schema`;
        }
        
        if (lowercaseError.includes('syntax') || lowercaseError.includes('parse')) {
            return `• **SQL syntax error** - Check SQL keywords and punctuation
• Try a simpler query first: \`SELECT 1;\`
• Validate parentheses and quotes are balanced`;
        }
        
        if (lowercaseError.includes('timeout') || lowercaseError.includes('connection')) {
            return `• **Connection issue** - Test connection: \`@redshift test\`
• Check network connectivity to Redshift cluster
• Verify cluster is running and accessible`;
        }
        
        if (lowercaseError.includes('authentication') || lowercaseError.includes('oauth')) {
            return `• **Authentication failed** - Refresh OAuth token
• Check Azure AD tenant and client IDs
• Verify OAuth app permissions in Azure portal`;
        }
        
        return `• Review the error message above for specific details
• Try breaking down complex queries into simpler parts
• Check Redshift documentation for SQL syntax`;
    }

    /**
     * Describe database schema
     */
    private async describeSchema(command: any, stream: vscode.ChatResponseStream): Promise<void> {
        // Merge provided parameters with saved session
        const connectionParams = this.getConnectionParams(command);
        
        if (!this.hasCompleteConnection(command)) {
            stream.markdown(`❌ **Missing Connection Parameters**

${this.hasCompleteConnection() ? 
`Some connection parameters are missing. Please provide them or use \`@redshift clear\` to reset and test a new connection.` :
`Please provide connection details or test a connection first with \`@redshift test\`.`}

**Required:**
\`\`\`
@redshift describe schema=public host=your-host database=your-db tenant=your-tenant client=your-client region=your-region
\`\`\``);
            return;
        }

        stream.progress('📋 Retrieving schema information...');

        try {
            const schemaFilter = command.schema ? `AND table_schema = '${command.schema}'` : "AND table_schema = 'public'";
            const tableFilter = command.table ? `AND table_name = '${command.table}'` : '';

            const sql = `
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
            `;

            const options: RedshiftSSLOptions = {
                ...connectionParams,
                port: 5439,
                scope: `openid api://${connectionParams.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                clusterId: '',
                sql: sql,
            };

            const result = await this.redshiftTool.executeQuery(options);

            // Update connection session to indicate successful use
            this.connectionSession.isConnected = true;
            this.connectionSession.lastConnectionTime = new Date();

            stream.markdown(`📋 **Schema Information**

**Database:** ${connectionParams.database}
**Schema:** ${command.schema || 'public'}
${command.table ? `**Table:** ${command.table}` : ''}
**Connection:** ${connectionParams.host}

**Found ${result.rowCount} columns:**

| Table | Column | Type | Nullable | Default |
| --- | --- | --- | --- | --- |`);

            for (const row of result.rows) {
                stream.markdown(`| ${row.join(' | ')} |`);
            }

        } catch (error) {
            stream.markdown(`❌ **Schema Query Failed**

${error instanceof Error ? error.message : String(error)}

**Troubleshooting:**
- Verify schema name exists
- Check database permissions
- Test connection with \`@redshift test\``);
        }
    }

    /**
     * Handle general requests using Language Model
     */
    private async handleGeneralRequest(
        prompt: string, 
        stream: vscode.ChatResponseStream, 
        token: vscode.CancellationToken
    ): Promise<void> {
        try {
            const [model] = await vscode.lm.selectChatModels({ vendor: 'copilot', family: 'gpt-4o' });
            
            const messages = [
                vscode.LanguageModelChatMessage.User(`You are a helpful assistant for Amazon Redshift database operations. 
You have access to a Redshift connection tool with OAuth SSO authentication.

Available commands:
- @redshift setup - Install JDBC components
- @redshift test - Test database connection
- @redshift query - Execute SQL queries  
- @redshift describe - Show schema/table structure

Help the user with Redshift-related questions and guide them to use the appropriate commands.

User question: ${prompt}`)
            ];

            const request = await model.sendRequest(messages, {}, token);
            
            for await (const fragment of request.text) {
                stream.markdown(fragment);
            }
        } catch (error) {
            stream.markdown(`I can help you with Amazon Redshift database operations. 

**Available commands:**
- \`@redshift setup\` - Install JDBC components
- \`@redshift test\` - Test connection
- \`@redshift query\` - Execute SQL
- \`@redshift describe\` - Show schema

What would you like to do with Redshift?`);
        }
    }
}

/**
 * Register the Redshift chat participant
 */
export function registerRedshiftChatParticipant(context: vscode.ExtensionContext): void {
    const participant = new RedshiftChatParticipant();
      // Create the chat participant
    const chatParticipant = vscode.chat.createChatParticipant('redshift', participant.handleChatRequest.bind(participant));
    
    // Set icon and description
    chatParticipant.iconPath = vscode.Uri.file(context.asAbsolutePath('icon.svg'));
    chatParticipant.followupProvider = {
        provideFollowups(result: vscode.ChatResult, context: vscode.ChatContext, token: vscode.CancellationToken) {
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
    };

    context.subscriptions.push(chatParticipant);
    
    console.log('✅ Redshift chat participant registered as @redshift');
    vscode.window.showInformationMessage('🚀 @redshift is now available in Copilot Chat!');
}
