/**
 * Schema Tree Provider
 * Provides VS Code tree view for database schema exploration
 */

import * as vscode from 'vscode';
import { SchemaExplorer, TableInfo, ColumnInfo, SchemaInfo } from '../schema/schema-explorer';

export class SchemaTreeProvider implements vscode.TreeDataProvider<SchemaTreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<SchemaTreeItem | undefined | null | void> = new vscode.EventEmitter<SchemaTreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<SchemaTreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private currentProfile?: string;
    private cache: Map<string, SchemaTreeItem[]> = new Map();

    constructor(
        private context: vscode.ExtensionContext,
        private schemaExplorer: SchemaExplorer
    ) {}

    refresh(): void {
        this.cache.clear();
        this._onDidChangeTreeData.fire();
    }

    async setConnectionProfile(profile: string): Promise<void> {
        this.currentProfile = profile;
        this.refresh();
    }

    getTreeItem(element: SchemaTreeItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: SchemaTreeItem): Promise<SchemaTreeItem[]> {
        if (!this.currentProfile) {
            return [new SchemaTreeItem('No connection selected', vscode.TreeItemCollapsibleState.None, 'info')];
        }

        try {
            if (!element) {
                // Root level - show schemas
                return await this.getSchemasForProfile();
            }

            switch (element.type) {
                case 'schema':
                    return await this.getTablesForSchema(element.contextValue!);
                case 'table':
                    return await this.getColumnsForTable(element.contextValue!);
                case 'view':
                    return await this.getColumnsForTable(element.contextValue!);
                default:
                    return [];
            }
        } catch (error) {
            console.error('Error loading schema tree:', error);
            return [new SchemaTreeItem(`Error: ${error}`, vscode.TreeItemCollapsibleState.None, 'error')];
        }
    }

    private async getSchemasForProfile(): Promise<SchemaTreeItem[]> {
        const cacheKey = `schemas_${this.currentProfile}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey)!;
        }

        const schemas = await this.schemaExplorer.getSchemas();
        const items = schemas.map(schema => 
            new SchemaTreeItem(
                schema.name,
                vscode.TreeItemCollapsibleState.Collapsed,
                'schema',
                schema.name,
                {
                    command: 'redshift.showSchemaInfo',
                    title: 'Show Schema Info',
                    arguments: [schema]
                }
            )
        );

        this.cache.set(cacheKey, items);
        return items;
    }

    private async getTablesForSchema(schemaName: string): Promise<SchemaTreeItem[]> {
        const cacheKey = `tables_${this.currentProfile}_${schemaName}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey)!;
        }

        const tables = await this.schemaExplorer.getTables(schemaName);
        const views = await this.schemaExplorer.getViews(schemaName);        const items: SchemaTreeItem[] = [
            ...tables.map(table => 
                new SchemaTreeItem(
                    `${table.name} (${table.statistics.rowCount?.toLocaleString() || '?'} rows)`,
                    vscode.TreeItemCollapsibleState.Collapsed,
                    'table',
                    `${schemaName}.${table.name}`,
                    {
                        command: 'redshift.showTableInfo',
                        title: 'Show Table Info',
                        arguments: [table]
                    }
                )
            ),
            ...views.map(view => 
                new SchemaTreeItem(
                    view.name,
                    vscode.TreeItemCollapsibleState.Collapsed,
                    'view',
                    `${schemaName}.${view.name}`,
                    {
                        command: 'redshift.showViewInfo',
                        title: 'Show View Info',
                        arguments: [view]
                    }
                )
            )
        ];

        // Sort tables first, then views, both alphabetically
        items.sort((a, b) => {
            if (a.type === b.type) {
                return a.label!.toString().localeCompare(b.label!.toString());
            }
            return a.type === 'table' ? -1 : 1;
        });

        this.cache.set(cacheKey, items);
        return items;
    }

    private async getColumnsForTable(tableName: string): Promise<SchemaTreeItem[]> {
        const cacheKey = `columns_${this.currentProfile}_${tableName}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey)!;
        }

        const [schemaName, tableNameOnly] = tableName.split('.');
        const columns = await this.schemaExplorer.getColumns(schemaName, tableNameOnly);

        const items = columns.map(column => {
            const nullable = column.nullable ? '' : ' NOT NULL';
            const label = `${column.name}: ${column.type}${nullable}`;
            
            return new SchemaTreeItem(
                label,
                vscode.TreeItemCollapsibleState.None,
                'column',
                `${tableName}.${column.name}`,
                {
                    command: 'redshift.showColumnInfo',
                    title: 'Show Column Info',
                    arguments: [column]
                }
            );
        });

        this.cache.set(cacheKey, items);
        return items;
    }
}

export class SchemaTreeItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly type: 'schema' | 'table' | 'view' | 'column' | 'info' | 'error',
        public readonly contextValue?: string,
        command?: vscode.Command
    ) {
        super(label, collapsibleState);

        this.command = command;
        this.tooltip = this.getTooltip();
        this.iconPath = this.getIcon();
    }

    private getTooltip(): string {
        switch (this.type) {
            case 'schema':
                return `Schema: ${this.label}`;
            case 'table':
                return `Table: ${this.contextValue}`;
            case 'view':
                return `View: ${this.contextValue}`;
            case 'column':
                return `Column: ${this.label}`;
            default:
                return this.label;
        }
    }

    private getIcon(): vscode.ThemeIcon {
        switch (this.type) {
            case 'schema':
                return new vscode.ThemeIcon('database');
            case 'table':
                return new vscode.ThemeIcon('table');
            case 'view':
                return new vscode.ThemeIcon('eye');
            case 'column':
                return new vscode.ThemeIcon('symbol-field');
            case 'error':
                return new vscode.ThemeIcon('error');
            default:
                return new vscode.ThemeIcon('info');
        }
    }
}

/**
 * Query History Tree Provider
 */
export class QueryHistoryTreeProvider implements vscode.TreeDataProvider<QueryHistoryTreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<QueryHistoryTreeItem | undefined | null | void> = new vscode.EventEmitter<QueryHistoryTreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<QueryHistoryTreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    constructor(
        private context: vscode.ExtensionContext,
        private historyManager: any // Will be typed when integrated
    ) {}

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: QueryHistoryTreeItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: QueryHistoryTreeItem): Promise<QueryHistoryTreeItem[]> {
        try {
            if (!element) {
                // Root level - show categories
                return [
                    new QueryHistoryTreeItem(
                        'Recent Queries',
                        vscode.TreeItemCollapsibleState.Collapsed,
                        'category',
                        'recent'
                    ),
                    new QueryHistoryTreeItem(
                        'Favorites',
                        vscode.TreeItemCollapsibleState.Collapsed,
                        'category',
                        'favorites'
                    ),
                    new QueryHistoryTreeItem(
                        'Failed Queries',
                        vscode.TreeItemCollapsibleState.Collapsed,
                        'category',
                        'failed'
                    )
                ];
            }

            switch (element.contextValue) {
                case 'recent':
                    return await this.getRecentQueries();
                case 'favorites':
                    return await this.getFavoriteQueries();
                case 'failed':
                    return await this.getFailedQueries();
                default:
                    return [];
            }
        } catch (error) {
            console.error('Error loading query history:', error);
            return [new QueryHistoryTreeItem('Error loading history', vscode.TreeItemCollapsibleState.None, 'error')];
        }
    }

    private async getRecentQueries(): Promise<QueryHistoryTreeItem[]> {
        const recent = await this.historyManager.getRecentQueries(20);
        return recent.map((entry: any) => 
            new QueryHistoryTreeItem(
                this.formatQueryLabel(entry),
                vscode.TreeItemCollapsibleState.None,
                'query',
                entry.id,
                {
                    command: 'redshift.openQueryFromHistory',
                    title: 'Open Query',
                    arguments: [entry]
                }
            )
        );
    }

    private async getFavoriteQueries(): Promise<QueryHistoryTreeItem[]> {
        const favorites = await this.historyManager.getFavoriteQueries();
        return favorites.map((entry: any) => 
            new QueryHistoryTreeItem(
                this.formatQueryLabel(entry),
                vscode.TreeItemCollapsibleState.None,
                'favorite',
                entry.id,
                {
                    command: 'redshift.openQueryFromHistory',
                    title: 'Open Query',
                    arguments: [entry]
                }
            )
        );
    }

    private async getFailedQueries(): Promise<QueryHistoryTreeItem[]> {
        const failed = await this.historyManager.searchHistory({ status: 'error', limit: 20 });
        return failed.map((entry: any) => 
            new QueryHistoryTreeItem(
                this.formatQueryLabel(entry),
                vscode.TreeItemCollapsibleState.None,
                'failed',
                entry.id,
                {
                    command: 'redshift.openQueryFromHistory',
                    title: 'Open Query',
                    arguments: [entry]
                }
            )
        );
    }

    private formatQueryLabel(entry: any): string {
        const preview = entry.sql.substring(0, 50).replace(/\s+/g, ' ').trim();
        const time = new Date(entry.timestamp).toLocaleString();
        return `${preview}... (${time})`;
    }
}

export class QueryHistoryTreeItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly type: 'category' | 'query' | 'favorite' | 'failed' | 'error',
        public readonly contextValue?: string,
        command?: vscode.Command
    ) {
        super(label, collapsibleState);

        this.command = command;
        this.tooltip = this.getTooltip();
        this.iconPath = this.getIcon();
    }

    private getTooltip(): string {
        switch (this.type) {
            case 'query':
                return `Query: ${this.label}`;
            case 'favorite':
                return `Favorite Query: ${this.label}`;
            case 'failed':
                return `Failed Query: ${this.label}`;
            default:
                return this.label;
        }
    }

    private getIcon(): vscode.ThemeIcon {
        switch (this.type) {
            case 'category':
                return new vscode.ThemeIcon('folder');
            case 'query':
                return new vscode.ThemeIcon('file-text');
            case 'favorite':
                return new vscode.ThemeIcon('star-full');
            case 'failed':
                return new vscode.ThemeIcon('error');
            default:
                return new vscode.ThemeIcon('info');
        }
    }
}
