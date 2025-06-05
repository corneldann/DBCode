/**
 * Query Execution Commands
 * Commands for executing and managing SQL queries
 */

import * as vscode from 'vscode';
import { BaseCommand, CommandContext, CommandMetadata, CommandResult } from './command-registry';

export class ExecuteQueryCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.executeQuery',
        title: 'Execute Query',
        description: 'Execute the current SQL query',
        category: 'query',
        icon: '$(play)',
        shortcut: 'ctrl+enter',
        when: 'redshift.connected && editorLangId == sql',
        tooltip: 'Execute the current SQL query'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                return {
                    success: false,
                    message: 'No active editor found',
                    showNotification: true
                };
            }
            
            const query = this.getQueryToExecute(editor);
            if (!query.trim()) {
                return {
                    success: false,
                    message: 'No query selected or found',
                    showNotification: true
                };
            }
            
            this.logInfo(`Executing query: ${query.substring(0, 100)}...`);
            this.updateStatusBar('$(sync~spin) Executing query...');
            
            return await this.showProgress('Executing Query', async (progress, token) => {
                progress.report({ message: 'Preparing query...' });
                
                // Validate query
                const validation = await this.validateQuery(query);
                if (!validation.isValid) {
                    return {
                        success: false,
                        message: `Query validation failed: ${validation.errors.join(', ')}`,
                        showNotification: true,
                        showInOutput: true
                    };
                }
                
                progress.report({ message: 'Executing query...', increment: 30 });
                
                // Check for cancellation
                if (token.isCancellationRequested) {
                    return {
                        success: false,
                        message: 'Query execution cancelled',
                        showNotification: true
                    };
                }
                
                // Execute query
                const startTime = Date.now();
                const result = await this.executeQuery(query, token);
                const duration = Date.now() - startTime;
                
                progress.report({ message: 'Processing results...', increment: 80 });
                
                if (result.success) {
                    this.updateStatusBar(`$(check) Query completed (${duration}ms)`, 3000);
                    
                    // Show results
                    await this.showQueryResults(result.data, query, duration);
                    
                    return {
                        success: true,
                        message: `Query executed successfully in ${duration}ms`,
                        data: { ...result.data, duration, query },
                        showInOutput: true
                    };
                } else {
                    this.updateStatusBar('$(error) Query failed', 5000);
                    
                    return {
                        success: false,
                        message: result.message || 'Query execution failed',
                        error: result.error,
                        showNotification: true,
                        showInOutput: true
                    };
                }
            });
        } catch (error) {
            this.updateStatusBar('$(error) Query error', 5000);
            this.logError('Query execution failed', error as Error);
            
            return {
                success: false,
                message: `Query execution failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true,
                showInOutput: true
            };
        }
    }
    
    private getQueryToExecute(editor: vscode.TextEditor): string {
        const selection = editor.selection;
        
        if (!selection.isEmpty) {
            // Execute selected text
            return editor.document.getText(selection);
        }
        
        // Execute query at cursor position
        const position = editor.selection.active;
        const text = editor.document.getText();
        
        // Find query boundaries (simplified - look for semicolons)
        const lines = text.split('\n');
        let startLine = position.line;
        let endLine = position.line;
        
        // Find start of query (go up until empty line or start of file)
        while (startLine > 0 && lines[startLine - 1].trim() !== '') {
            startLine--;
        }
        
        // Find end of query (go down until semicolon or empty line)
        while (endLine < lines.length - 1) {
            if (lines[endLine].includes(';') || lines[endLine + 1].trim() === '') {
                break;
            }
            endLine++;
        }
        
        return lines.slice(startLine, endLine + 1).join('\n');
    }
    
    private async validateQuery(query: string): Promise<{ isValid: boolean; errors: string[] }> {        // This would integrate with your SQL validation utilities
        const { SqlUtils } = await import('../utils/sql-utils.js');
        return SqlUtils.validateSyntax(query);
    }
    
    private async executeQuery(query: string, token: vscode.CancellationToken): Promise<CommandResult> {
        try {
            // This would integrate with your QueryExecutor
            // Simulate query execution
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            if (token.isCancellationRequested) {
                throw new Error('Query execution was cancelled');
            }
            
            // Mock result data
            const mockResults = {
                rows: [
                    { id: 1, name: 'John Doe', email: 'john@example.com' },
                    { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
                ],
                rowCount: 2,
                columns: [
                    { name: 'id', type: 'INTEGER' },
                    { name: 'name', type: 'VARCHAR' },
                    { name: 'email', type: 'VARCHAR' }
                ]
            };
            
            return {
                success: true,
                data: mockResults
            };
        } catch (error) {
            return {
                success: false,
                message: 'Query execution failed',
                error: error as Error
            };
        }
    }
    
    private async showQueryResults(results: any, query: string, duration: number): Promise<void> {
        // This would integrate with your result display logic
        // For now, just show in output channel
        this.context.outputChannel.appendLine('--- Query Results ---');
        this.context.outputChannel.appendLine(`Query: ${query}`);
        this.context.outputChannel.appendLine(`Duration: ${duration}ms`);
        this.context.outputChannel.appendLine(`Rows: ${results.rowCount}`);
        this.context.outputChannel.appendLine('');
        
        // You could also create a webview panel to show results in a table format
    }
}

export class ExplainQueryCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.explainQuery',
        title: 'Explain Query',
        description: 'Show execution plan for the current query',
        category: 'query',
        icon: '$(info)',
        shortcut: 'ctrl+shift+e',
        when: 'redshift.connected && editorLangId == sql',
        tooltip: 'Show the execution plan for the current query'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                return {
                    success: false,
                    message: 'No active editor found',
                    showNotification: true
                };
            }
            
            const query = this.getQueryToExplain(editor);
            if (!query.trim()) {
                return {
                    success: false,
                    message: 'No query selected or found',
                    showNotification: true
                };
            }
            
            this.logInfo(`Explaining query: ${query.substring(0, 100)}...`);
            this.updateStatusBar('$(sync~spin) Generating execution plan...');
            
            return await this.showProgress('Generating Execution Plan', async (progress) => {
                progress.report({ message: 'Analyzing query...' });
                
                const explainQuery = `EXPLAIN ${query}`;
                const result = await this.executeExplainQuery(explainQuery);
                
                if (result.success) {
                    this.updateStatusBar('$(check) Execution plan generated', 3000);
                    
                    // Show execution plan
                    await this.showExecutionPlan(result.data, query);
                    
                    return {
                        success: true,
                        message: 'Execution plan generated successfully',
                        data: result.data,
                        showInOutput: true
                    };
                } else {
                    this.updateStatusBar('$(error) Explain failed', 5000);
                    
                    return {
                        success: false,
                        message: result.message || 'Failed to generate execution plan',
                        error: result.error,
                        showNotification: true
                    };
                }
            });
        } catch (error) {
            this.updateStatusBar('$(error) Explain error', 5000);
            this.logError('Query explanation failed', error as Error);
            
            return {
                success: false,
                message: `Query explanation failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private getQueryToExplain(editor: vscode.TextEditor): string {
        // Same logic as ExecuteQueryCommand
        const selection = editor.selection;
        if (!selection.isEmpty) {
            return editor.document.getText(selection);
        }
        
        // Get query at cursor
        const position = editor.selection.active;
        const text = editor.document.getText();
        const lines = text.split('\n');
        let startLine = position.line;
        let endLine = position.line;
        
        while (startLine > 0 && lines[startLine - 1].trim() !== '') {
            startLine--;
        }
        
        while (endLine < lines.length - 1) {
            if (lines[endLine].includes(';') || lines[endLine + 1].trim() === '') {
                break;
            }
            endLine++;
        }
        
        return lines.slice(startLine, endLine + 1).join('\n');
    }
    
    private async executeExplainQuery(explainQuery: string): Promise<CommandResult> {
        try {
            // This would execute the EXPLAIN query
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Mock execution plan
            const mockPlan = {
                plan: [
                    'XN Seq Scan on users  (cost=0.00..20.00 rows=1000 width=32)',
                    '  Filter: (active = true)',
                    'Total Cost: 20.00'
                ],
                cost: 20.00,
                rows: 1000
            };
            
            return {
                success: true,
                data: mockPlan
            };
        } catch (error) {
            return {
                success: false,
                message: 'Failed to generate execution plan',
                error: error as Error
            };
        }
    }
    
    private async showExecutionPlan(plan: any, originalQuery: string): Promise<void> {
        // Show execution plan in output channel
        this.context.outputChannel.appendLine('--- Execution Plan ---');
        this.context.outputChannel.appendLine(`Query: ${originalQuery}`);
        this.context.outputChannel.appendLine('Plan:');
        plan.plan.forEach((line: string) => {
            this.context.outputChannel.appendLine(`  ${line}`);
        });
        this.context.outputChannel.appendLine('');
    }
}

export class FormatQueryCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.formatQuery',
        title: 'Format Query',
        description: 'Format the current SQL query',
        category: 'query',
        icon: '$(symbol-property)',
        shortcut: 'shift+alt+f',
        when: 'editorLangId == sql',
        tooltip: 'Format the current SQL query with proper indentation'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                return {
                    success: false,
                    message: 'No active editor found',
                    showNotification: true
                };
            }
            
            const document = editor.document;
            const selection = editor.selection;
            
            let textToFormat: string;
            let range: vscode.Range;
            
            if (!selection.isEmpty) {
                // Format selected text
                textToFormat = document.getText(selection);
                range = selection;
            } else {
                // Format entire document
                textToFormat = document.getText();
                range = new vscode.Range(
                    document.positionAt(0),
                    document.positionAt(textToFormat.length)
                );
            }
            
            this.logInfo('Formatting SQL query...');
              // Format the SQL
            const { SqlUtils } = await import('../utils/sql-utils.js');
            const formattedSql = SqlUtils.formatQuery(textToFormat, {
                indentSize: 2,
                keywordCase: 'upper',
                commaStyle: 'trailing',
                maxLineLength: 100
            });
            
            // Apply the formatting
            await editor.edit(editBuilder => {
                editBuilder.replace(range, formattedSql);
            });
            
            this.updateStatusBar('$(check) Query formatted', 2000);
            
            return {
                success: true,
                message: 'Query formatted successfully',
                showInOutput: true
            };
        } catch (error) {
            this.logError('Query formatting failed', error as Error);
            
            return {
                success: false,
                message: `Query formatting failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

export class OptimizeQueryCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.optimizeQuery',
        title: 'Optimize Query',
        description: 'Get optimization suggestions for the current query',
        category: 'query',
        icon: '$(rocket)',
        when: 'editorLangId == sql',
        tooltip: 'Get optimization suggestions for better query performance'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                return {
                    success: false,
                    message: 'No active editor found',
                    showNotification: true
                };
            }
            
            const query = this.getQueryToOptimize(editor);
            if (!query.trim()) {
                return {
                    success: false,
                    message: 'No query selected or found',
                    showNotification: true
                };
            }
            
            this.logInfo('Analyzing query for optimization opportunities...');
            this.updateStatusBar('$(sync~spin) Analyzing query...');
            
            return await this.showProgress('Analyzing Query', async (progress) => {
                progress.report({ message: 'Analyzing query structure...' });
                  // Get optimization suggestions
                const { SqlUtils } = await import('../utils/sql-utils.js');
                const suggestions = SqlUtils.analyzeForOptimization(query);
                
                progress.report({ message: 'Generating recommendations...', increment: 70 });
                
                if (suggestions.length === 0) {
                    this.updateStatusBar('$(check) No optimizations needed', 3000);
                    
                    return {
                        success: true,
                        message: 'No optimization suggestions found - query looks good!',
                        showNotification: true,
                        showInOutput: true
                    };
                } else {
                    this.updateStatusBar(`$(lightbulb) ${suggestions.length} suggestions found`, 5000);
                    
                    // Show optimization suggestions
                    await this.showOptimizationSuggestions(suggestions, query);
                    
                    return {
                        success: true,
                        message: `Found ${suggestions.length} optimization suggestions`,
                        data: { suggestions, query },
                        showInOutput: true
                    };
                }
            });
        } catch (error) {
            this.updateStatusBar('$(error) Analysis failed', 5000);
            this.logError('Query optimization analysis failed', error as Error);
            
            return {
                success: false,
                message: `Query optimization failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private getQueryToOptimize(editor: vscode.TextEditor): string {
        const selection = editor.selection;
        if (!selection.isEmpty) {
            return editor.document.getText(selection);
        }
        return editor.document.getText();
    }
    
    private async showOptimizationSuggestions(suggestions: any[], query: string): Promise<void> {
        this.context.outputChannel.appendLine('--- Query Optimization Suggestions ---');
        this.context.outputChannel.appendLine(`Query: ${query.substring(0, 100)}...`);
        this.context.outputChannel.appendLine('');
        
        suggestions.forEach((suggestion, index) => {
            this.context.outputChannel.appendLine(`${index + 1}. ${suggestion.title} (${suggestion.priority} priority)`);
            this.context.outputChannel.appendLine(`   ${suggestion.description}`);
            if (suggestion.before && suggestion.after) {
                this.context.outputChannel.appendLine(`   Before: ${suggestion.before}`);
                this.context.outputChannel.appendLine(`   After:  ${suggestion.after}`);
            }
            this.context.outputChannel.appendLine(`   Impact: ${suggestion.impact}`);
            this.context.outputChannel.appendLine('');
        });
    }
}
