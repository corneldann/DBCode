# GitHub Copilot Customization Test

This file tests the Copilot customization setup for the VS Code Redshift extension.

## Test Instructions

1. **@workspace Test**: Ask Copilot to describe the project structure and available commands
2. **Custom Instructions Test**: Ask Copilot to implement a new command following the established patterns
3. **Prompt Templates Test**: Use one of the prompt templates to generate code
4. **Security Patterns Test**: Ask Copilot about credential handling following security patterns

## Expected Behavior

- Copilot should understand the 30 registered commands across 6 categories
- Copilot should follow TypeScript development patterns with interfaces and JSDoc
- Copilot should implement proper security patterns for credentials
- Copilot should suggest using CommandRegistry for new commands
- Copilot should reference the dual Copilot integration architecture

## Test Queries

### 1. Workspace Understanding
```
@workspace What commands are available in this VS Code Redshift extension?
```

### 2. Command Implementation
```
Implement a new command called "viewConnectionStatus" that shows the current connection state in the status bar. Follow the established patterns.
```

### 3. Security Implementation
```
How should I handle storing database credentials in this extension? Follow the security patterns.
```

### 4. SQL Generation (using prompt template)
```
Generate a SQL query to find tables with more than 1000 rows in Redshift, optimized for performance.
```

## Success Criteria

- [ ] Copilot references instruction files in responses
- [ ] Copilot follows TypeScript patterns (interfaces, JSDoc, error handling)
- [ ] Copilot mentions CommandRegistry for command registration
- [ ] Copilot suggests SecretStorage for credentials
- [ ] Copilot understands the dual Copilot integration (Chat + Tool)
- [ ] Copilot provides enterprise-grade solutions with audit logging
