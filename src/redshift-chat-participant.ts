/**
 * GitHub Copilot Chat Participant for Amazon Redshift
 * 
 * This file implements a Copilot Chat participant that appears when you type @redshift
 * in VS Code Chat. It provides interactive access to Redshift databases with OAuth SSO.
 */

import * as vscode from 'vscode';
import { RedshiftJDBCOAuthTool, RedshiftSSLOptions } from './redshift-jdbc-oauth-tool';

// Chat participant for Redshift database interactions
export class RedshiftChatParticipant {
    private redshiftTool: RedshiftJDBCOAuthTool;

    constructor() {
        this.redshiftTool = new RedshiftJDBCOAuthTool();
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
            if (match) return match[1];
        }
        
        return undefined;
    }

    /**
     * Extract SQL from prompt
     */
    private extractSQL(prompt: string): string | undefined {
        const sqlMatch = prompt.match(/```sql\s*([\s\S]*?)\s*```/i) ||
                        prompt.match(/```\s*(SELECT[\s\S]*?)\s*```/i) ||
                        prompt.match(/(SELECT[\s\S]+?)(?=\s*$|\s*--|\s*;)/i);
        
        return sqlMatch ? sqlMatch[1].trim() : undefined;
    }

    /**
     * Show help information
     */
    private async showHelp(stream: vscode.ChatResponseStream): Promise<void> {
        stream.markdown(`# 🚀 Redshift Chat Assistant

I can help you connect to and query Amazon Redshift databases with OAuth SSO authentication.

## 🔧 Available Commands

### Setup & Connection
- \`@redshift setup\` - Install and configure JDBC components
- \`@redshift test host=your-host database=dev tenant=xxx client=xxx region=us-east-1\` - Test connection

### Database Operations  
- \`@redshift query\` - Execute SQL queries
- \`@redshift describe schema=public\` - Show table structure
- \`@redshift describe table=users\` - Show specific table columns

### Examples

**Test Connection:**
\`\`\`
@redshift test host=redshift-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1
\`\`\`

**Execute Query:**
\`\`\`
@redshift query host=redshift-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1

SELECT * FROM users LIMIT 10;
\`\`\`

**Describe Schema:**
\`\`\`
@redshift describe schema=public host=redshift-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1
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
        if (!command.host || !command.database || !command.tenantId || !command.clientId || !command.region) {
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
- \`region\` - AWS region`);
            return;
        }

        stream.progress('🔗 Testing Redshift connection...');

        try {
            const options = {
                host: command.host,
                port: 5439,
                database: command.database,
                tenantId: command.tenantId,
                clientId: command.clientId,
                scope: `openid api://${command.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                region: command.region,
                clusterId: '',
            };

            const isConnected = await this.redshiftTool.testConnection(options);

            if (isConnected) {
                stream.markdown(`✅ **Connection Successful!**

🔗 **Connected to:**
- **Host:** ${command.host}:5439
- **Database:** ${command.database}
- **Region:** ${command.region}
- **Auth:** Azure AD OAuth

🚀 **Ready to execute queries!**

Try: \`@redshift query SELECT current_user, current_database();\``);
            } else {
                stream.markdown(`❌ **Connection Failed**

Please verify:
- Network connectivity to ${command.host}
- Azure AD credentials (tenant: ${command.tenantId})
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
            stream.markdown(`❌ **No SQL Query Provided**

Please include your SQL query:
\`\`\`
@redshift query host=... database=... tenant=... client=... region=...

SELECT * FROM your_table LIMIT 10;
\`\`\``);
            return;
        }

        if (!command.host || !command.database || !command.tenantId || !command.clientId || !command.region) {
            stream.markdown(`❌ **Missing Connection Parameters**

Please provide connection details along with your query.`);
            return;
        }

        stream.progress('⚡ Executing SQL query...');

        try {
            const options: RedshiftSSLOptions = {
                host: command.host,
                port: 5439,
                database: command.database,
                tenantId: command.tenantId,
                clientId: command.clientId,
                scope: `openid api://${command.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                region: command.region,
                clusterId: '',
                sql: command.sql,
            };

            const result = await this.redshiftTool.executeQuery(options);

            stream.markdown(`✅ **Query Executed Successfully**

**Query:** \`${command.sql}\`
**Rows:** ${result.rowCount}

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
            stream.markdown(`❌ **Query Failed**

${error instanceof Error ? error.message : String(error)}`);
        }
    }

    /**
     * Describe database schema
     */
    private async describeSchema(command: any, stream: vscode.ChatResponseStream): Promise<void> {
        if (!command.host || !command.database || !command.tenantId || !command.clientId || !command.region) {
            stream.markdown(`❌ **Missing Connection Parameters**

Please provide connection details for schema inspection.`);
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
                host: command.host,
                port: 5439,
                database: command.database,
                tenantId: command.tenantId,
                clientId: command.clientId,
                scope: `openid api://${command.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                region: command.region,
                clusterId: '',
                sql: sql,
            };

            const result = await this.redshiftTool.executeQuery(options);

            stream.markdown(`📋 **Schema Information**

**Database:** ${command.database}
**Schema:** ${command.schema || 'public'}
${command.table ? `**Table:** ${command.table}` : ''}

**Found ${result.rowCount} columns:**

| Table | Column | Type | Nullable | Default |
| --- | --- | --- | --- | --- |`);

            for (const row of result.rows) {
                stream.markdown(`| ${row.join(' | ')} |`);
            }

        } catch (error) {
            stream.markdown(`❌ **Schema Query Failed**

${error instanceof Error ? error.message : String(error)}`);
        }
    }    /**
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
    chatParticipant.iconPath = vscode.Uri.file(context.asAbsolutePath('icon.png')); // Add icon if you have one
    chatParticipant.followupProvider = {
        provideFollowups(result: vscode.ChatResult, context: vscode.ChatContext, token: vscode.CancellationToken) {
            return [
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
        }
    };

    context.subscriptions.push(chatParticipant);
    
    console.log('✅ Redshift chat participant registered as @redshift');
    vscode.window.showInformationMessage('🚀 @redshift is now available in Copilot Chat!');
}
