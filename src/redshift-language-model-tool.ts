/**
 * Redshift Language Model Tool for VS Code Copilot Chat
 * 
 * This tool makes the @redshift functionality available in the "Select Tools" 
 * button in Copilot Chat, allowing language models to invoke Redshift operations.
 */

import * as vscode from 'vscode';
import { RedshiftJDBCOAuthTool, RedshiftSSLOptions } from './redshift-jdbc-oauth-tool';

/**
 * Input schema for the Redshift Language Model Tool
 */
interface RedshiftToolInput {
    action: 'query' | 'test' | 'describe' | 'setup';
    sql?: string;
    host?: string;
    database?: string;
    tenantId?: string;
    clientId?: string;
    region?: string;
    schema?: string;
    table?: string;
}

/**
 * Redshift Language Model Tool that can be invoked by Copilot Chat
 */
export class RedshiftLanguageModelTool implements vscode.LanguageModelTool<RedshiftToolInput> {
    
    private redshiftTool: RedshiftJDBCOAuthTool;
    private connectionSession: any = {}; // Shared session state
      /**
     * Description of the tool for language models
     */
    readonly description = 'Amazon Redshift database tool for connecting, querying, and exploring Redshift clusters with OAuth authentication support';
    
    /**
     * Tags that describe the tool's capabilities for filtering
     */
    readonly tags = ['database', 'sql', 'redshift', 'aws', 'query', 'oauth'] as const;
    
    /**
     * JSON schema for tool input validation
     */
    readonly inputSchema = {
        type: 'object',
        properties: {
            action: {
                type: 'string',
                enum: ['setup', 'test', 'query', 'describe'],
                description: 'Action to perform: setup JDBC, test connection, execute query, or describe schema'
            },
            sql: {
                type: 'string',
                description: 'SQL query to execute (required for query action)'
            },
            host: {
                type: 'string',
                description: 'Redshift cluster hostname'
            },
            database: {
                type: 'string',
                description: 'Database name'
            },
            tenantId: {
                type: 'string',
                description: 'Azure Active Directory tenant ID'
            },
            clientId: {
                type: 'string',
                description: 'Azure Active Directory application client ID'
            },
            region: {
                type: 'string',
                description: 'AWS region where the Redshift cluster is located'
            },
            schema: {
                type: 'string',
                description: 'Schema name (for describe action, defaults to public)'
            },
            table: {
                type: 'string',
                description: 'Table name (for describe action, optional)'
            }
        },
        required: ['action']
    };
    
    constructor() {
        this.redshiftTool = new RedshiftJDBCOAuthTool();
    }    /**
     * Invoke the Redshift tool with the provided input
     */
    async invoke(options: vscode.LanguageModelToolInvocationOptions<RedshiftToolInput>, token: vscode.CancellationToken): Promise<vscode.LanguageModelToolResult> {
        const input = options.input;
        
        try {
            switch (input.action) {
                case 'setup':
                    return await this.handleSetup();
                
                case 'test':
                    return await this.handleTest(input);
                
                case 'query':
                    return await this.handleQuery(input);
                
                case 'describe':
                    return await this.handleDescribe(input);
                
                default:
                    return new vscode.LanguageModelToolResult([
                        new vscode.LanguageModelTextPart(`❌ Unknown action: ${input.action}. Available actions: setup, test, query, describe`)
                    ]);
            }
        } catch (error) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Error: ${error instanceof Error ? error.message : String(error)}`)
            ]);
        }
    }

    /**
     * Handle JDBC setup
     */
    private async handleSetup(): Promise<vscode.LanguageModelToolResult> {
        try {
            await this.redshiftTool.setupJDBC();
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`✅ Redshift JDBC setup completed successfully! Ready for database connections.`)
            ]);
        } catch (error) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Setup failed: ${error instanceof Error ? error.message : String(error)}`)
            ]);
        }
    }

    /**
     * Handle connection testing
     */
    private async handleTest(input: RedshiftToolInput): Promise<vscode.LanguageModelToolResult> {
        const connectionParams = this.getConnectionParams(input);
        
        if (!this.hasCompleteConnection(connectionParams)) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Missing required connection parameters. Need: host, database, tenantId, clientId, region`)
            ]);
        }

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
                // Save successful connection parameters
                this.saveConnectionSession(connectionParams);
                return new vscode.LanguageModelToolResult([
                    new vscode.LanguageModelTextPart(`✅ Connection successful to ${connectionParams.host}/${connectionParams.database} (${connectionParams.region}). Connection parameters saved for future queries.`)
                ]);
            } else {
                return new vscode.LanguageModelToolResult([
                    new vscode.LanguageModelTextPart(`❌ Connection failed to ${connectionParams.host}/${connectionParams.database}. Please verify credentials and network connectivity.`)
                ]);
            }
        } catch (error) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Connection error: ${error instanceof Error ? error.message : String(error)}`)
            ]);
        }
    }

    /**
     * Handle SQL query execution
     */
    private async handleQuery(input: RedshiftToolInput): Promise<vscode.LanguageModelToolResult> {
        if (!input.sql) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ No SQL query provided. Please include a SQL query to execute.`)
            ]);
        }

        const connectionParams = this.getConnectionParams(input);
        
        if (!this.hasCompleteConnection(connectionParams)) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Missing connection parameters. Please test connection first or provide: host, database, tenantId, clientId, region`)
            ]);
        }

        try {
            const options: RedshiftSSLOptions = {
                ...connectionParams,
                port: 5439,
                scope: `openid api://${connectionParams.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                clusterId: '',
                sql: input.sql,
            };

            const result = await this.redshiftTool.executeQuery(options);
            
            // Update session
            this.connectionSession.lastConnectionTime = new Date();
            
            let resultText = `✅ Query executed successfully on ${connectionParams.host}/${connectionParams.database}\n\n`;
            resultText += `**Query:** \`${input.sql}\`\n`;
            resultText += `**Rows returned:** ${result.rowCount}\n\n`;

            if (result.rowCount > 0) {
                // Format as table
                const headers = result.columns.map(col => col.name).join(' | ');
                const separator = result.columns.map(() => '---').join(' | ');
                
                resultText += `**Results:**\n\n`;
                resultText += `| ${headers} |\n`;
                resultText += `| ${separator} |\n`;
                
                // Show first 10 rows
                const displayRows = result.rows.slice(0, 10);
                for (const row of displayRows) {
                    resultText += `| ${row.join(' | ')} |\n`;
                }
                
                if (result.rows.length > 10) {
                    resultText += `\n*Showing first 10 of ${result.rows.length} rows*`;
                }
            } else {
                resultText += `*No rows returned*`;
            }

            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(resultText)
            ]);

        } catch (error) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Query failed: ${error instanceof Error ? error.message : String(error)}`)
            ]);
        }
    }

    /**
     * Handle schema description
     */
    private async handleDescribe(input: RedshiftToolInput): Promise<vscode.LanguageModelToolResult> {
        const connectionParams = this.getConnectionParams(input);
        
        if (!this.hasCompleteConnection(connectionParams)) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Missing connection parameters. Please test connection first or provide: host, database, tenantId, clientId, region`)
            ]);
        }

        try {
            const schemaFilter = input.schema ? `AND table_schema = '${input.schema}'` : "AND table_schema = 'public'";
            const tableFilter = input.table ? `AND table_name = '${input.table}'` : '';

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
            
            // Update session
            this.connectionSession.lastConnectionTime = new Date();

            let resultText = `📋 **Schema Information for ${connectionParams.database}**\n\n`;
            resultText += `**Schema:** ${input.schema || 'public'}\n`;
            if (input.table) {
                resultText += `**Table:** ${input.table}\n`;
            }
            resultText += `**Found ${result.rowCount} columns:**\n\n`;

            if (result.rowCount > 0) {
                resultText += `| Table | Column | Type | Nullable | Default |\n`;
                resultText += `| --- | --- | --- | --- | --- |\n`;
                
                for (const row of result.rows) {
                    resultText += `| ${row.join(' | ')} |\n`;
                }
            } else {
                resultText += `*No columns found*`;
            }

            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(resultText)
            ]);

        } catch (error) {
            return new vscode.LanguageModelToolResult([
                new vscode.LanguageModelTextPart(`❌ Schema query failed: ${error instanceof Error ? error.message : String(error)}`)
            ]);
        }
    }

    /**
     * Session management helpers
     */    private saveConnectionSession(params: any): void {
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
    }

    private getConnectionParams(params: any): any {
        return {
            host: params.host || this.connectionSession.host,
            database: params.database || this.connectionSession.database,
            tenantId: params.tenantId || this.connectionSession.tenantId,
            clientId: params.clientId || this.connectionSession.clientId,
            region: params.region || this.connectionSession.region,
        };
    }

    private hasCompleteConnection(params: any): boolean {
        return !!(params.host && params.database && params.tenantId && 
                 params.clientId && params.region);
    }
}

/**
 * Register the Redshift Language Model Tool
 */
export function registerRedshiftLanguageModelTool(context: vscode.ExtensionContext): void {
    try {
        const tool = new RedshiftLanguageModelTool();
        
        // Use a more unique tool ID to avoid conflicts
        const toolId = 'redshift-team-database-tool';
        
        // Register the tool with VS Code
        const toolRegistration = vscode.lm.registerTool(toolId, tool);
        context.subscriptions.push(toolRegistration);
        
        console.log(`✅ Redshift Language Model Tool registered successfully with ID: ${toolId}`);
        vscode.window.showInformationMessage('🔧 Redshift Database Tool is now available in Copilot Chat!');
    } catch (error) {
        console.error('❌ Failed to register Redshift Language Model Tool:', error);
        vscode.window.showErrorMessage(`Failed to register Redshift tool: ${error}`);
    }
}
