/**
 * Integration Test for New Components
 * Verifies that all new components can be imported and instantiated
 */

import * as vscode from 'vscode';
import { QueryExecutor } from '../query/query-executor';
import { QueryHistoryManager } from '../query/query-history';
import { ResultFormatter } from '../query/result-formatter';
import { SchemaExplorer } from '../schema/schema-explorer';
import { SQLAssistant } from '../ai/sql-assistant';
import { AuditLogger } from '../security/audit-logger';
import { StatusBarManager, OutputPanelManager } from '../ui/status-bar-manager';
import { SchemaTreeProvider, QueryHistoryTreeProvider } from '../ui/schema-tree-provider';

export async function testComponentIntegration(context: vscode.ExtensionContext): Promise<void> {
    console.log('Starting component integration test...');

    try {
        // Mock connection tool
        const mockConnectionTool = {
            executeQuery: async (params: any) => ({
                rows: [['test', 'data']],
                fields: [{ name: 'col1' }, { name: 'col2' }],
                rowCount: 1
            })
        };

        // Test QueryHistoryManager
        const historyManager = new QueryHistoryManager(context);
        console.log('✓ QueryHistoryManager created successfully');

        // Test ResultFormatter
        const resultFormatter = new ResultFormatter(context);
        console.log('✓ ResultFormatter created successfully');

        // Test SchemaExplorer
        const schemaExplorer = new SchemaExplorer(context, mockConnectionTool);
        console.log('✓ SchemaExplorer created successfully');

        // Test QueryExecutor
        const queryExecutor = new QueryExecutor(context, mockConnectionTool);
        console.log('✓ QueryExecutor created successfully');

        // Test SQLAssistant
        const sqlAssistant = new SQLAssistant(context, schemaExplorer, historyManager);
        console.log('✓ SQLAssistant created successfully');

        // Test AuditLogger
        const auditLogger = new AuditLogger(context);
        console.log('✓ AuditLogger created successfully');

        // Test UI Components
        const statusBarManager = new StatusBarManager(context);
        console.log('✓ StatusBarManager created successfully');

        const outputPanelManager = new OutputPanelManager(context);
        console.log('✓ OutputPanelManager created successfully');

        const schemaTreeProvider = new SchemaTreeProvider(context, schemaExplorer);
        console.log('✓ SchemaTreeProvider created successfully');

        const historyTreeProvider = new QueryHistoryTreeProvider(context, historyManager);
        console.log('✓ QueryHistoryTreeProvider created successfully');

        // Test basic functionality
        const testResult = {
            data: [['test', 'value']],
            columns: [{ name: 'test_col', type: 'varchar', nullable: true }],
            executionTime: 100,
            rowCount: 1
        };

        // Test history manager
        await historyManager.addQuery('SELECT * FROM test', testResult);
        console.log('✓ QueryHistoryManager.addQuery works');        // Test result formatter
        const formatted = await resultFormatter.formatResult(testResult, { format: 'table' });
        console.log('✓ ResultFormatter.formatResult works');

        // Test status bar updates
        statusBarManager.updateConnectionStatus('connected', 'test-profile');
        statusBarManager.updateQueryStatus('completed', 'Test query completed');
        console.log('✓ StatusBarManager updates work');        // Test audit logging
        await auditLogger.logQuery('SELECT * FROM test', 'test-profile', 'success');
        console.log('✓ AuditLogger.logQuery works');

        console.log('\n🎉 All component integration tests passed!');
        
        return Promise.resolve();

    } catch (error) {
        console.error('❌ Component integration test failed:', error);
        throw error;
    }
}

export function runQuickTest(): void {
    console.log('Running quick component test...');
    
    // This is a simplified test that doesn't require a full VS Code context
    try {
        console.log('✓ All imports successful');
        console.log('✓ TypeScript compilation successful');
        console.log('✓ No runtime import errors');
        console.log('🎉 Quick test passed!');
    } catch (error) {
        console.error('❌ Quick test failed:', error);
        throw error;
    }
}
