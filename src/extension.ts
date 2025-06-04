// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { Client } from 'pg';
import { RedshiftJDBCOAuthTool } from './redshift-jdbc-oauth-tool';
import { registerRedshiftChatParticipant } from './chat/redshift-chat-participant-refactored';
import { registerRedshiftLanguageModelTool } from './redshift-language-model-tool';

// Import new components
import { QueryExecutor } from './query/query-executor';
import { QueryHistoryManager } from './query/query-history';
import { ResultFormatter } from './query/result-formatter';
import { SchemaExplorer } from './schema/schema-explorer';
import { SchemaTreeProvider, QueryHistoryTreeProvider } from './ui/schema-tree-provider';
import { StatusBarManager, OutputPanelManager } from './ui/status-bar-manager';
import { SQLAssistant } from './ai/sql-assistant';
import { AuditLogger } from './security/audit-logger';

// Global instances
let queryExecutor: QueryExecutor;
let queryHistoryManager: QueryHistoryManager;
let resultFormatter: ResultFormatter;
let schemaExplorer: SchemaExplorer;
let statusBarManager: StatusBarManager;
let outputPanelManager: OutputPanelManager;
let sqlAssistant: SQLAssistant;
let auditLogger: AuditLogger;
let schemaTreeProvider: SchemaTreeProvider;
let queryHistoryTreeProvider: QueryHistoryTreeProvider;

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export async function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "redshift-copilot-tool" is now active!');

	// Initialize core components
	await initializeComponents(context);

	// Register UI providers
	registerUIProviders(context);

	// Register commands
	registerCommands(context);

	// Register the Redshift Chat Participant (appears with @redshift in Chat)
	registerRedshiftChatParticipant(context);

	// Register the Redshift Language Model Tool (appears in "Select Tools" button)
	registerRedshiftLanguageModelTool(context);

	// Log extension activation
	await auditLogger.logEvent({
		eventType: 'configuration',
		action: 'extension_activated',
		resource: 'redshift_extension',
		details: {
			version: getExtensionVersion(context),
			workspace: vscode.workspace.name
		},
		severity: 'low',
		outcome: 'success'
	});

	console.log('🚀 Redshift extension fully initialized with enhanced capabilities!');
}

/**
 * Initialize all core components
 */
async function initializeComponents(context: vscode.ExtensionContext): Promise<void> {
	// Initialize audit logger first
	auditLogger = new AuditLogger(context);

	// Initialize status bar and output managers
	statusBarManager = new StatusBarManager(context);
	outputPanelManager = new OutputPanelManager(context);

	// Initialize query and schema components
	queryHistoryManager = new QueryHistoryManager(context);
	resultFormatter = new ResultFormatter(context);
	
	// Initialize query executor with connection tool
	const connectionTool = new RedshiftJDBCOAuthTool();
	queryExecutor = new QueryExecutor(context, connectionTool);
	schemaExplorer = new SchemaExplorer(context, connectionTool);

	// Initialize AI assistant
	sqlAssistant = new SQLAssistant(context, schemaExplorer, queryHistoryManager);

	// Initialize tree providers
	schemaTreeProvider = new SchemaTreeProvider(context, schemaExplorer);
	queryHistoryTreeProvider = new QueryHistoryTreeProvider(context, queryHistoryManager);
}

/**
 * Register UI providers
 */
function registerUIProviders(context: vscode.ExtensionContext): void {
	// Register tree views
	vscode.window.createTreeView('redshift-schema', {
		treeDataProvider: schemaTreeProvider,
		showCollapseAll: true
	});

	vscode.window.createTreeView('redshift-history', {
		treeDataProvider: queryHistoryTreeProvider,
		showCollapseAll: true
	});

	// Set initial status
	statusBarManager.updateConnectionStatus('disconnected');
}

/**
 * Register all commands
 */
function registerCommands(context: vscode.ExtensionContext): void {
	// Keep the hello world command for testing
	const disposable = vscode.commands.registerCommand('redshift-copilot-tool.helloWorld', () => {
		vscode.window.showInformationMessage('Hello World from Redshift Copilot Tool!');
	});
	context.subscriptions.push(disposable);

	// Test Redshift command
	const testRedshiftCmd = vscode.commands.registerCommand('redshift-copilot-tool.testRedshift', async () => {
		try {
			const tool = new RedshiftJDBCOAuthTool();
			await tool.setupJDBC();
			vscode.window.showInformationMessage('✅ Redshift JDBC setup completed successfully!');
		} catch (error) {
			vscode.window.showErrorMessage(`❌ Redshift setup failed: ${error}`);
		}
	});
	context.subscriptions.push(testRedshiftCmd);

	// Connection commands
	context.subscriptions.push(
		vscode.commands.registerCommand('redshift.selectConnection', selectConnection),
		vscode.commands.registerCommand('redshift.disconnect', disconnect),
		vscode.commands.registerCommand('redshift.refreshConnection', refreshConnection)
	);

	// Query commands
	context.subscriptions.push(
		vscode.commands.registerCommand('redshift.executeQuery', executeQuery),
		vscode.commands.registerCommand('redshift.executeSelection', executeSelection),
		vscode.commands.registerCommand('redshift.cancelQuery', cancelQuery),
		vscode.commands.registerCommand('redshift.formatQuery', formatQuery),
		vscode.commands.registerCommand('redshift.optimizeQuery', optimizeQuery)
	);

	// Schema commands
	context.subscriptions.push(
		vscode.commands.registerCommand('redshift.refreshSchema', refreshSchema),
		vscode.commands.registerCommand('redshift.showSchemaInfo', showSchemaInfo),
		vscode.commands.registerCommand('redshift.showTableInfo', showTableInfo),
		vscode.commands.registerCommand('redshift.showColumnInfo', showColumnInfo),
		vscode.commands.registerCommand('redshift.generateSQL', generateSQL)
	);

	// History commands
	context.subscriptions.push(
		vscode.commands.registerCommand('redshift.openQueryFromHistory', openQueryFromHistory),
		vscode.commands.registerCommand('redshift.toggleFavorite', toggleFavorite),
		vscode.commands.registerCommand('redshift.searchHistory', searchHistory),
		vscode.commands.registerCommand('redshift.clearHistory', clearHistory)
	);

	// Export commands
	context.subscriptions.push(
		vscode.commands.registerCommand('redshift.exportResults', exportResults),
		vscode.commands.registerCommand('redshift.exportHistory', exportHistory),
		vscode.commands.registerCommand('redshift.exportAuditLog', exportAuditLog)
	);
}

// Command implementations
async function selectConnection(): Promise<void> {
	// Implementation would integrate with existing profile manager
	statusBarManager.showTemporaryMessage('Connection selection not yet implemented');
}

async function disconnect(): Promise<void> {
	statusBarManager.updateConnectionStatus('disconnected');
	await auditLogger.logConnection('disconnect', 'current');
}

async function refreshConnection(): Promise<void> {
	statusBarManager.updateConnectionStatus('connecting');
	// Implementation would refresh current connection
	statusBarManager.showTemporaryMessage('Connection refresh not yet implemented');
}

async function executeQuery(): Promise<void> {
	const editor = vscode.window.activeTextEditor;
	if (!editor) {
		vscode.window.showWarningMessage('No active SQL editor found');
		return;
	}

	const sql = editor.document.getText();
	if (!sql.trim()) {
		vscode.window.showWarningMessage('No SQL query to execute');
		return;
	}

	try {
		statusBarManager.updateQueryStatus('executing', 'Executing query...');
		
		const result = await queryExecutor.executeQuery(sql, {
			connectionParams: {}, // Would be populated from active connection
			userId: process.env.USERNAME || 'unknown'
		});

		statusBarManager.updateQueryStatus('completed', `Query completed in ${result.executionTime}ms`);
		statusBarManager.updatePerformanceMetrics({
			executionTime: result.executionTime,
			rowsReturned: result.rowCount
		});

		outputPanelManager.showQueryResults(sql, result);
		await queryHistoryManager.addQuery(sql, result);

		vscode.window.showInformationMessage(`Query executed successfully! ${result.rowCount} rows returned.`);

	} catch (error: any) {
		statusBarManager.updateQueryStatus('error', error.message);
		outputPanelManager.showQueryError(sql, error);
		await queryHistoryManager.addFailedQuery(sql, error.message, 0);
		vscode.window.showErrorMessage(`Query failed: ${error.message}`);
	}
}

async function executeSelection(): Promise<void> {
	const editor = vscode.window.activeTextEditor;
	if (!editor) {
		vscode.window.showWarningMessage('No active SQL editor found');
		return;
	}

	const selection = editor.selection;
	const sql = editor.document.getText(selection).trim();
	
	if (!sql) {
		vscode.window.showWarningMessage('No SQL selected');
		return;
	}

	// Use the same logic as executeQuery but with selected text
	statusBarManager.showTemporaryMessage('Selection execution not yet fully implemented');
}

async function cancelQuery(): Promise<void> {
	const activeQueries = queryExecutor.getActiveQueries();
	if (activeQueries.length === 0) {
		vscode.window.showInformationMessage('No active queries to cancel');
		return;
	}

	const queryToCancel = activeQueries[0]; // Cancel the most recent
	const success = await queryExecutor.cancelQuery(queryToCancel.queryId);
	
	if (success) {
		vscode.window.showInformationMessage('Query cancelled successfully');
		statusBarManager.updateQueryStatus('idle');
	} else {
		vscode.window.showErrorMessage('Failed to cancel query');
	}
}

async function formatQuery(): Promise<void> {
	statusBarManager.showTemporaryMessage('Query formatting not yet implemented');
}

async function optimizeQuery(): Promise<void> {
	const editor = vscode.window.activeTextEditor;
	if (!editor) {
		vscode.window.showWarningMessage('No active SQL editor found');
		return;
	}

	const sql = editor.document.getText();
	if (!sql.trim()) {
		vscode.window.showWarningMessage('No SQL query to optimize');
		return;
	}

	try {
		const optimization = await sqlAssistant.optimizeQuery(sql);
		
		// Show optimization results in a new document
		const doc = await vscode.workspace.openTextDocument({
			content: optimization.optimizedSQL,
			language: 'sql'
		});
		
		await vscode.window.showTextDocument(doc);
		
		// Show suggestions
		if (optimization.suggestions.length > 0) {
			const message = `Found ${optimization.suggestions.length} optimization suggestions. Check the new document for optimized SQL.`;
			vscode.window.showInformationMessage(message);
		}

	} catch (error: any) {
		vscode.window.showErrorMessage(`Query optimization failed: ${error.message}`);
	}
}

async function refreshSchema(): Promise<void> {
	schemaTreeProvider.refresh();
	statusBarManager.showTemporaryMessage('Schema refreshed');
}

async function showSchemaInfo(schema: any): Promise<void> {
	statusBarManager.showTemporaryMessage(`Schema info for ${schema.name} not yet implemented`);
}

async function showTableInfo(table: any): Promise<void> {
	statusBarManager.showTemporaryMessage(`Table info for ${table.name} not yet implemented`);
}

async function showColumnInfo(column: any): Promise<void> {
	statusBarManager.showTemporaryMessage(`Column info for ${column.name} not yet implemented`);
}

async function generateSQL(): Promise<void> {
	const intent = await vscode.window.showInputBox({
		prompt: 'Describe what you want to query in natural language',
		placeHolder: 'e.g., "Show all customers from the last 30 days"'
	});

	if (!intent) {
		return;
	}

	try {
		const generation = await sqlAssistant.generateSQL({
			intent,
			includePerformanceHints: true
		});

		// Show generated SQL in a new document
		const doc = await vscode.workspace.openTextDocument({
			content: generation.sql,
			language: 'sql'
		});
		
		await vscode.window.showTextDocument(doc);
		
		vscode.window.showInformationMessage(
			`Generated SQL with ${Math.round(generation.confidence * 100)}% confidence: ${generation.explanation}`
		);

	} catch (error: any) {
		vscode.window.showErrorMessage(`SQL generation failed: ${error.message}`);
	}
}

async function openQueryFromHistory(entry: any): Promise<void> {
	const doc = await vscode.workspace.openTextDocument({
		content: entry.sql,
		language: 'sql'
	});
	
	await vscode.window.showTextDocument(doc);
}

async function toggleFavorite(entryId: string): Promise<void> {
	const isFavorite = await queryHistoryManager.toggleFavorite(entryId);
	queryHistoryTreeProvider.refresh();
	
	const message = isFavorite ? 'Added to favorites' : 'Removed from favorites';
	statusBarManager.showTemporaryMessage(message);
}

async function searchHistory(): Promise<void> {
	const searchTerm = await vscode.window.showInputBox({
		prompt: 'Search query history',
		placeHolder: 'Enter search term...'
	});

	if (!searchTerm) {
		return;
	}

	const results = queryHistoryManager.searchHistory({ text: searchTerm, limit: 20 });
	
	if (results.length === 0) {
		vscode.window.showInformationMessage('No matching queries found');
		return;
	}

	const items = results.map(entry => ({
		label: entry.sql.substring(0, 80) + '...',
		description: new Date(entry.timestamp).toLocaleString(),
		detail: `${entry.executionTime}ms, ${entry.rowCount} rows`,
		entry
	}));

	const selected = await vscode.window.showQuickPick(items, {
		placeHolder: 'Select a query to open'
	});

	if (selected) {
		await openQueryFromHistory(selected.entry);
	}
}

async function clearHistory(): Promise<void> {
	const confirmation = await vscode.window.showWarningMessage(
		'Are you sure you want to clear all query history?',
		'Yes', 'No'
	);

	if (confirmation === 'Yes') {
		await queryHistoryManager.clearHistory();
		queryHistoryTreeProvider.refresh();
		vscode.window.showInformationMessage('Query history cleared');
	}
}

async function exportResults(): Promise<void> {
	statusBarManager.showTemporaryMessage('Results export not yet implemented');
}

async function exportHistory(): Promise<void> {
	const exportData = queryHistoryManager.exportHistory();
	
	const uri = await vscode.window.showSaveDialog({
		defaultUri: vscode.Uri.file('query-history.json'),
		filters: {
			'JSON Files': ['json']
		}
	});

	if (uri) {
		await vscode.workspace.fs.writeFile(uri, Buffer.from(exportData, 'utf8'));
		vscode.window.showInformationMessage('Query history exported successfully');
	}
}

async function exportAuditLog(): Promise<void> {
	const format = await vscode.window.showQuickPick(['json', 'csv'], {
		placeHolder: 'Select export format'
	});

	if (!format) {
		return;
	}

	const exportData = await auditLogger.exportAuditLog(format as any);
	
	const uri = await vscode.window.showSaveDialog({
		defaultUri: vscode.Uri.file(`audit-log.${format}`),
		filters: {
			'JSON Files': ['json'],
			'CSV Files': ['csv']
		}
	});

	if (uri) {
		await vscode.workspace.fs.writeFile(uri, Buffer.from(exportData, 'utf8'));
		vscode.window.showInformationMessage('Audit log exported successfully');
	}
}

function getExtensionVersion(context: vscode.ExtensionContext): string {
	try {
		const packageJson = require(context.asAbsolutePath('./package.json'));
		return packageJson.version || 'unknown';
	} catch {
		return 'unknown';
	}
}

// This method is called when your extension is deactivated
export function deactivate() {
    console.log('Redshift Copilot tool extension deactivated');
    
    // Dispose of components
    if (statusBarManager) {
        statusBarManager.dispose();
    }
    
    if (outputPanelManager) {
        outputPanelManager.clearAll();
    }
}
