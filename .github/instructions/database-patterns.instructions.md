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

### Enhanced Task Monitoring Pattern for Database Tasks
When executing database-related VS Code tasks, use the standardized 5-second interval monitoring:

```typescript
// 1. Execute database-related VS Code task
const taskResult = run_vs_code_task("shell: npm: test:jdbc", "workspace-folder")

// 2. Monitor completion with 5-second intervals (MAX 30 seconds)
let completed = false
let attempts = 0
const maxAttempts = 6 // 30 seconds total (6 × 5 seconds)

while (!completed && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000)) // Wait 5 seconds
    const output = get_terminal_last_command()
    
    if (output.includes("=== SUCCESS ===") || output.includes("Database tests passed")) {
        completed = true
        console.log(`Database task completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed") || output.includes("connection failed")) {
        throw new Error(`Database task failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

// 3. Final verification for database operations
if (!completed) {
    const finalOutput = get_terminal_last_command()
    console.log(`Database task may still be running after 30 seconds. Final status: ${finalOutput}`)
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