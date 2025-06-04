---
applyTo: '**/*.ts'
description: 'TypeScript coding standards and patterns for Redshift extension development'
---

# TypeScript Development Guidelines

## Code Style Rules

### Function and Class Structure
```typescript
// Use explicit return types for all functions
async function connectToRedshift(params: ConnectionParams): Promise<Connection> {
    // Implementation
}

// Use interfaces for data structures
interface ConnectionParams {
    host: string;
    database: string;
    credentials: OAuth2Credentials;
}

// Use proper error handling patterns
try {
    const result = await executeQuery(query);
    return result;
} catch (error) {
    logger.error('Query execution failed', { error, query });
    throw new RedshiftError('Failed to execute query', error);
}
```

### VS Code Extension Patterns
```typescript
// Use VS Code's configuration API
const config = vscode.workspace.getConfiguration('redshiftCopilotTool');
const defaultRegion = config.get<string>('defaultRegion', 'us-east-1');

// Use SecretStorage for credentials
await context.secrets.store('redshift-credentials', JSON.stringify(credentials));

// Implement proper command registration
const disposable = vscode.commands.registerCommand('redshift.executeQuery', async () => {
    // Command implementation
});
context.subscriptions.push(disposable);
```

### Async/Await Patterns
- Always use async/await instead of Promise.then()
- Implement proper error boundaries and timeout handling
- Use cancellation tokens for long-running operations

### Security Patterns
- Never log sensitive data (credentials, query results with PII)
- Use parameterized queries to prevent injection
- Implement proper token validation and refresh

### Performance Patterns
- Cache expensive operations (schema metadata, connection pools)
- Use lazy loading for large datasets
- Implement proper resource cleanup in dispose methods
