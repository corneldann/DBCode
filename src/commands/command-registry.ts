/**
 * Command Registry and Base Interfaces
 * Provides centralized command management for the Redshift extension
 */

import * as vscode from 'vscode';

export interface CommandContext {
    extensionContext: vscode.ExtensionContext;
    outputChannel: vscode.OutputChannel;
    statusBar: vscode.StatusBarItem;
    workspaceState: vscode.Memento;
    globalState: vscode.Memento;
    secrets: vscode.SecretStorage;
}

export interface CommandMetadata {
    id: string;
    title: string;
    description: string;
    category: 'connection' | 'query' | 'schema' | 'security' | 'utility' | 'copilot';
    when?: string;
    icon?: string;
    shortcut?: string;
    enablement?: boolean;
    tooltip?: string;
}

export interface CommandResult {
    success: boolean;
    message?: string;
    data?: any;
    error?: Error;
    showInOutput?: boolean;
    showNotification?: boolean;
}

export abstract class BaseCommand {
    abstract readonly metadata: CommandMetadata;
    
    constructor(protected context: CommandContext) {}
    
    abstract execute(...args: any[]): Promise<CommandResult>;
    
    protected logInfo(message: string): void {
        this.context.outputChannel.appendLine(`[INFO] ${this.metadata.id}: ${message}`);
    }
    
    protected logError(message: string, error?: Error): void {
        this.context.outputChannel.appendLine(`[ERROR] ${this.metadata.id}: ${message}`);
        if (error) {
            this.context.outputChannel.appendLine(`  ${error.message}`);
            if (error.stack) {
                this.context.outputChannel.appendLine(`  Stack: ${error.stack}`);
            }
        }
    }
    
    protected showInfo(message: string): void {
        vscode.window.showInformationMessage(message);
    }
    
    protected showWarning(message: string): void {
        vscode.window.showWarningMessage(message);
    }
    
    protected showError(message: string): void {
        vscode.window.showErrorMessage(message);
    }
    
    protected async showProgress<T>(
        title: string,
        task: (progress: vscode.Progress<{ message?: string; increment?: number }>, token: vscode.CancellationToken) => Promise<T>
    ): Promise<T> {
        return vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title,
            cancellable: true
        }, task);
    }
    
    protected updateStatusBar(message: string, timeout?: number): void {
        this.context.statusBar.text = message;
        this.context.statusBar.show();
        
        if (timeout) {
            setTimeout(() => {
                this.context.statusBar.text = '$(database) Redshift';
            }, timeout);
        }
    }
    
    // Public method to access output channel for command registry
    public getOutputChannel(): vscode.OutputChannel {
        return this.context.outputChannel;
    }
}

export class CommandRegistry {
    private commands = new Map<string, BaseCommand>();
    private disposables: vscode.Disposable[] = [];
    
    constructor(private context: CommandContext) {}
    
    register(command: BaseCommand): void {
        const { id } = command.metadata;
        
        if (this.commands.has(id)) {
            throw new Error(`Command with id '${id}' is already registered`);
        }
        
        this.commands.set(id, command);
          // Register the command with VS Code
        const disposable = vscode.commands.registerCommand(id, async (...args) => {
            try {
                command.getOutputChannel().appendLine(`[EXEC] Executing command: ${id}`);
                const result = await command.execute(...args);
                
                if (result.showInOutput && result.message) {
                    command.getOutputChannel().appendLine(`[RESULT] ${result.message}`);
                }
                
                if (result.showNotification && result.message) {
                    if (result.success) {
                        vscode.window.showInformationMessage(result.message);
                    } else {
                        vscode.window.showErrorMessage(result.message);
                    }
                }
                
                return result;
            } catch (error) {
                const errorMessage = `Failed to execute command '${id}': ${error instanceof Error ? error.message : String(error)}`;
                command.getOutputChannel().appendLine(`[ERROR] ${errorMessage}`);
                vscode.window.showErrorMessage(errorMessage);
                
                return {
                    success: false,
                    message: errorMessage,
                    error: error instanceof Error ? error : new Error(String(error))
                };
            }
        });
        
        this.disposables.push(disposable);
        this.context.extensionContext.subscriptions.push(disposable);
    }
    
    unregister(commandId: string): void {
        this.commands.delete(commandId);
    }
    
    getCommand(commandId: string): BaseCommand | undefined {
        return this.commands.get(commandId);
    }
    
    getAllCommands(): BaseCommand[] {
        return Array.from(this.commands.values());
    }
    
    getCommandsByCategory(category: CommandMetadata['category']): BaseCommand[] {
        return this.getAllCommands().filter(cmd => cmd.metadata.category === category);
    }
    
    async executeCommand(commandId: string, ...args: any[]): Promise<CommandResult> {
        const command = this.commands.get(commandId);
        if (!command) {
            throw new Error(`Command with id '${commandId}' not found`);
        }
        
        return command.execute(...args);
    }
    
    dispose(): void {
        this.disposables.forEach(d => d.dispose());
        this.disposables.length = 0;
        this.commands.clear();
    }
    
    generatePackageJsonContributions(): any {
        const commands: any[] = [];
        const menus: any = {};
        const keybindings: any[] = [];
        
        this.getAllCommands().forEach(cmd => {
            const { metadata } = cmd;
            
            // Add to commands contribution
            commands.push({
                command: metadata.id,
                title: metadata.title,
                category: 'Redshift',
                icon: metadata.icon,
                enablement: metadata.when
            });
            
            // Add keybindings if specified
            if (metadata.shortcut) {
                keybindings.push({
                    command: metadata.id,
                    key: metadata.shortcut,
                    when: metadata.when
                });
            }
        });
        
        return {
            commands,
            menus,
            keybindings
        };
    }
}
