/**
 * Result Formatter
 * Provides advanced formatting and export capabilities for query results
 */

import * as vscode from 'vscode';
import { QueryResult, ColumnInfo } from './query-executor';

export interface FormatOptions {
    format: 'table' | 'json' | 'csv' | 'markdown' | 'excel';
    maxRowsPreview?: number;
    includeHeaders?: boolean;
    dateFormat?: string;
    numberFormat?: {
        decimals?: number;
        thousandsSeparator?: string;
        decimalSeparator?: string;
    };
    nullDisplayValue?: string;
}

export interface ExportOptions extends FormatOptions {
    filename?: string;
    includeMetadata?: boolean;
    includeStatistics?: boolean;
    chunkSize?: number; // For large exports
}

export interface FormattedResult {
    content: string;
    metadata?: {
        rowCount: number;
        columnCount: number;
        executionTime: number;
        formattedAt: Date;
    };
    preview?: string; // Truncated preview for large results
    downloadUrl?: string; // For file downloads
}

export class ResultFormatter {
    private maxPreviewRows = 100;
    private maxColumnWidth = 50;

    constructor(private context: vscode.ExtensionContext) {}

    /**
     * Format query results for display
     */
    async formatResult(
        result: QueryResult, 
        options: FormatOptions = { format: 'table' }
    ): Promise<FormattedResult> {
        switch (options.format) {
            case 'table':
                return this.formatAsTable(result, options);
            case 'json':
                return this.formatAsJSON(result, options);
            case 'csv':
                return this.formatAsCSV(result, options);
            case 'markdown':
                return this.formatAsMarkdown(result, options);
            case 'excel':
                return this.formatAsExcel(result, options);
            default:
                throw new Error(`Unsupported format: ${options.format}`);
        }
    }

    /**
     * Export query results to file
     */
    async exportResult(
        result: QueryResult, 
        options: ExportOptions
    ): Promise<{ success: boolean; filePath?: string; error?: string }> {
        try {
            const formatted = await this.formatResult(result, options);
            
            if (!options.filename) {
                options.filename = this.generateFilename(options.format);
            }            // Get save location from user (skip in test mode)
            let saveUri: vscode.Uri | undefined;
            if (this.context.extensionMode === vscode.ExtensionMode.Test) {
                // In test mode, create a dummy URI to avoid dialog
                saveUri = vscode.Uri.file(`test-export.${options.format}`);
            } else {
                saveUri = await vscode.window.showSaveDialog({
                    defaultUri: vscode.Uri.file(options.filename),
                    filters: this.getFileFilters(options.format)
                });
            }

            if (!saveUri) {
                return { success: false, error: 'Export cancelled by user' };
            }

            // Write file
            const content = this.addExportMetadata(formatted.content, result, options);
            await vscode.workspace.fs.writeFile(saveUri, Buffer.from(content, 'utf8'));

            return { success: true, filePath: saveUri.fsPath };

        } catch (error) {
            return { 
                success: false, 
                error: error instanceof Error ? error.message : String(error) 
            };
        }
    }

    /**
     * Format result as ASCII table
     */
    private formatAsTable(result: QueryResult, options: FormatOptions): FormattedResult {
        if (result.data.length === 0) {
            return {
                content: 'No results returned.',
                metadata: this.createMetadata(result)
            };
        }

        const headers = result.columns.map(col => col.name);
        const maxRowsToShow = Math.min(
            result.data.length, 
            options.maxRowsPreview || this.maxPreviewRows
        );

        // Calculate column widths
        const columnWidths = this.calculateColumnWidths(result, headers);

        // Build table
        let table = '';
        
        // Header row
        if (options.includeHeaders !== false) {
            table += this.buildTableRow(headers, columnWidths);
            table += this.buildSeparatorRow(columnWidths);
        }

        // Data rows
        for (let i = 0; i < maxRowsToShow; i++) {
            const formattedRow = result.data[i].map((value, colIndex) => 
                this.formatCellValue(value, result.columns[colIndex], options)
            );
            table += this.buildTableRow(formattedRow, columnWidths);
        }

        // Add truncation notice if needed
        if (result.data.length > maxRowsToShow) {
            table += `\n... and ${result.data.length - maxRowsToShow} more rows\n`;
        }

        return {
            content: table,
            metadata: this.createMetadata(result),
            preview: maxRowsToShow < result.data.length ? table : undefined
        };
    }

    /**
     * Format result as JSON
     */
    private formatAsJSON(result: QueryResult, options: FormatOptions): FormattedResult {
        const maxRowsToShow = Math.min(
            result.data.length, 
            options.maxRowsPreview || this.maxPreviewRows
        );

        // Convert to objects with column names as keys
        const jsonData = result.data.slice(0, maxRowsToShow).map(row => {
            const obj: any = {};
            row.forEach((value, index) => {
                const columnName = result.columns[index].name;
                obj[columnName] = this.formatCellValue(value, result.columns[index], options);
            });
            return obj;
        });

        const content = JSON.stringify(jsonData, null, 2);

        return {
            content,
            metadata: this.createMetadata(result),
            preview: maxRowsToShow < result.data.length ? content : undefined
        };
    }

    /**
     * Format result as CSV
     */
    private formatAsCSV(result: QueryResult, options: FormatOptions): FormattedResult {
        let csv = '';

        // Headers
        if (options.includeHeaders !== false) {
            csv += result.columns.map(col => this.escapeCsvValue(col.name)).join(',') + '\n';
        }

        // Data rows
        const maxRowsToShow = Math.min(
            result.data.length, 
            options.maxRowsPreview || result.data.length
        );

        for (let i = 0; i < maxRowsToShow; i++) {
            const formattedRow = result.data[i].map((value, colIndex) => {
                const formatted = this.formatCellValue(value, result.columns[colIndex], options);
                return this.escapeCsvValue(formatted);
            });
            csv += formattedRow.join(',') + '\n';
        }

        return {
            content: csv,
            metadata: this.createMetadata(result)
        };
    }

    /**
     * Format result as Markdown table
     */
    private formatAsMarkdown(result: QueryResult, options: FormatOptions): FormattedResult {
        if (result.data.length === 0) {
            return {
                content: '*No results returned.*',
                metadata: this.createMetadata(result)
            };
        }

        let markdown = '';
        const maxRowsToShow = Math.min(
            result.data.length, 
            options.maxRowsPreview || this.maxPreviewRows
        );

        // Headers
        if (options.includeHeaders !== false) {
            const headers = result.columns.map(col => col.name);
            markdown += '| ' + headers.join(' | ') + ' |\n';
            markdown += '|' + headers.map(() => '---').join('|') + '|\n';
        }

        // Data rows
        for (let i = 0; i < maxRowsToShow; i++) {
            const formattedRow = result.data[i].map((value, colIndex) => 
                this.formatCellValue(value, result.columns[colIndex], options)
                    .replace(/\|/g, '\\|') // Escape pipe characters
            );
            markdown += '| ' + formattedRow.join(' | ') + ' |\n';
        }

        // Add truncation notice
        if (result.data.length > maxRowsToShow) {
            markdown += `\n*... and ${result.data.length - maxRowsToShow} more rows*\n`;
        }

        return {
            content: markdown,
            metadata: this.createMetadata(result)
        };
    }

    /**
     * Format result as Excel (simplified - would need additional library for full Excel support)
     */
    private formatAsExcel(result: QueryResult, options: ExportOptions): FormattedResult {
        // For now, return CSV format with Excel-friendly formatting
        // In a full implementation, would use libraries like 'exceljs' or 'xlsx'
        const csvResult = this.formatAsCSV(result, options);
        
        return {
            ...csvResult,
            content: csvResult.content
        };
    }

    /**
     * Calculate optimal column widths for table display
     */
    private calculateColumnWidths(result: QueryResult, headers: string[]): number[] {
        const widths = headers.map(header => Math.min(header.length, this.maxColumnWidth));

        // Sample first few rows to determine width
        const sampleSize = Math.min(result.data.length, 20);
        for (let i = 0; i < sampleSize; i++) {
            result.data[i].forEach((value, colIndex) => {
                const strValue = String(value || '');
                const displayLength = Math.min(strValue.length, this.maxColumnWidth);
                widths[colIndex] = Math.max(widths[colIndex], displayLength);
            });
        }

        return widths;
    }

    /**
     * Build a table row with proper padding
     */
    private buildTableRow(values: string[], widths: number[]): string {
        const paddedValues = values.map((value, index) => {
            const truncated = value.length > this.maxColumnWidth 
                ? value.substring(0, this.maxColumnWidth - 3) + '...'
                : value;
            return truncated.padEnd(widths[index], ' ');
        });
        return '| ' + paddedValues.join(' | ') + ' |\n';
    }

    /**
     * Build table separator row
     */
    private buildSeparatorRow(widths: number[]): string {
        const separators = widths.map(width => '-'.repeat(width));
        return '|-' + separators.join('-|-') + '-|\n';
    }

    /**
     * Format individual cell value based on column type and options
     */
    private formatCellValue(value: any, column: ColumnInfo, options: FormatOptions): string {
        if (value === null || value === undefined) {
            return options.nullDisplayValue || 'NULL';
        }

        // Date formatting
        if (column.type.includes('timestamp') || column.type.includes('date')) {
            if (value instanceof Date) {
                return options.dateFormat 
                    ? this.formatDate(value, options.dateFormat)
                    : value.toISOString();
            }
        }

        // Number formatting
        if (typeof value === 'number' && options.numberFormat) {
            return this.formatNumber(value, options.numberFormat);
        }

        return String(value);
    }

    /**
     * Format date according to specified format
     */
    private formatDate(date: Date, format: string): string {
        // Simple date formatting - in a full implementation, would use a library like date-fns
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return format
            .replace('YYYY', String(year))
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    }

    /**
     * Format number with specified options
     */    private formatNumber(num: number, options: FormatOptions['numberFormat']): string {
        if (!options) {
            return String(num);
        }

        let formatted = num.toFixed(options.decimals || 0);

        if (options.thousandsSeparator) {
            const parts = formatted.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, options.thousandsSeparator);
            formatted = parts.join(options.decimalSeparator || '.');
        }

        return formatted;
    }

    /**
     * Escape CSV values
     */
    private escapeCsvValue(value: string): string {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
            return '"' + value.replace(/"/g, '""') + '"';
        }
        return value;
    }

    /**
     * Create metadata object
     */
    private createMetadata(result: QueryResult) {
        return {
            rowCount: result.rowCount,
            columnCount: result.columns.length,
            executionTime: result.executionTime,
            formattedAt: new Date()
        };
    }

    /**
     * Add export metadata to file content
     */
    private addExportMetadata(content: string, result: QueryResult, options: ExportOptions): string {
        if (!options.includeMetadata) {
            return content;
        }

        const metadata = [
            `// Exported from VS Code Redshift Extension`,
            `// Export Date: ${new Date().toISOString()}`,
            `// Rows: ${result.rowCount}`,
            `// Columns: ${result.columns.length}`,
            `// Execution Time: ${result.executionTime}ms`,
            `// Query ID: ${result.queryId || 'N/A'}`,
            ''
        ].join('\n');

        return metadata + content;
    }

    /**
     * Generate filename based on format and timestamp
     */
    private generateFilename(format: string): string {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const extension = this.getFileExtension(format);
        return `redshift-query-${timestamp}.${extension}`;
    }

    /**
     * Get file extension for format
     */
    private getFileExtension(format: string): string {
        switch (format) {
            case 'json': return 'json';
            case 'csv': return 'csv';
            case 'markdown': return 'md';
            case 'excel': return 'xlsx';
            default: return 'txt';
        }
    }

    /**
     * Get file filters for save dialog
     */
    private getFileFilters(format: string): { [name: string]: string[] } {
        switch (format) {
            case 'json':
                return { 'JSON Files': ['json'] };
            case 'csv':
                return { 'CSV Files': ['csv'] };
            case 'markdown':
                return { 'Markdown Files': ['md'] };
            case 'excel':
                return { 'Excel Files': ['xlsx'] };
            default:
                return { 'Text Files': ['txt'] };
        }
    }

    /**
     * Create a quick preview of results for display in chat
     */
    createQuickPreview(result: QueryResult, maxRows: number = 5): string {
        if (result.data.length === 0) {
            return '📋 **No results returned**';
        }

        const formatted = this.formatAsMarkdown(result, {
            format: 'markdown',
            maxRowsPreview: maxRows,
            includeHeaders: true
        });

        const stats = [
            `📊 **Query Results**`,
            `• **Rows**: ${result.rowCount.toLocaleString()}`,
            `• **Columns**: ${result.columns.length}`,
            `• **Execution Time**: ${result.executionTime}ms`,
            ''
        ].join('\n');

        return stats + formatted.content;
    }

    /**
     * Get column summary statistics
     */
    getColumnSummary(result: QueryResult): string {
        const summaries = result.columns.map(col => {
            const type = col.type;
            const nullable = col.nullable ? 'nullable' : 'not null';
            const size = col.maxLength ? ` (${col.maxLength})` : '';
            
            return `• **${col.name}**: ${type}${size} - ${nullable}`;
        });

        return [
            `📋 **Column Information**`,
            ...summaries
        ].join('\n');
    }
}
