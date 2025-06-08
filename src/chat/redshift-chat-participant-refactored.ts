/**
 * Redshift Chat Participant
 * STATUS: Production Ready v2.0.0 ✅  
 * FRAMEWORK: Web Documentation Best Practices Implemented
 * LAST UPDATED: 2025-06-08
 * INTEGRATION: Dual Copilot (Chat Participant + Language Model Tool)
 * 
 * Main orchestrator that uses modular components
 */

import * as vscode from 'vscode';
import { RedshiftJDBCOAuthTool } from '../redshift-jdbc-oauth-tool';
import { SessionManager } from './session-manager';
import { CommandParser } from './command-parser';
import { CommandHandlers } from './command-handlers';
import { FollowupProvider } from './followup-provider';
import { ErrorAnalyzer } from './error-analyzer';

export class RedshiftChatParticipant {
    private redshiftTool: RedshiftJDBCOAuthTool;
    private sessionManager: SessionManager;
    private commandParser: CommandParser;
    private commandHandlers: CommandHandlers;
    private errorAnalyzer: ErrorAnalyzer;

    constructor() {
        this.redshiftTool = new RedshiftJDBCOAuthTool();
        this.sessionManager = new SessionManager();
        this.commandParser = new CommandParser();
        this.commandHandlers = new CommandHandlers(this.redshiftTool, this.sessionManager);
        this.errorAnalyzer = new ErrorAnalyzer();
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
            const command = this.commandParser.parseCommand(request.prompt);
            
            switch (command.action) {
                case 'help':
                    await this.commandHandlers.showHelp(stream);
                    break;
                
                case 'setup':
                    await this.commandHandlers.setupJDBC(stream);
                    break;
                
                case 'clear':
                    await this.sessionManager.clearConnectionSession(stream);
                    break;
                
                case 'connect':
                case 'test':
                    await this.commandHandlers.testConnection(command, stream);
                    break;
                
                case 'query':
                    await this.commandHandlers.executeQuery(command, stream);
                    break;
                
                case 'describe':
                case 'schema':
                    await this.commandHandlers.describeSchema(command, stream);
                    break;
                
                default:
                    await this.handleGeneralRequest(request.prompt, stream, token);
                    break;
            }
        } catch (error) {
            const errorResponse = this.errorAnalyzer.formatErrorResponse(error, 'Chat Request');
            stream.markdown(errorResponse);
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
            // Before using Copilot, check if this is a connection-related question
            // and if we can extract connection parameters from natural language
            const connectionParams = this.commandParser['nlpProcessor'].extractConnectionFromNaturalLanguage(prompt);
            
            // If we found connection parameters, suggest using them
            if (connectionParams && 
                Object.keys(connectionParams).length >= 3 && 
                connectionParams.host && 
                (connectionParams.database || connectionParams.tenantId || connectionParams.clientId)) {
                
                // Fill in any missing parameters with placeholders
                const host = connectionParams.host || 'your-host';
                const database = connectionParams.database || 'your-database';
                const tenantId = connectionParams.tenantId || 'your-tenant-id';
                const clientId = connectionParams.clientId || 'your-client-id';
                const region = connectionParams.region || 'us-east-1';
                
                // Construct the suggested command
                const command = `@redshift test host=${host} database=${database} tenant=${tenantId} client=${clientId} region=${region}`;
                
                stream.markdown(`📝 **I noticed you provided connection information in natural language!**

I extracted these connection parameters from your description:

🔹 **Host**: \`${host}\`
${connectionParams.database ? `🔹 **Database**: \`${database}\`` : '❓ **Database**: Missing'}
${connectionParams.tenantId ? `🔹 **Tenant ID**: \`${tenantId}\`` : '❓ **Tenant ID**: Missing'}
${connectionParams.clientId ? `🔹 **Client ID**: \`${clientId}\`` : '❓ **Client ID**: Missing'}
🔹 **Region**: \`${region}\`

${!connectionParams.database || !connectionParams.tenantId || !connectionParams.clientId ? 
'**⚠️ Note**: Some parameters are missing. Please provide all required parameters for a successful connection.' : '**✅ All required parameters have been detected!**'}

**You can connect by clicking the "🔑 Connect with Extracted Credentials" button below or by copying and running:**
\`\`\`
${command}
\`\`\`
`);
                return;
            }
            
            // Otherwise, use Copilot for general assistance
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
    chatParticipant.followupProvider = new FollowupProvider();

    context.subscriptions.push(chatParticipant);
    
    console.log('✅ Redshift chat participant registered as @redshift');
    vscode.window.showInformationMessage('🚀 @redshift is now available in Copilot Chat!');
}
