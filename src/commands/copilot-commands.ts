/**
 * Copilot-Specific Commands for Redshift Extension
 * Handles Copilot integration features, chat participant management, and AI-powered functionality
 */

import * as vscode from 'vscode';
import { BaseCommand, CommandContext, CommandMetadata, CommandResult } from './command-registry';
import { SessionManager } from '../chat/session-manager';
import { NlpUtils } from '../utils/nlp-utils';
import { SqlUtils } from '../utils/sql-utils';

/**
 * Command to show Copilot Chat help
 */
export class ShowCopilotHelpCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.showCopilotHelp',
        title: 'Show Copilot Chat Help',
        description: 'Display help for using the @redshift chat participant',
        category: 'copilot',
        icon: '$(question)',
        shortcut: 'ctrl+shift+alt+h'
    };

    async execute(): Promise<CommandResult> {
        try {
            const helpContent = this.generateCopilotHelpContent();
            
            // Create and show help document
            const doc = await vscode.workspace.openTextDocument({
                content: helpContent,
                language: 'markdown'
            });

            await vscode.window.showTextDocument(doc);

            // Also show a quick notification with basic info
            this.showInfo('Copilot Chat help opened. Use @redshift in Copilot Chat to get started!');

            return {
                success: true,
                message: 'Copilot help displayed',
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to show Copilot help', error as Error);
            return {
                success: false,
                message: `Failed to show help: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }

    private generateCopilotHelpContent(): string {
        let help = `# 🤖 Redshift Copilot Chat Help\n\n`;

        help += `## Getting Started\n\n`;
        help += `The Redshift extension integrates with GitHub Copilot Chat through the **@redshift** participant. `;
        help += `This allows you to interact with Amazon Redshift databases using natural language.\n\n`;

        help += `### Activation\n`;
        help += `1. Open Copilot Chat (\`Ctrl+Shift+I\`)\n`;
        help += `2. Type \`@redshift\` to activate the Redshift assistant\n`;
        help += `3. Use natural language or specific commands\n\n`;

        help += `## Available Commands\n\n`;

        help += `### 🔧 Connection Management\n`;
        help += `\`\`\`\n`;
        help += `@redshift test host=cluster.region.redshift.amazonaws.com database=dev\n`;
        help += `@redshift connect to my production cluster\n`;
        help += `@redshift disconnect\n`;
        help += `\`\`\`\n\n`;

        help += `### 📊 Query Execution\n`;
        help += `\`\`\`\n`;
        help += `@redshift query SELECT * FROM users LIMIT 10\n`;
        help += `@redshift run this SQL: SELECT current_user, version()\n`;
        help += `@redshift show me all tables in the public schema\n`;
        help += `\`\`\`\n\n`;

        help += `### 🗂️ Schema Exploration\n`;
        help += `\`\`\`\n`;
        help += `@redshift describe schema=public\n`;
        help += `@redshift show table structure for users\n`;
        help += `@redshift what tables are available?\n`;
        help += `\`\`\`\n\n`;

        help += `### 🔍 Natural Language Queries\n`;
        help += `\`\`\`\n`;
        help += `@redshift find all users who logged in last week\n`;
        help += `@redshift what's the total revenue by month?\n`;
        help += `@redshift show me the top 10 customers by sales\n`;
        help += `\`\`\`\n\n`;

        help += `### 🧹 Session Management\n`;
        help += `\`\`\`\n`;
        help += `@redshift clear - Clear current session\n`;
        help += `@redshift status - Show current connection status\n`;
        help += `@redshift help - Show this help\n`;
        help += `\`\`\`\n\n`;

        help += `## Advanced Features\n\n`;

        help += `### 🧠 AI-Powered SQL Generation\n`;
        help += `The assistant can generate SQL queries from natural language descriptions:\n\n`;
        help += `**Example:**\n`;
        help += `> @redshift create a query to find customers who haven't ordered in 30 days\n\n`;
        help += `**Generated SQL:**\n`;
        help += `\`\`\`sql\n`;
        help += `SELECT c.customer_id, c.name, c.email\n`;
        help += `FROM customers c\n`;
        help += `LEFT JOIN orders o ON c.customer_id = o.customer_id\n`;
        help += `  AND o.order_date >= CURRENT_DATE - INTERVAL '30 days'\n`;
        help += `WHERE o.customer_id IS NULL;\n`;
        help += `\`\`\`\n\n`;

        help += `### 🔍 Query Optimization\n`;
        help += `Ask for query optimization suggestions:\n`;
        help += `\`\`\`\n`;
        help += `@redshift optimize this query: SELECT * FROM large_table WHERE status = 'active'\n`;
        help += `@redshift how can I make this query faster?\n`;
        help += `\`\`\`\n\n`;

        help += `### 📈 Query Explanation\n`;
        help += `Get explanations for complex queries:\n`;
        help += `\`\`\`\n`;
        help += `@redshift explain this query: SELECT ... (complex SQL)\n`;
        help += `@redshift what does this SQL do?\n`;
        help += `\`\`\`\n\n`;

        help += `## Session Management\n\n`;
        help += `The assistant maintains session state between conversations:\n\n`;
        help += `- **Connection Parameters**: Remembered across commands\n`;
        help += `- **Schema Context**: Table and column information cached\n`;
        help += `- **Query History**: Previous queries available for reference\n`;
        help += `- **User Preferences**: Learned patterns and preferences\n\n`;

        help += `### Session Commands\n`;
        help += `- \`@redshift clear\` - Clear all session data\n`;
        help += `- \`@redshift status\` - Show current session information\n`;
        help += `- \`@redshift history\` - Show recent query history\n\n`;

        help += `## Authentication\n\n`;
        help += `The extension supports OAuth SSO authentication with Azure AD:\n\n`;
        help += `1. **First Connection**: Browser window opens for Azure AD login\n`;
        help += `2. **Token Storage**: Credentials stored securely in VS Code\n`;
        help += `3. **Auto-Refresh**: Tokens refreshed automatically when needed\n`;
        help += `4. **DBeaver Compatible**: Works with existing DBeaver SSO setups\n\n`;

        help += `## Best Practices\n\n`;

        help += `### 🎯 Effective Commands\n`;
        help += `- **Be Specific**: Include table names, schema names when possible\n`;
        help += `- **Use Context**: Reference previous queries or results\n`;
        help += `- **Natural Language**: Ask questions as you would to a DBA\n`;
        help += `- **Progressive Refinement**: Start broad, then narrow down\n\n`;

        help += `### 📊 Query Guidelines\n`;
        help += `- **Limit Results**: Use LIMIT for exploratory queries\n`;
        help += `- **Test First**: Run on small datasets before scaling\n`;
        help += `- **Schema Awareness**: Describe schema first for better suggestions\n`;
        help += `- **Performance Mindful**: Ask for optimization suggestions\n\n`;

        help += `## Examples by Use Case\n\n`;

        help += `### 🔍 Data Exploration\n`;
        help += `\`\`\`\n`;
        help += `@redshift what tables are in my database?\n`;
        help += `@redshift show me a sample of the sales table\n`;
        help += `@redshift what columns does the users table have?\n`;
        help += `@redshift how many rows are in each table?\n`;
        help += `\`\`\`\n\n`;

        help += `### 📈 Analytics\n`;
        help += `\`\`\`\n`;
        help += `@redshift show sales trends by month for 2023\n`;
        help += `@redshift what are the top 5 products by revenue?\n`;
        help += `@redshift calculate average order value by customer segment\n`;
        help += `@redshift find customers with repeat purchases\n`;
        help += `\`\`\`\n\n`;

        help += `### 🛠️ Database Management\n`;
        help += `\`\`\`\n`;
        help += `@redshift check table sizes and row counts\n`;
        help += `@redshift find queries that are running slowly\n`;
        help += `@redshift show database version and settings\n`;
        help += `@redshift validate data quality in the orders table\n`;
        help += `\`\`\`\n\n`;

        help += `## Troubleshooting\n\n`;

        help += `### Common Issues\n\n`;
        help += `**@redshift not recognized:**\n`;
        help += `- Ensure GitHub Copilot extension is active\n`;
        help += `- Check that Redshift extension is installed and enabled\n`;
        help += `- Restart VS Code if needed\n\n`;

        help += `**Authentication failures:**\n`;
        help += `- Clear session with \`@redshift clear\`\n`;
        help += `- Check Azure AD configuration\n`;
        help += `- Verify network connectivity\n\n`;

        help += `**Query execution errors:**\n`;
        help += `- Verify connection parameters\n`;
        help += `- Check SQL syntax\n`;
        help += `- Ensure proper table/schema permissions\n\n`;

        help += `### Getting Help\n`;
        help += `- Use \`@redshift help\` for quick reference\n`;
        help += `- Run \`Redshift: Run Diagnostics\` command for technical issues\n`;
        help += `- Check extension output panel for detailed logs\n\n`;

        help += `## Language Model Tool\n\n`;
        help += `The extension also appears as a tool in Copilot's "Select Tools" feature:\n\n`;
        help += `1. In Copilot Chat, click "Select Tools"\n`;
        help += `2. Look for "Redshift Database Tool"\n`;
        help += `3. Use natural language: "Show me the sales data from last month"\n`;
        help += `4. Copilot will automatically use the Redshift tool\n\n`;

        help += `This provides an alternative way to interact with Redshift through Copilot's AI.\n\n`;

        help += `---\n\n`;
        help += `**Happy querying! 🚀**\n\n`;
        help += `*For more information, visit the extension documentation or GitHub repository.*`;

        return help;
    }
}

/**
 * Command to clear Copilot Chat session
 */
export class ClearCopilotSessionCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.clearCopilotSession',
        title: 'Clear Copilot Session',
        description: 'Clear current Copilot Chat session and cached data',
        category: 'copilot',
        icon: '$(clear-all)'
    };

    async execute(): Promise<CommandResult> {
        try {
            this.logInfo('Clearing Copilot session...');
            this.updateStatusBar('Clearing session...');            // Clear session manager state
            const sessionManager = new SessionManager();
            // Clear session by using a stream-like interface
            const sessionCleared = Object.keys(sessionManager.getCurrentSession()).length > 0;
            if (sessionCleared) {
                await sessionManager.clearConnectionSession({
                    markdown: (text: string) => this.logInfo(`Session cleared: ${text}`)
                } as any);
            }

            // Clear any cached schema information
            await this.context.workspaceState.update('redshift.schema.cache', undefined);
            await this.context.workspaceState.update('redshift.query.history', undefined);

            this.logInfo('Copilot session cleared successfully');

            return {
                success: true,
                message: 'Copilot session cleared successfully',
                showNotification: true,
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to clear Copilot session', error as Error);
            return {
                success: false,
                message: `Failed to clear session: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        } finally {
            this.updateStatusBar('Ready');
        }
    }
}

/**
 * Command to test natural language processing
 */
export class TestNLPCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.testNLP',
        title: 'Test Natural Language Processing',
        description: 'Test and demonstrate NLP capabilities for SQL generation',
        category: 'copilot',
        icon: '$(beaker)'
    };

    async execute(): Promise<CommandResult> {
        try {
            // Prompt user for natural language input
            const input = await vscode.window.showInputBox({
                prompt: 'Enter a natural language query to test SQL generation',
                placeHolder: 'e.g., "show me all users who signed up last month"',
                value: 'show me the top 10 customers by total sales'
            });

            if (!input) {
                return {
                    success: false,
                    message: 'NLP test cancelled',
                    showNotification: true
                };
            }

            this.logInfo(`Testing NLP for input: "${input}"`);
            this.updateStatusBar('Processing natural language...');            // Use NLP utilities to process the input
            const intent = NlpUtils.analyzeIntent(input);
            const entities = intent.entities; // Entities are included in the intent
            const sqlQuery = NlpUtils.generateSqlFromIntent(intent);
            const explanation = NlpUtils.explainQueryInNaturalLanguage(sqlQuery);

            // Create detailed results
            const results = {
                input,
                intent,
                entities,
                generatedSQL: sqlQuery,
                explanation,
                confidence: intent.confidence,
                timestamp: new Date().toISOString()
            };

            // Display results in a new document
            const resultsContent = this.formatNLPResults(results);
            const doc = await vscode.workspace.openTextDocument({
                content: resultsContent,
                language: 'markdown'
            });

            await vscode.window.showTextDocument(doc);

            return {
                success: true,
                message: `NLP processing completed with ${Math.round(intent.confidence * 100)}% confidence`,
                data: results,
                showNotification: true,
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to test NLP', error as Error);
            return {
                success: false,
                message: `NLP test failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        } finally {
            this.updateStatusBar('Ready');
        }
    }

    private formatNLPResults(results: any): string {
        let content = `# Natural Language Processing Test Results\n\n`;

        content += `**Timestamp:** ${results.timestamp}\n\n`;

        content += `## Input\n`;
        content += `\`\`\`\n${results.input}\`\`\`\n\n`;

        content += `## Intent Analysis\n`;
        content += `- **Primary Intent:** ${results.intent.primary}\n`;
        content += `- **Confidence:** ${Math.round(results.intent.confidence * 100)}%\n`;
        if (results.intent.secondary) {
            content += `- **Secondary Intent:** ${results.intent.secondary}\n`;
        }
        content += '\n';

        content += `## Extracted Entities\n`;
        if (results.entities.tables && results.entities.tables.length > 0) {
            content += `- **Tables:** ${results.entities.tables.join(', ')}\n`;
        }
        if (results.entities.columns && results.entities.columns.length > 0) {
            content += `- **Columns:** ${results.entities.columns.join(', ')}\n`;
        }
        if (results.entities.conditions && results.entities.conditions.length > 0) {
            content += `- **Conditions:** ${results.entities.conditions.join(', ')}\n`;
        }
        if (results.entities.aggregations && results.entities.aggregations.length > 0) {
            content += `- **Aggregations:** ${results.entities.aggregations.join(', ')}\n`;
        }
        content += '\n';

        content += `## Generated SQL\n`;
        content += `\`\`\`sql\n${results.generatedSQL}\`\`\`\n\n`;

        content += `## Query Explanation\n`;
        content += `${results.explanation}\n\n`;

        content += `## Analysis\n`;
        if (results.intent.confidence > 0.8) {
            content += `✅ **High Confidence** - The intent was clearly understood\n`;
        } else if (results.intent.confidence > 0.6) {
            content += `⚠️ **Medium Confidence** - The intent was reasonably understood\n`;
        } else {
            content += `❌ **Low Confidence** - The intent may need clarification\n`;
        }

        content += `\n---\n`;
        content += `*This test demonstrates the NLP capabilities used by the @redshift chat participant.*`;

        return content;
    }
}

/**
 * Command to generate SQL from natural language
 */
export class GenerateSQLFromNLCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.generateSQLFromNL',
        title: 'Generate SQL from Natural Language',
        description: 'Convert natural language description to SQL query',
        category: 'copilot',
        icon: '$(sparkle)',
        shortcut: 'ctrl+shift+alt+g'
    };

    async execute(): Promise<CommandResult> {
        try {
            // Get natural language input
            const input = await vscode.window.showInputBox({
                prompt: 'Describe what you want to query in natural language',
                placeHolder: 'e.g., "find all customers who placed orders in the last 30 days"',
                ignoreFocusOut: true
            });

            if (!input) {
                return {
                    success: false,
                    message: 'SQL generation cancelled',
                    showNotification: true
                };
            }

            this.logInfo(`Generating SQL for: "${input}"`);
            this.updateStatusBar('Generating SQL...');            // Generate SQL using NLP
            const intent = NlpUtils.analyzeIntent(input);
            const sqlQuery = NlpUtils.generateSqlFromIntent(intent);
            const explanation = NlpUtils.explainQueryInNaturalLanguage(sqlQuery);            // Format and optimize the SQL
            const formattedSQL = SqlUtils.formatQuery(sqlQuery);

            // Create a new SQL document
            const doc = await vscode.workspace.openTextDocument({
                content: formattedSQL,
                language: 'sql'
            });

            await vscode.window.showTextDocument(doc);

            // Show explanation in a notification
            this.showInfo(`SQL generated successfully! ${explanation}`);

            return {
                success: true,
                message: 'SQL query generated and opened in editor',
                data: { 
                    input, 
                    sql: formattedSQL, 
                    explanation 
                },
                showNotification: false, // Already shown above
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to generate SQL from natural language', error as Error);
            return {
                success: false,
                message: `SQL generation failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        } finally {
            this.updateStatusBar('Ready');
        }
    }
}

/**
 * Command to show Copilot session status
 */
export class ShowCopilotSessionStatusCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.showCopilotSessionStatus',
        title: 'Show Copilot Session Status',
        description: 'Display current Copilot session information and statistics',
        category: 'copilot',
        icon: '$(pulse)'
    };

    async execute(): Promise<CommandResult> {
        try {
            this.logInfo('Retrieving Copilot session status...');            const sessionManager = new SessionManager();
            const sessionInfo = sessionManager.getCurrentSession();

            // Get additional statistics
            const stats = await this.collectSessionStatistics();

            const statusContent = this.formatSessionStatus(sessionInfo, stats);

            // Create and show status document
            const doc = await vscode.workspace.openTextDocument({
                content: statusContent,
                language: 'markdown'
            });

            await vscode.window.showTextDocument(doc);

            return {
                success: true,
                message: 'Copilot session status displayed',
                data: { sessionInfo, stats },
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to show session status', error as Error);
            return {
                success: false,
                message: `Failed to show session status: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }

    private async collectSessionStatistics(): Promise<any> {
        const queryHistory = await this.context.workspaceState.get('redshift.query.history', []);
        const schemaCache = await this.context.workspaceState.get('redshift.schema.cache', null);
        
        return {
            queryCount: Array.isArray(queryHistory) ? queryHistory.length : 0,
            hasSchemaCache: !!schemaCache,
            lastActivity: this.getLastActivityTime(),
            uptime: this.getSessionUptime()
        };
    }

    private getLastActivityTime(): string {
        // This would track last interaction time
        return new Date().toISOString();
    }

    private getSessionUptime(): string {
        // Calculate session uptime
        const start = this.context.globalState.get('redshift.session.startTime', Date.now());
        const uptime = Date.now() - (start as number);
        const minutes = Math.floor(uptime / 60000);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        } else {
            return `${minutes}m`;
        }
    }

    private formatSessionStatus(sessionInfo: any, stats: any): string {
        let status = `# Copilot Session Status\n\n`;

        status += `**Generated:** ${new Date().toISOString()}\n`;
        status += `**Session Uptime:** ${stats.uptime}\n\n`;

        // Connection Status
        status += `## Connection Status\n\n`;
        if (sessionInfo.isConnected) {
            status += `✅ **Connected**\n`;
            status += `- **Host:** ${sessionInfo.connectionParams?.host || 'N/A'}\n`;
            status += `- **Database:** ${sessionInfo.connectionParams?.database || 'N/A'}\n`;
            status += `- **Region:** ${sessionInfo.connectionParams?.region || 'N/A'}\n`;
            status += `- **Connection Time:** ${sessionInfo.connectedAt || 'N/A'}\n`;
        } else {
            status += `❌ **Not Connected**\n`;
        }
        status += '\n';

        // Session Data
        status += `## Session Data\n\n`;
        status += `- **Query History:** ${stats.queryCount} queries\n`;
        status += `- **Schema Cache:** ${stats.hasSchemaCache ? 'Available' : 'Empty'}\n`;
        status += `- **Last Activity:** ${stats.lastActivity}\n\n`;

        // Chat Participant Status
        status += `## Chat Participant\n\n`;
        status += `- **Participant ID:** @redshift\n`;
        status += `- **Status:** Active\n`;
        status += `- **Commands Available:** help, test, query, describe, clear, status\n\n`;

        // Language Model Tool Status
        status += `## Language Model Tool\n\n`;
        status += `- **Tool Name:** redshift-team-database-tool\n`;
        status += `- **Status:** Registered\n`;
        status += `- **Actions:** setup, test, query, describe\n\n`;

        // Recent Activity
        if (stats.queryCount > 0) {
            status += `## Recent Activity\n\n`;
            status += `Last ${Math.min(stats.queryCount, 5)} queries executed through Copilot Chat.\n`;
            status += `Use \`@redshift history\` to see query history.\n\n`;
        }

        // Quick Actions
        status += `## Quick Actions\n\n`;
        status += `- \`@redshift help\` - Show help\n`;
        status += `- \`@redshift test\` - Test connection\n`;
        status += `- \`@redshift clear\` - Clear session\n`;
        status += `- \`@redshift status\` - Refresh this status\n\n`;

        status += `---\n`;
        status += `*Use Copilot Chat with @redshift to interact with your Redshift databases.*`;

        return status;
    }
}

/**
 * Command to open Copilot Chat with Redshift context
 */
export class OpenCopilotChatCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.openCopilotChat',
        title: 'Open Copilot Chat',
        description: 'Open GitHub Copilot Chat with @redshift participant ready',
        category: 'copilot',
        icon: '$(comment-discussion)',
        shortcut: 'ctrl+shift+alt+c'
    };

    async execute(): Promise<CommandResult> {
        try {
            // Open Copilot Chat
            await vscode.commands.executeCommand('workbench.panel.chat.view.copilot.focus');

            // Small delay to ensure chat is open
            await new Promise(resolve => setTimeout(resolve, 100));

            // Try to insert @redshift to start the conversation
            await vscode.commands.executeCommand('workbench.action.chat.open', {
                query: '@redshift help'
            });

            return {
                success: true,
                message: 'Copilot Chat opened with @redshift ready',
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to open Copilot Chat', error as Error);
            
            // Fallback: just show information
            this.showInfo('Open Copilot Chat and type @redshift to get started with Redshift queries!');
            
            return {
                success: false,
                message: `Could not auto-open chat, but you can manually open it: ${error instanceof Error ? error.message : String(error)}`,
                showNotification: true
            };
        }
    }
}
