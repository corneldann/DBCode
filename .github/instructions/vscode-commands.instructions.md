---
applyTo: "**/commands/*.ts"
---

# VS Code Command Development Patterns

## Command Registration
- Use CommandRegistry for consistent command management
- Organize commands into logical categories (connection, query, schema, security, utility, copilot)
- Implement proper command validation and error handling
- Use consistent command naming: `redshift.{category}.{action}`

## Command Context
- Provide CommandContext with output channel and status bar access
- Include audit logging for all command executions
- Implement proper error recovery and user feedback
- Use progress indicators for long-running operations

## Error Handling
- Catch all exceptions within command handlers
- Provide user-friendly error messages
- Log detailed error information for debugging
- Show actionable error notifications

## Performance Considerations
- Implement command debouncing for rapid executions
- Use background tasks for non-blocking operations
- Cache command results when appropriate
- Provide cancellation support for long operations

## Example Command Implementation
```typescript
export class QueryCommands {
  constructor(
    private readonly context: CommandContext,
    private readonly queryExecutor: QueryExecutor,
    private readonly auditLogger: AuditLogger
  ) {}

  /**
   * Executes SQL query with proper error handling and audit logging
   */
  public async executeQuery(): Promise<void> {
    try {
      const editor = vscode.window.activeTextEditor;
      if (!editor || editor.document.languageId !== 'sql') {
        throw new Error('No SQL file is currently active');
      }

      const query = editor.document.getText();
      this.auditLogger.logQueryExecution(query);
      
      const result = await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'Executing query...',
        cancellable: true
      }, (progress, token) => {
        return this.queryExecutor.execute(query, { 
          progress, 
          cancellationToken: token 
        });
      });

      this.context.outputChannel.appendLine(`Query executed successfully: ${result.rowCount} rows`);
      
    } catch (error) {
      this.context.outputChannel.appendLine(`Query execution failed: ${error.message}`);
      vscode.window.showErrorMessage(`Failed to execute query: ${error.message}`);
      this.auditLogger.logError('query_execution_failed', error);
    }
  }
}
```
