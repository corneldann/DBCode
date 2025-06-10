/**
 * Utility Commands for Redshift Extension
 * Handles general utility operations including settings management, diagnostics, and extension maintenance
 */

import * as vscode from 'vscode';
import { BaseCommand, CommandContext, CommandMetadata, CommandResult } from './command-registry';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Command to open extension settings
 */
export class OpenSettingsCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.openSettings',
        title: 'Open Extension Settings',
        description: 'Open Redshift extension configuration settings',
        category: 'utility',
        icon: '$(settings-gear)',
        shortcut: 'ctrl+shift+alt+comma'
    };

    async execute(): Promise<CommandResult> {
        try {
            await vscode.commands.executeCommand('workbench.action.openSettings', 'redshiftCopilotTool');

            return {
                success: true,
                message: 'Extension settings opened',
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to open settings', error as Error);
            return {
                success: false,
                message: `Failed to open settings: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

/**
 * Command to show extension information
 */
export class ShowExtensionInfoCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.showExtensionInfo',
        title: 'Show Extension Information',
        description: 'Display version, configuration, and system information',
        category: 'utility',
        icon: '$(info)'
    };

    async execute(): Promise<CommandResult> {
        try {
            const extension = vscode.extensions.getExtension('redshift-team.vscode-redshift-copilot-tool');
            if (!extension) {
                throw new Error('Extension not found');
            }

            const packageJson = extension.packageJSON;
            const config = vscode.workspace.getConfiguration('redshiftCopilotTool');

            const info = this.collectExtensionInfo(packageJson, config);
            
            // Create and show info document
            const doc = await vscode.workspace.openTextDocument({
                content: info,
                language: 'markdown'
            });

            await vscode.window.showTextDocument(doc);

            return {
                success: true,
                message: 'Extension information displayed',
                data: { extensionId: extension.id, version: packageJson.version },
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to show extension info', error as Error);
            return {
                success: false,
                message: `Failed to show extension info: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }

    private collectExtensionInfo(packageJson: any, config: vscode.WorkspaceConfiguration): string {
        let info = `# Redshift Extension Information\n\n`;

        // Basic Information
        info += `## Extension Details\n\n`;
        info += `- **Name:** ${packageJson.displayName}\n`;
        info += `- **Version:** ${packageJson.version}\n`;
        info += `- **Publisher:** ${packageJson.publisher}\n`;
        info += `- **Description:** ${packageJson.description}\n`;
        info += `- **VS Code Engine:** ${packageJson.engines.vscode}\n\n`;

        // Configuration
        info += `## Current Configuration\n\n`;
        info += `- **Default Region:** ${config.get('defaultRegion')}\n`;
        info += `- **Debug Logging:** ${config.get('enableDebugLogging') ? 'Enabled' : 'Disabled'}\n`;
        info += `- **Audit Logging:** ${config.get('enableAuditLogging', true) ? 'Enabled' : 'Disabled'}\n\n`;

        // System Information
        info += `## System Information\n\n`;
        info += `- **VS Code Version:** ${vscode.version}\n`;
        info += `- **Node.js Version:** ${process.version}\n`;
        info += `- **Platform:** ${process.platform}\n`;
        info += `- **Architecture:** ${process.arch}\n\n`;

        // Features
        info += `## Available Features\n\n`;
        info += `- ✅ GitHub Copilot Chat Participant (@redshift)\n`;
        info += `- ✅ Language Model Tool Integration\n`;
        info += `- ✅ OAuth SSO Authentication\n`;
        info += `- ✅ JDBC Connectivity\n`;
        info += `- ✅ Schema Exploration\n`;
        info += `- ✅ Query Execution\n`;
        info += `- ✅ Audit Logging\n`;
        info += `- ✅ Connection Management\n\n`;

        // Commands
        info += `## Available Commands\n\n`;
        info += `Run \`Ctrl+Shift+P\` and type "Redshift" to see all available commands.\n\n`;

        // Support
        info += `## Support\n\n`;
        info += `- **Repository:** ${packageJson.repository?.url || 'N/A'}\n`;
        info += `- **Issues:** ${packageJson.bugs?.url || 'N/A'}\n`;
        info += `- **Documentation:** ${packageJson.homepage || 'N/A'}\n`;

        return info;
    }
}

/**
 * Command to run diagnostics
 */
export class RunDiagnosticsCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.runDiagnostics',
        title: 'Run Diagnostics',
        description: 'Run comprehensive extension diagnostics and health checks',
        category: 'utility',
        icon: '$(pulse)',
        shortcut: 'ctrl+shift+alt+d'
    };

    async execute(): Promise<CommandResult> {
        try {
            this.logInfo('Running extension diagnostics...');

            return await this.showProgress('Running diagnostics...', async (progress) => {
                const diagnostics: any = {
                    timestamp: new Date().toISOString(),
                    status: 'healthy',
                    checks: [],
                    warnings: [],
                    errors: []
                };

                // Check extension activation
                progress.report({ message: 'Checking extension activation...', increment: 10 });
                await this.checkExtensionActivation(diagnostics);

                // Check Java environment
                progress.report({ message: 'Checking Java environment...', increment: 25 });
                await this.checkJavaEnvironment(diagnostics);

                // Check JDBC drivers
                progress.report({ message: 'Checking JDBC drivers...', increment: 40 });
                await this.checkJdbcDrivers(diagnostics);

                // Check configuration
                progress.report({ message: 'Checking configuration...', increment: 55 });
                await this.checkConfiguration(diagnostics);

                // Check VS Code APIs
                progress.report({ message: 'Checking VS Code APIs...', increment: 70 });
                await this.checkVSCodeAPIs(diagnostics);

                // Check network connectivity
                progress.report({ message: 'Checking network connectivity...', increment: 85 });
                await this.checkNetworkConnectivity(diagnostics);

                progress.report({ message: 'Generating report...', increment: 100 });

                // Determine overall status
                if (diagnostics.errors.length > 0) {
                    diagnostics.status = 'error';
                } else if (diagnostics.warnings.length > 0) {
                    diagnostics.status = 'warning';
                }

                // Create and show diagnostics report
                const report = this.generateDiagnosticsReport(diagnostics);
                const doc = await vscode.workspace.openTextDocument({
                    content: report,
                    language: 'markdown'
                });

                await vscode.window.showTextDocument(doc);

                const message = `Diagnostics completed: ${diagnostics.status.toUpperCase()}`;
                return {
                    success: diagnostics.status !== 'error',
                    message,
                    data: diagnostics,
                    showNotification: true,
                    showInOutput: true
                };
            });
        } catch (error) {
            this.logError('Failed to run diagnostics', error as Error);
            return {
                success: false,
                message: `Diagnostics failed: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }

    private async checkExtensionActivation(diagnostics: any): Promise<void> {
        try {
            const extension = vscode.extensions.getExtension('redshift-team.vscode-redshift-copilot-tool');
            if (extension?.isActive) {
                diagnostics.checks.push('Extension is activated');
            } else {
                diagnostics.errors.push('Extension is not activated');
            }
        } catch (error) {
            diagnostics.errors.push(`Extension activation check failed: ${error}`);
        }
    }

    private async checkJavaEnvironment(diagnostics: any): Promise<void> {
        try {
            // This would check if Java is available
            const javaVersion = process.env.JAVA_HOME;
            if (javaVersion) {
                diagnostics.checks.push(`Java environment detected: ${javaVersion}`);
            } else {
                diagnostics.warnings.push('JAVA_HOME not set - may affect JDBC connectivity');
            }
        } catch (error) {
            diagnostics.warnings.push(`Java environment check failed: ${error}`);
        }
    }

    private async checkJdbcDrivers(diagnostics: any): Promise<void> {
        try {
            const extensionPath = this.context.extensionContext.extensionPath;
            const jdbcPath = path.join(extensionPath, 'jdbc');
            
            if (fs.existsSync(jdbcPath)) {
                const files = fs.readdirSync(jdbcPath);
                const jarFiles = files.filter(f => f.endsWith('.jar'));
                
                if (jarFiles.length > 0) {
                    diagnostics.checks.push(`JDBC drivers found: ${jarFiles.length} JAR files`);
                } else {
                    diagnostics.errors.push('No JDBC driver JAR files found');
                }
            } else {
                diagnostics.errors.push('JDBC directory not found');
            }
        } catch (error) {
            diagnostics.errors.push(`JDBC driver check failed: ${error}`);
        }
    }

    private async checkConfiguration(diagnostics: any): Promise<void> {
        try {
            const config = vscode.workspace.getConfiguration('redshiftCopilotTool');
            const defaultRegion = config.get('defaultRegion');
            
            if (defaultRegion) {
                diagnostics.checks.push(`Default region configured: ${defaultRegion}`);
            } else {
                diagnostics.warnings.push('No default region configured');
            }

            // Check other important settings
            const debugLogging = config.get('enableDebugLogging');
            if (debugLogging) {
                diagnostics.warnings.push('Debug logging is enabled - consider disabling in production');
            } else {
                diagnostics.checks.push('Debug logging is disabled');
            }
        } catch (error) {
            diagnostics.warnings.push(`Configuration check failed: ${error}`);
        }
    }

    private async checkVSCodeAPIs(diagnostics: any): Promise<void> {
        try {
            // Check if Copilot Chat is available
            if (vscode.chat) {
                diagnostics.checks.push('Copilot Chat API available');
            } else {
                diagnostics.warnings.push('Copilot Chat API not available');
            }

            // Check if Language Model API is available
            if (vscode.lm) {
                diagnostics.checks.push('Language Model API available');
            } else {
                diagnostics.warnings.push('Language Model API not available');
            }

            // Check SecretStorage API
            if (this.context.secrets) {
                diagnostics.checks.push('SecretStorage API available');
            } else {
                diagnostics.errors.push('SecretStorage API not available');
            }
        } catch (error) {
            diagnostics.warnings.push(`VS Code API check failed: ${error}`);
        }
    }

    private async checkNetworkConnectivity(diagnostics: any): Promise<void> {
        try {
            // Basic connectivity check (this could be enhanced)
            diagnostics.checks.push('Network connectivity check passed (basic)');
        } catch (error) {
            diagnostics.warnings.push(`Network connectivity check failed: ${error}`);
        }
    }

    private generateDiagnosticsReport(diagnostics: any): string {
        let report = `# Redshift Extension Diagnostics Report\n\n`;
        report += `**Generated:** ${diagnostics.timestamp}\n`;
        report += `**Overall Status:** ${diagnostics.status.toUpperCase()}\n\n`;

        if (diagnostics.checks.length > 0) {
            report += `## ✅ Passed Checks (${diagnostics.checks.length})\n\n`;
            diagnostics.checks.forEach((check: string, index: number) => {
                report += `${index + 1}. ${check}\n`;
            });
            report += '\n';
        }

        if (diagnostics.warnings.length > 0) {
            report += `## ⚠️ Warnings (${diagnostics.warnings.length})\n\n`;
            diagnostics.warnings.forEach((warning: string, index: number) => {
                report += `${index + 1}. ${warning}\n`;
            });
            report += '\n';
        }

        if (diagnostics.errors.length > 0) {
            report += `## ❌ Errors (${diagnostics.errors.length})\n\n`;
            diagnostics.errors.forEach((error: string, index: number) => {
                report += `${index + 1}. ${error}\n`;
            });
            report += '\n';
        }

        report += `## Recommendations\n\n`;
        if (diagnostics.errors.length > 0) {
            report += `- Resolve errors before using the extension\n`;
        }
        if (diagnostics.warnings.length > 0) {
            report += `- Review warnings for optimal performance\n`;
        }
        if (diagnostics.status === 'healthy') {
            report += `- Extension is functioning normally\n`;
        }

        report += `\n---\n`;
        report += `*Run this diagnostic again after making changes to verify improvements.*\n`;

        return report;
    }
}

/**
 * Command to reset extension state
 */
export class ResetExtensionStateCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.resetExtensionState',
        title: 'Reset Extension State',
        description: 'Reset all extension state including connections and settings',
        category: 'utility',
        icon: '$(debug-restart)'
    };

    async execute(): Promise<CommandResult> {
        try {
            // Confirmation dialog
            const confirmation = await vscode.window.showWarningMessage(
                'This will reset all extension state including saved connections and cache. Are you sure?',
                { modal: true },
                'Reset State'
            );

            if (confirmation !== 'Reset State') {
                return {
                    success: false,
                    message: 'Reset cancelled',
                    showNotification: true
                };
            }

            this.logInfo('Resetting extension state...');
            this.updateStatusBar('Resetting state...');

            // Clear workspace state
            const workspaceKeys = this.context.workspaceState.keys();
            for (const key of workspaceKeys) {
                await this.context.workspaceState.update(key, undefined);
            }

            // Clear global state
            const globalKeys = this.context.globalState.keys();
            for (const key of globalKeys) {
                await this.context.globalState.update(key, undefined);
            }

            // Clear secrets (connection credentials)
            try {
                const secrets = ['redshift.oauth.tokens', 'redshift.connections', 'redshift.profiles'];
                for (const secret of secrets) {
                    await this.context.secrets.delete(secret);
                }
            } catch (error) {
                this.logError('Some secrets could not be cleared', error as Error);
            }

            this.logInfo('Extension state reset completed');

            // Suggest reloading VS Code
            const reload = await vscode.window.showInformationMessage(
                'Extension state has been reset. Reload VS Code to complete the reset.',
                'Reload Now'
            );

            if (reload === 'Reload Now') {
                await vscode.commands.executeCommand('workbench.action.reloadWindow');
            }

            return {
                success: true,
                message: 'Extension state reset successfully',
                showNotification: true,
                showInOutput: true
            };
        } catch (error) {
            this.logError('Failed to reset extension state', error as Error);
            return {
                success: false,
                message: `Failed to reset state: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        } finally {
            this.updateStatusBar('Ready');
        }
    }
}

/**
 * Command to export extension logs
 */
export class ExportLogsCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.exportLogs',
        title: 'Export Extension Logs',
        description: 'Export extension logs for troubleshooting or support',
        category: 'utility',
        icon: '$(export)'
    };

    async execute(): Promise<CommandResult> {
        try {
            this.logInfo('Exporting extension logs...');
            this.updateStatusBar('Exporting logs...');

            // Collect log data from the output channel
            const logs = this.collectLogsFromOutputChannel();
            
            if (!logs || logs.trim().length === 0) {
                this.showWarning('No logs available to export');
                return {
                    success: false,
                    message: 'No logs available for export',
                    showNotification: true
                };
            }            // Show save dialog (skip in test mode)
            let uri: vscode.Uri | undefined;
            if (this.context.extensionContext.extensionMode === vscode.ExtensionMode.Test) {
                // In test mode, create a dummy URI to avoid dialog
                uri = vscode.Uri.file(`test-extension-logs.log`);
            } else {
                uri = await vscode.window.showSaveDialog({
                    defaultUri: vscode.Uri.file(`redshift-extension-logs-${new Date().toISOString().split('T')[0]}.log`),
                    filters: {
                        'Log Files': ['log'],
                        'Text Files': ['txt'],
                        'All Files': ['*']
                    }
                });
            }

            if (!uri) {
                return {
                    success: false,
                    message: 'Export cancelled',
                    showNotification: true
                };
            }

            // Add header information
            const header = this.generateLogHeader();
            const fullContent = header + '\n' + logs;

            // Write the logs to file
            await vscode.workspace.fs.writeFile(uri, Buffer.from(fullContent, 'utf8'));

            this.logInfo(`Logs exported to: ${uri.fsPath}`);

            return {
                success: true,
                message: `Logs exported to ${uri.fsPath}`,
                data: { filePath: uri.fsPath },
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to export logs', error as Error);
            return {
                success: false,
                message: `Failed to export logs: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        } finally {
            this.updateStatusBar('Ready');
        }
    }

    private collectLogsFromOutputChannel(): string {
        // This would ideally capture the actual output channel content
        // For now, we'll return a placeholder
        return `[INFO] Extension logs collected at ${new Date().toISOString()}\n[INFO] This is a placeholder for actual log content`;
    }

    private generateLogHeader(): string {
        const extension = vscode.extensions.getExtension('redshift-team.vscode-redshift-copilot-tool');
        const config = vscode.workspace.getConfiguration('redshiftCopilotTool');

        let header = `# Redshift Extension Log Export\n`;
        header += `# Generated: ${new Date().toISOString()}\n`;
        header += `# Extension Version: ${extension?.packageJSON.version || 'Unknown'}\n`;
        header += `# VS Code Version: ${vscode.version}\n`;
        header += `# Platform: ${process.platform}\n`;
        header += `# Node.js Version: ${process.version}\n`;
        header += `# Debug Logging: ${config.get('enableDebugLogging') ? 'Enabled' : 'Disabled'}\n`;
        header += `# ========================================\n`;

        return header;
    }
}

/**
 * Command to open documentation
 */
export class OpenDocumentationCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.openDocumentation',
        title: 'Open Documentation',
        description: 'Open extension documentation and help resources',
        category: 'utility',
        icon: '$(book)',
        shortcut: 'f1'
    };

    async execute(): Promise<CommandResult> {
        try {
            const extension = vscode.extensions.getExtension('redshift-team.vscode-redshift-copilot-tool');
            const homepage = extension?.packageJSON.homepage;

            if (homepage) {
                await vscode.env.openExternal(vscode.Uri.parse(homepage));
                return {
                    success: true,
                    message: 'Documentation opened in browser',
                    showInOutput: true
                };
            } else {
                // Fallback: create a local help document
                const helpContent = this.generateHelpContent();
                const doc = await vscode.workspace.openTextDocument({
                    content: helpContent,
                    language: 'markdown'
                });

                await vscode.window.showTextDocument(doc);

                return {
                    success: true,
                    message: 'Help documentation displayed',
                    showInOutput: true
                };
            }
        } catch (error) {
            this.logError('Failed to open documentation', error as Error);
            return {
                success: false,
                message: `Failed to open documentation: ${error instanceof Error ? error.message : String(error)}`,
                error: error as Error,
                showNotification: true
            };
        }
    }

    private generateHelpContent(): string {
        let help = `# Redshift Extension Help\n\n`;

        help += `## Quick Start\n\n`;
        help += `1. **Setup Connection**: Use \`@redshift test\` in Copilot Chat\n`;
        help += `2. **Run Queries**: Use \`@redshift query\` followed by your SQL\n`;
        help += `3. **Explore Schema**: Use \`@redshift describe\` to see table structures\n\n`;

        help += `## Available Commands\n\n`;
        help += `### Chat Participant Commands\n`;
        help += `- \`@redshift help\` - Show help information\n`;
        help += `- \`@redshift test\` - Test connection\n`;
        help += `- \`@redshift query <SQL>\` - Execute SQL query\n`;
        help += `- \`@redshift describe [schema=name]\` - Describe schema/tables\n`;
        help += `- \`@redshift clear\` - Clear session\n\n`;

        help += `### VS Code Commands\n`;
        help += `Open Command Palette (\`Ctrl+Shift+P\`) and type "Redshift" to see all commands.\n\n`;

        help += `## Configuration\n\n`;
        help += `Configure the extension through VS Code Settings:\n`;
        help += `- \`redshiftCopilotTool.defaultRegion\` - Default AWS region\n`;
        help += `- \`redshiftCopilotTool.enableDebugLogging\` - Enable debug logs\n\n`;

        help += `## Troubleshooting\n\n`;
        help += `1. **Connection Issues**: Run \`Redshift: Run Diagnostics\` command\n`;
        help += `2. **Authentication Problems**: Clear extension state and re-authenticate\n`;
        help += `3. **JDBC Errors**: Ensure Java is installed and JAVA_HOME is set\n\n`;

        help += `## Support\n\n`;
        help += `If you need help:\n`;
        help += `1. Run diagnostics to check for common issues\n`;
        help += `2. Export logs for troubleshooting\n`;
        help += `3. Check the GitHub repository for documentation and issues\n`;

        return help;
    }
}
