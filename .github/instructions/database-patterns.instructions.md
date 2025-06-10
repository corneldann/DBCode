---
applyTo: "src/{connection,database,query,schema}/**/*.ts"
description: "Database operation patterns and best practices for Amazon Redshift connections, queries, and schema operations"
---

# Database Operation Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for database-specific instruction patterns.

## Connection Management
- Always implement connection pooling and caching
- Include comprehensive audit logging for compliance
- Use parameterized queries to prevent SQL injection
- Implement query cancellation for long-running operations
- Follow OAuth 2.0 best practices for authentication

## Query Execution
- Use performance monitoring for all database operations
- Implement proper error handling with meaningful messages
- Cache schema metadata to reduce database round trips
- Support query timeout and user cancellation
- Log execution metrics for optimization insights

## Security Requirements
- Never log query data or connection strings
- Use VS Code SecretStorage for credential management
- Implement comprehensive audit trails
- Follow enterprise compliance requirements
- Encrypt sensitive data before storage

## VS Code Task Automation for Database Operations

### VS Code Task Execution Pattern for Database Operations
**ALWAYS use this standardized pattern for all database-related VS Code task execution**:

```typescript
// 1. Execute database-related VS Code task
run_vs_code_task("shell: npm: test:jdbc", "workspace-folder")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "Database tests passed", "Connection verified", or completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("error") || output.includes("failed") || output.includes("connection failed")) {
    throw new Error(`Database task failed: ${output}`)
}
```

### Database-Specific Task Integration
Apply this pattern to:
- JDBC connection testing (`npm run test:jdbc`)
- OAuth authentication testing (`npm run test:oauth`) 
- Schema refresh operations
- Query execution validation
- Database health checks
- Connection pool verification

**ALWAYS use run_vs_code_task with get_terminal_last_command() for database operations** - Never use run_in_terminal for database tasks.