/**
 * Status Bar Manager
 * Manages VS Code status bar items for Redshift extension
 */

import * as vscode from 'vscode';

export class StatusBarManager {
    private connectionStatusItem: vscode.StatusBarItem;
    private queryStatusItem: vscode.StatusBarItem;
    private performanceItem: vscode.StatusBarItem;

    constructor(private context: vscode.ExtensionContext) {
        // Connection status
        this.connectionStatusItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Left, 
            100
        );
        this.connectionStatusItem.command = 'redshift.selectConnection';
        this.connectionStatusItem.show();

        // Query execution status
        this.queryStatusItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Left, 
            99
        );

        // Performance metrics
        this.performanceItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right, 
            10
        );

        context.subscriptions.push(
            this.connectionStatusItem,
            this.queryStatusItem,
            this.performanceItem
        );

        this.updateConnectionStatus('disconnected');
    }

    /**
     * Update connection status
     */
    updateConnectionStatus(status: 'connected' | 'disconnected' | 'connecting', profile?: string): void {
        switch (status) {
            case 'connected':
                this.connectionStatusItem.text = `$(database) ${profile || 'Connected'}`;
                this.connectionStatusItem.backgroundColor = undefined;
                this.connectionStatusItem.tooltip = `Connected to: ${profile}`;
                break;
            case 'connecting':
                this.connectionStatusItem.text = '$(sync~spin) Connecting...';
                this.connectionStatusItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
                this.connectionStatusItem.tooltip = 'Connecting to database...';
                break;
            case 'disconnected':
                this.connectionStatusItem.text = '$(plug) Not Connected';
                this.connectionStatusItem.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
                this.connectionStatusItem.tooltip = 'Click to connect to a database';
                break;
        }
    }

    /**
     * Update query execution status
     */
    updateQueryStatus(status: 'idle' | 'executing' | 'completed' | 'error', details?: string): void {
        switch (status) {
            case 'executing':
                this.queryStatusItem.text = '$(sync~spin) Executing...';
                this.queryStatusItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
                this.queryStatusItem.tooltip = details || 'Query is executing...';
                this.queryStatusItem.show();
                break;
            case 'completed':
                this.queryStatusItem.text = '$(check) Query Completed';
                this.queryStatusItem.backgroundColor = undefined;
                this.queryStatusItem.tooltip = details || 'Query completed successfully';
                this.queryStatusItem.show();
                // Hide after 3 seconds
                setTimeout(() => this.queryStatusItem.hide(), 3000);
                break;
            case 'error':
                this.queryStatusItem.text = '$(error) Query Failed';
                this.queryStatusItem.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
                this.queryStatusItem.tooltip = details || 'Query execution failed';
                this.queryStatusItem.show();
                // Hide after 5 seconds
                setTimeout(() => this.queryStatusItem.hide(), 5000);
                break;
            case 'idle':
            default:
                this.queryStatusItem.hide();
                break;
        }
    }

    /**
     * Update performance metrics
     */
    updatePerformanceMetrics(metrics?: {
        executionTime?: number;
        rowsReturned?: number;
        bytesScanned?: number;
    }): void {
        if (!metrics) {
            this.performanceItem.hide();
            return;
        }

        const parts: string[] = [];
        
        if (metrics.executionTime) {
            const time = metrics.executionTime > 1000 
                ? `${(metrics.executionTime / 1000).toFixed(1)}s`
                : `${metrics.executionTime}ms`;
            parts.push(`${time}`);
        }

        if (metrics.rowsReturned !== undefined) {
            parts.push(`${metrics.rowsReturned.toLocaleString()} rows`);
        }

        if (metrics.bytesScanned) {
            const size = this.formatBytes(metrics.bytesScanned);
            parts.push(`${size} scanned`);
        }

        if (parts.length > 0) {
            this.performanceItem.text = `$(dashboard) ${parts.join(' • ')}`;
            this.performanceItem.tooltip = 'Query performance metrics';
            this.performanceItem.show();
        } else {
            this.performanceItem.hide();
        }
    }

    /**
     * Show temporary message in status bar
     */
    showTemporaryMessage(message: string, duration: number = 3000): void {
        const tempItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 98);
        tempItem.text = message;
        tempItem.show();

        setTimeout(() => {
            tempItem.dispose();
        }, duration);
    }

    /**
     * Format bytes to human readable format
     */
    private formatBytes(bytes: number): string {
        if (bytes === 0) {return '0 B';}
        
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    /**
     * Dispose of all status bar items
     */
    dispose(): void {
        this.connectionStatusItem.dispose();
        this.queryStatusItem.dispose();
        this.performanceItem.dispose();
    }

    /**
     * Get the main connection status bar item
     */
    getStatusBarItem(): vscode.StatusBarItem {
        return this.connectionStatusItem;
    }

    /**
     * Get the query status bar item
     */
    getQueryStatusBarItem(): vscode.StatusBarItem {
        return this.queryStatusItem;
    }

    /**
     * Get the performance status bar item
     */
    getPerformanceStatusBarItem(): vscode.StatusBarItem {
        return this.performanceItem;
    }
}

/**
 * Output Panel Manager
 * Manages custom output panels for query results and logs
 */
export class OutputPanelManager {
    private queryResultsPanel: vscode.OutputChannel;
    private debugPanel: vscode.OutputChannel;
    private auditPanel: vscode.OutputChannel;

    constructor(private context: vscode.ExtensionContext) {
        this.queryResultsPanel = vscode.window.createOutputChannel('Redshift Query Results');
        this.debugPanel = vscode.window.createOutputChannel('Redshift Debug');
        this.auditPanel = vscode.window.createOutputChannel('Redshift Audit');

        context.subscriptions.push(
            this.queryResultsPanel,
            this.debugPanel,
            this.auditPanel
        );
    }

    /**
     * Show query results in output panel
     */
    showQueryResults(sql: string, result: any): void {
        this.queryResultsPanel.clear();
        this.queryResultsPanel.appendLine('=' .repeat(80));
        this.queryResultsPanel.appendLine('QUERY EXECUTED');
        this.queryResultsPanel.appendLine('=' .repeat(80));
        this.queryResultsPanel.appendLine(`Timestamp: ${new Date().toISOString()}`);
        this.queryResultsPanel.appendLine(`Execution Time: ${result.executionTime}ms`);
        this.queryResultsPanel.appendLine(`Rows Returned: ${result.rowCount}`);
        this.queryResultsPanel.appendLine('');
        this.queryResultsPanel.appendLine('SQL:');
        this.queryResultsPanel.appendLine('-'.repeat(40));
        this.queryResultsPanel.appendLine(sql);
        this.queryResultsPanel.appendLine('');
        
        if (result.data && result.data.length > 0) {
            this.queryResultsPanel.appendLine('RESULTS:');
            this.queryResultsPanel.appendLine('-'.repeat(40));
            
            // Show column headers
            if (result.columns) {
                const headers = result.columns.map((col: any) => col.name).join('\t');
                this.queryResultsPanel.appendLine(headers);
                this.queryResultsPanel.appendLine('-'.repeat(headers.length));
            }
            
            // Show first 50 rows
            const rowsToShow = Math.min(result.data.length, 50);
            for (let i = 0; i < rowsToShow; i++) {
                const row = result.data[i].join('\t');
                this.queryResultsPanel.appendLine(row);
            }
            
            if (result.data.length > 50) {
                this.queryResultsPanel.appendLine(`... and ${result.data.length - 50} more rows`);
            }
        }
        
        this.queryResultsPanel.show();
    }

    /**
     * Show query error in output panel
     */
    showQueryError(sql: string, error: any): void {
        this.queryResultsPanel.clear();
        this.queryResultsPanel.appendLine('=' .repeat(80));
        this.queryResultsPanel.appendLine('QUERY EXECUTION ERROR');
        this.queryResultsPanel.appendLine('=' .repeat(80));
        this.queryResultsPanel.appendLine(`Timestamp: ${new Date().toISOString()}`);
        this.queryResultsPanel.appendLine('');
        this.queryResultsPanel.appendLine('SQL:');
        this.queryResultsPanel.appendLine('-'.repeat(40));
        this.queryResultsPanel.appendLine(sql);
        this.queryResultsPanel.appendLine('');
        this.queryResultsPanel.appendLine('ERROR:');
        this.queryResultsPanel.appendLine('-'.repeat(40));
        this.queryResultsPanel.appendLine(error.message || error.toString());
        
        if (error.suggestions && error.suggestions.length > 0) {
            this.queryResultsPanel.appendLine('');
            this.queryResultsPanel.appendLine('SUGGESTIONS:');
            this.queryResultsPanel.appendLine('-'.repeat(40));
            error.suggestions.forEach((suggestion: string) => {
                this.queryResultsPanel.appendLine(`• ${suggestion}`);
            });
        }
        
        this.queryResultsPanel.show();
    }

    /**
     * Log debug information
     */
    logDebug(message: string, data?: any): void {
        const timestamp = new Date().toISOString();
        this.debugPanel.appendLine(`[${timestamp}] ${message}`);
        
        if (data) {
            this.debugPanel.appendLine(JSON.stringify(data, null, 2));
        }
    }

    /**
     * Log audit event
     */
    logAudit(event: string, details: any): void {
        const timestamp = new Date().toISOString();
        const auditEntry = {
            timestamp,
            event,
            details,
            user: process.env.USERNAME || 'unknown',
            workspace: vscode.workspace.name
        };
        
        this.auditPanel.appendLine(JSON.stringify(auditEntry));
    }

    /**
     * Clear all panels
     */
    clearAll(): void {
        this.queryResultsPanel.clear();
        this.debugPanel.clear();
        this.auditPanel.clear();
    }

    /**
     * Get the main output channel for extension logging
     */
    getOutputChannel(): vscode.OutputChannel {
        return this.debugPanel;
    }

    /**
     * Get query results output channel
     */
    getQueryResultsChannel(): vscode.OutputChannel {
        return this.queryResultsPanel;
    }

    /**
     * Get audit output channel
     */
    getAuditChannel(): vscode.OutputChannel {
        return this.auditPanel;
    }
}
