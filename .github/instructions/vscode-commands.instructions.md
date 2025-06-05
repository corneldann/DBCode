---
applyTo: "**/commands/*.ts"
description: "VS Code command development patterns and registration best practices for extension commands"
---

# VS Code Command Development Patterns

**📖 Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for command-specific instruction patterns.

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

## Command Execution Best Practices

### Task and Terminal Operations
- **Always wait for completion**: When using `run_vs_code_task` or `run_in_terminal`, wait for operations to complete
- **Verify output**: Use `get_terminal_output` to confirm successful execution
- **Allow processing time**: Long-running operations (git, npm, build) need adequate completion time
- **Check for errors**: Parse terminal output for error indicators before proceeding
- **Use timeouts**: Implement appropriate timeouts for different operation types

### Background Task Management
```typescript
// ✅ CORRECT: Wait for task completion
const taskId = await run_vs_code_task("Build Extension");
await new Promise(resolve => setTimeout(resolve, 3000)); // Allow build time
const output = await get_terminal_output(taskId);
if (output.includes("error") || output.includes("failed")) {
    throw new Error("Build failed");
}

// ❌ INCORRECT: Immediate assumption of success
const taskId = await run_vs_code_task("Build Extension");
// Proceeding without verification
```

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
