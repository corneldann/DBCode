/**
 * Command Handlers for Redshift Chat Participant
 * Contains specific handlers for each chat command type
 */

import * as vscode from 'vscode';
import { RedshiftJDBCOAuthTool, RedshiftSSLOptions } from '../redshift-jdbc-oauth-tool';
import { SessionManager } from './session-manager';
import { ErrorAnalyzer } from './error-analyzer';
import { ChatCommand } from './interfaces';

export class CommandHandlers {
    private redshiftTool: RedshiftJDBCOAuthTool;
    private sessionManager: SessionManager;
    private errorAnalyzer: ErrorAnalyzer;

    constructor(redshiftTool: RedshiftJDBCOAuthTool, sessionManager: SessionManager) {
        this.redshiftTool = redshiftTool;
        this.sessionManager = sessionManager;
        this.errorAnalyzer = new ErrorAnalyzer();
    }

    /**
     * Show help information
     */
    async showHelp(stream: vscode.ChatResponseStream): Promise<void> {
        stream.markdown(`# 🚀 Redshift Chat Assistant

I can help you connect to and query Amazon Redshift databases with OAuth SSO authentication.

## 📊 Connection Status

${this.sessionManager.getConnectionStatus()}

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

**Test Connection (Standard Format):**
\`\`\`
@redshift test host=redshift-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1
\`\`\`

**Test Connection (Natural Language):**
\`\`\`
@redshift connect to my Redshift database
My host is redshift-cluster.amazonaws.com
Database name: dev
Tenant ID: your-tenant-id
Client ID: your-client-id
Region: us-east-1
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
    async setupJDBC(stream: vscode.ChatResponseStream): Promise<void> {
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
    async testConnection(command: ChatCommand, stream: vscode.ChatResponseStream): Promise<void> {
        // Merge provided parameters with saved session
        const connectionParams = this.sessionManager.getConnectionParams(command);
        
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

${this.sessionManager.hasCompleteConnection() ? '**Note:** You have a saved connection, but some parameters are missing for this test.' : ''}`);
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
                this.sessionManager.saveConnectionSession(connectionParams);
                this.sessionManager.markConnectionSuccessful();
                
                // Check if parameters were extracted from natural language
                const nlpNotice = command.nlpExtracted ? 
                `✨ **Connection parameters were extracted from your description!**

I detected these connection parameters from your natural language request:
\`\`\`
@redshift test host=${connectionParams.host} database=${connectionParams.database} tenant=${connectionParams.tenantId} client=${connectionParams.clientId} region=${connectionParams.region}
\`\`\`

` : '';
                
                stream.markdown(`✅ **Connection Successful!**

${nlpNotice}🔗 **Connected to:**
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
    async executeQuery(command: ChatCommand, stream: vscode.ChatResponseStream): Promise<void> {
        if (!command.sql) {
            const helpMessage = this.sessionManager.hasCompleteConnection() ? 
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
        const connectionParams = this.sessionManager.getConnectionParams(command);
        
        if (!this.sessionManager.hasCompleteConnection(command)) {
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
            
            const missingMessage = this.sessionManager.hasCompleteConnection() ? 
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
            this.sessionManager.markConnectionSuccessful();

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
            const errorResponse = this.errorAnalyzer.formatErrorResponse(error, 'Query');
            stream.markdown(errorResponse);
        }
    }

    /**
     * Describe database schema
     */
    async describeSchema(command: ChatCommand, stream: vscode.ChatResponseStream): Promise<void> {
        // Merge provided parameters with saved session
        const connectionParams = this.sessionManager.getConnectionParams(command);
        
        if (!this.sessionManager.hasCompleteConnection(command)) {
            stream.markdown(`❌ **Missing Connection Parameters**

${this.sessionManager.hasCompleteConnection() ? 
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
            // Build schema query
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
            this.sessionManager.markConnectionSuccessful();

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
}
