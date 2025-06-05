/**
 * Schema Exploration Commands
 * Commands for exploring and managing database schema
 */

import * as vscode from 'vscode';
import { BaseCommand, CommandContext, CommandMetadata, CommandResult } from './command-registry';

export class RefreshSchemaCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.refreshSchema',
        title: 'Refresh Schema',
        description: 'Refresh the database schema information',
        category: 'schema',
        icon: '$(refresh)',
        when: 'redshift.connected',
        tooltip: 'Refresh the schema tree to show latest changes'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            this.logInfo('Refreshing schema information...');
            this.updateStatusBar('$(sync~spin) Refreshing schema...');
            
            return await this.showProgress('Refreshing Schema', async (progress) => {
                progress.report({ message: 'Loading schemas...' });
                
                // Refresh schema information
                const schemaData = await this.loadSchemaData();
                
                progress.report({ message: 'Updating schema tree...', increment: 70 });
                
                // Update the schema tree view
                await vscode.commands.executeCommand('redshift.updateSchemaTree', schemaData);
                
                this.updateStatusBar('$(check) Schema refreshed', 3000);
                
                return {
                    success: true,
                    message: `Schema refreshed - found ${schemaData.schemas.length} schemas`,
                    data: schemaData,
                    showNotification: true,
                    showInOutput: true
                };
            });
        } catch (error) {
            this.updateStatusBar('$(error) Schema refresh failed', 5000);
            this.logError('Schema refresh failed', error as Error);
            
            return {
                success: false,
                message: `Schema refresh failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private async loadSchemaData(): Promise<any> {
        // This would integrate with your SchemaExplorer
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock schema data
        return {
            schemas: [
                {
                    name: 'public',
                    tables: [
                        { name: 'users', type: 'table', columns: 5 },
                        { name: 'orders', type: 'table', columns: 8 },
                        { name: 'products', type: 'table', columns: 6 }
                    ],
                    views: [
                        { name: 'user_summary', type: 'view', columns: 3 }
                    ]
                },
                {
                    name: 'analytics',
                    tables: [
                        { name: 'events', type: 'table', columns: 12 },
                        { name: 'metrics', type: 'table', columns: 7 }
                    ],
                    views: []
                }
            ]
        };
    }
}

export class ExploreTableCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.exploreTable',
        title: 'Explore Table',
        description: 'Explore table structure and data',
        category: 'schema',
        icon: '$(table)',
        when: 'redshift.connected',
        tooltip: 'Explore the selected table structure and preview data'
    };
    
    async execute(tableName?: string): Promise<CommandResult> {
        try {
            let selectedTable = tableName;
            
            if (!selectedTable) {
                selectedTable = await this.selectTable();
                if (!selectedTable) {
                    return {
                        success: false,
                        message: 'No table selected',
                        showNotification: true
                    };
                }
            }
            
            this.logInfo(`Exploring table: ${selectedTable}`);
            this.updateStatusBar(`$(sync~spin) Exploring ${selectedTable}...`);
            
            return await this.showProgress('Exploring Table', async (progress) => {
                progress.report({ message: 'Loading table structure...' });
                
                const tableInfo = await this.getTableInfo(selectedTable);
                
                progress.report({ message: 'Loading sample data...', increment: 50 });
                
                const sampleData = await this.getSampleData(selectedTable);
                
                progress.report({ message: 'Generating report...', increment: 80 });
                
                // Show table exploration results
                await this.showTableExploration(tableInfo, sampleData);
                
                this.updateStatusBar(`$(check) Explored ${selectedTable}`, 3000);
                
                return {
                    success: true,
                    message: `Table ${selectedTable} explored successfully`,
                    data: { tableInfo, sampleData },
                    showInOutput: true
                };
            });
        } catch (error) {
            this.updateStatusBar('$(error) Table exploration failed', 5000);
            this.logError('Table exploration failed', error as Error);
            
            return {
                success: false,
                message: `Table exploration failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private async selectTable(): Promise<string | undefined> {
        // Get available tables
        const tables = await this.getAvailableTables();
        
        const items = tables.map(table => ({
            label: table.name,
            description: `${table.schema}.${table.name}`,
            detail: `${table.type} - ${table.columns} columns`,
            table: `${table.schema}.${table.name}`
        }));
        
        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: 'Select a table to explore',
            canPickMany: false
        });
        
        return selected?.table;
    }
    
    private async getAvailableTables(): Promise<any[]> {
        // This would get tables from your schema explorer
        return [
            { schema: 'public', name: 'users', type: 'table', columns: 5 },
            { schema: 'public', name: 'orders', type: 'table', columns: 8 },
            { schema: 'public', name: 'products', type: 'table', columns: 6 },
            { schema: 'analytics', name: 'events', type: 'table', columns: 12 }
        ];
    }
    
    private async getTableInfo(tableName: string): Promise<any> {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock table info
        return {
            name: tableName,
            schema: tableName.split('.')[0] || 'public',
            columns: [
                { name: 'id', type: 'INTEGER', nullable: false, primary: true },
                { name: 'name', type: 'VARCHAR(255)', nullable: false, primary: false },
                { name: 'email', type: 'VARCHAR(255)', nullable: true, primary: false },
                { name: 'created_at', type: 'TIMESTAMP', nullable: false, primary: false }
            ],
            indexes: [
                { name: 'pk_users', type: 'PRIMARY KEY', columns: ['id'] },
                { name: 'idx_users_email', type: 'INDEX', columns: ['email'] }
            ],
            rowCount: 15420,
            sizeBytes: 2048576,
            distKey: 'id',
            sortKeys: ['created_at']
        };
    }
    
    private async getSampleData(tableName: string): Promise<any> {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Mock sample data
        return {
            rows: [
                { id: 1, name: 'John Doe', email: 'john@example.com', created_at: '2024-01-15 10:30:00' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', created_at: '2024-01-16 14:22:00' },
                { id: 3, name: 'Bob Johnson', email: 'bob@example.com', created_at: '2024-01-17 09:15:00' }
            ],
            totalRows: 3,
            sampleSize: 100
        };
    }
    
    private async showTableExploration(tableInfo: any, sampleData: any): Promise<void> {
        this.context.outputChannel.appendLine('--- Table Exploration ---');
        this.context.outputChannel.appendLine(`Table: ${tableInfo.name}`);
        this.context.outputChannel.appendLine(`Schema: ${tableInfo.schema}`);
        this.context.outputChannel.appendLine(`Rows: ${tableInfo.rowCount.toLocaleString()}`);
        this.context.outputChannel.appendLine(`Size: ${(tableInfo.sizeBytes / 1024 / 1024).toFixed(2)} MB`);
        this.context.outputChannel.appendLine(`Distribution Key: ${tableInfo.distKey || 'None'}`);
        this.context.outputChannel.appendLine(`Sort Keys: ${tableInfo.sortKeys?.join(', ') || 'None'}`);
        this.context.outputChannel.appendLine('');
        
        this.context.outputChannel.appendLine('Columns:');
        tableInfo.columns.forEach((col: any) => {
            const nullable = col.nullable ? 'NULL' : 'NOT NULL';
            const primary = col.primary ? 'PRIMARY KEY' : '';
            this.context.outputChannel.appendLine(`  ${col.name} ${col.type} ${nullable} ${primary}`.trim());
        });
        this.context.outputChannel.appendLine('');
        
        this.context.outputChannel.appendLine('Sample Data:');
        sampleData.rows.forEach((row: any, index: number) => {
            if (index === 0) {
                // Header
                this.context.outputChannel.appendLine(`  ${Object.keys(row).join(' | ')}`);
                this.context.outputChannel.appendLine(`  ${Object.keys(row).map(() => '---').join('-|-')}`);
            }
            this.context.outputChannel.appendLine(`  ${Object.values(row).join(' | ')}`);
        });
        this.context.outputChannel.appendLine('');
    }
}

export class GenerateSelectCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.generateSelect',
        title: 'Generate SELECT Query',
        description: 'Generate a SELECT query for the selected table',
        category: 'schema',
        icon: '$(code)',
        when: 'redshift.connected',
        tooltip: 'Generate a SELECT query for the selected table'
    };
    
    async execute(tableName?: string): Promise<CommandResult> {
        try {
            let selectedTable = tableName;
            
            if (!selectedTable) {
                selectedTable = await this.selectTable();
                if (!selectedTable) {
                    return {
                        success: false,
                        message: 'No table selected'
                    };
                }
            }
            
            this.logInfo(`Generating SELECT query for: ${selectedTable}`);
            
            // Get table structure
            const tableInfo = await this.getTableInfo(selectedTable);
            
            // Generate SELECT query
            const selectQuery = this.buildSelectQuery(tableInfo);
            
            // Insert query into active editor or create new file
            await this.insertQuery(selectQuery);
            
            this.updateStatusBar('$(check) SELECT query generated', 3000);
            
            return {
                success: true,
                message: `SELECT query generated for ${selectedTable}`,
                data: { query: selectQuery, table: selectedTable },
                showNotification: true,
                showInOutput: true
            };
        } catch (error) {
            this.logError('SELECT query generation failed', error as Error);
            
            return {
                success: false,
                message: `Query generation failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private async selectTable(): Promise<string | undefined> {
        const tables = await this.getAvailableTables();
        
        const items = tables.map(table => ({
            label: table.name,
            description: `${table.schema}.${table.name}`,
            detail: `${table.type} - ${table.columns} columns`,
            table: `${table.schema}.${table.name}`
        }));
        
        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: 'Select a table for SELECT query generation',
            canPickMany: false
        });
        
        return selected?.table;
    }
    
    private async getAvailableTables(): Promise<any[]> {
        return [
            { schema: 'public', name: 'users', type: 'table', columns: 5 },
            { schema: 'public', name: 'orders', type: 'table', columns: 8 },
            { schema: 'public', name: 'products', type: 'table', columns: 6 }
        ];
    }
    
    private async getTableInfo(tableName: string): Promise<any> {
        // This would get real table info
        return {
            name: tableName,
            columns: [
                { name: 'id', type: 'INTEGER' },
                { name: 'name', type: 'VARCHAR(255)' },
                { name: 'email', type: 'VARCHAR(255)' },
                { name: 'created_at', type: 'TIMESTAMP' }
            ]
        };
    }
    
    private buildSelectQuery(tableInfo: any): string {
        const columns = tableInfo.columns.map((col: any) => `    ${col.name}`).join(',\n');
        
        return `SELECT\n${columns}\nFROM ${tableInfo.name}\nLIMIT 100;`;
    }
    
    private async insertQuery(query: string): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        
        if (editor && editor.document.languageId === 'sql') {
            // Insert at cursor position
            const position = editor.selection.active;
            await editor.edit(editBuilder => {
                editBuilder.insert(position, '\n' + query + '\n');
            });
        } else {
            // Create new SQL file
            const document = await vscode.workspace.openTextDocument({
                content: query,
                language: 'sql'
            });
            await vscode.window.showTextDocument(document);
        }
    }
}

export class ExportSchemaCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.exportSchema',
        title: 'Export Schema',
        description: 'Export database schema to documentation',
        category: 'schema',
        icon: '$(export)',
        when: 'redshift.connected',
        tooltip: 'Export the database schema to a documentation file'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            this.logInfo('Exporting schema documentation...');
            this.updateStatusBar('$(sync~spin) Exporting schema...');
            
            return await this.showProgress('Exporting Schema', async (progress) => {
                progress.report({ message: 'Loading schema information...' });
                
                const schemaData = await this.loadFullSchemaData();
                
                progress.report({ message: 'Generating documentation...', increment: 50 });
                
                const documentation = await this.generateSchemaDocumentation(schemaData);
                
                progress.report({ message: 'Saving file...', increment: 80 });
                
                const filePath = await this.saveDocumentation(documentation);
                
                this.updateStatusBar('$(check) Schema exported', 3000);
                
                return {
                    success: true,
                    message: `Schema exported to ${filePath}`,
                    data: { filePath, documentation },
                    showNotification: true,
                    showInOutput: true
                };
            });
        } catch (error) {
            this.updateStatusBar('$(error) Schema export failed', 5000);
            this.logError('Schema export failed', error as Error);
            
            return {
                success: false,
                message: `Schema export failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private async loadFullSchemaData(): Promise<any> {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return {
            database: 'development',
            schemas: [
                {
                    name: 'public',
                    tables: [
                        {
                            name: 'users',
                            columns: [
                                { name: 'id', type: 'INTEGER', nullable: false, primary: true },
                                { name: 'name', type: 'VARCHAR(255)', nullable: false },
                                { name: 'email', type: 'VARCHAR(255)', nullable: true }
                            ]
                        }
                    ]
                }
            ]
        };
    }
    
    private async generateSchemaDocumentation(schemaData: any): Promise<string> {
        let doc = `# Database Schema Documentation\n\n`;
        doc += `**Database:** ${schemaData.database}\n`;
        doc += `**Generated:** ${new Date().toISOString()}\n\n`;
        
        schemaData.schemas.forEach((schema: any) => {
            doc += `## Schema: ${schema.name}\n\n`;
            
            schema.tables.forEach((table: any) => {
                doc += `### Table: ${table.name}\n\n`;
                doc += `| Column | Type | Nullable | Primary Key |\n`;
                doc += `|--------|------|----------|-------------|\n`;
                
                table.columns.forEach((col: any) => {
                    doc += `| ${col.name} | ${col.type} | ${col.nullable ? 'Yes' : 'No'} | ${col.primary ? 'Yes' : 'No'} |\n`;
                });
                
                doc += `\n`;
            });
        });
        
        return doc;
    }
    
    private async saveDocumentation(documentation: string): Promise<string> {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder found');
        }
        
        const fileName = `schema-documentation-${Date.now()}.md`;
        const filePath = vscode.Uri.joinPath(workspaceFolder.uri, fileName);
        
        await vscode.workspace.fs.writeFile(filePath, Buffer.from(documentation, 'utf8'));
        
        // Open the generated file
        const document = await vscode.workspace.openTextDocument(filePath);
        await vscode.window.showTextDocument(document);
        
        return filePath.fsPath;
    }
}
