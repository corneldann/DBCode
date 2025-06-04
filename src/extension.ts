// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { Client } from 'pg';
import { RedshiftJDBCOAuthTool } from './redshift-jdbc-oauth-tool';
import { registerRedshiftChatParticipant } from './chat/redshift-chat-participant-refactored';
import { registerRedshiftLanguageModelTool } from './redshift-language-model-tool';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export async function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "vscode-redshift-driver" is now active!');

	// Register the Redshift Chat Participant (appears with @redshift in Chat)
	registerRedshiftChatParticipant(context);

	// Register the Redshift Language Model Tool (appears in "Select Tools" button)
	registerRedshiftLanguageModelTool(context);

	// Keep the hello world command for testing
	const disposable = vscode.commands.registerCommand('custom-dbcode-redshift-driver.helloWorld', () => {
		vscode.window.showInformationMessage('Hello World from Redshift Copilot Tool!');
	});
	context.subscriptions.push(disposable);

    // Add a command to test the Redshift tool
    const testRedshiftCmd = vscode.commands.registerCommand('custom-dbcode-redshift-driver.testRedshift', async () => {
        try {
            const tool = new RedshiftJDBCOAuthTool();
            await tool.setupJDBC();
            vscode.window.showInformationMessage('✅ Redshift JDBC setup completed successfully!');
        } catch (error) {
            vscode.window.showErrorMessage(`❌ Redshift setup failed: ${error}`);
        }
    });
    context.subscriptions.push(testRedshiftCmd);
}

// This method is called when your extension is deactivated
export function deactivate() {
    console.log('Redshift Copilot tool extension deactivated');
}
