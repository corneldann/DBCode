---
mode: 'agent'
tools: ['codebase', 'editor', 'terminal']
description: 'Comprehensive agent workflow for VS Code Redshift extension development and troubleshooting'
---

# Agent Workflow Template - VS Code Redshift Extension

**Agent Guidelines**: Follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for agent mode workflows.

**Reference Instructions**:
- [Development Guidelines](../instructions/redshift-extension-dev.instructions.md)
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [Git Workflow](../instructions/git-workflow.instructions.md)

You are an AI agent working on the **production-ready VS Code Redshift extension (v2.0.0+)** with dual Copilot integration.

## Agent Context

### Extension Overview
- **Status**: Production Complete with 30 registered commands
- **Integration**: Dual Copilot (Chat Participant `@redshift` + Language Model Tool)
- **Architecture**: 8,000+ lines across 40+ TypeScript files
- **Test Coverage**: 17/17 tests passing (100% success rate)
- **Environment**: Windows PowerShell (use `;` for command chaining, never `&&`)

### Available Tools
- **Codebase**: Full access to source code and project structure
- **Editor**: File editing and code generation capabilities
- **Terminal**: PowerShell command execution with proper syntax

## Workflow Steps

### 1. Context Gathering
```
- Examine the current task or issue
- Review relevant source files in src/ directory
- Check existing patterns and implementations
- Identify related test files in src/test/
```

### 2. Analysis Phase
```
- Understand the component architecture
- Review command registry for related commands
- Check audit logging requirements
- Validate security and compliance needs
```

### 3. Implementation Strategy
```
- Follow established TypeScript patterns
- Include comprehensive error handling
- Add proper JSDoc documentation
- Implement audit logging where required
```

### 4. Code Generation
```
- Use existing component patterns from src/
- Register new commands through CommandRegistry
- Include unit tests following existing patterns
- Ensure VS Code API best practices
```

### 5. Testing & Validation
```
- Run existing test suite: npm test
- Validate new functionality
- Check for TypeScript compilation errors
- Verify VS Code extension integration
```

### 6. Documentation Update
```
- Update relevant instruction files
- Add JSDoc comments for new public methods
- Update command documentation if applicable
- Include usage examples where helpful
```

## Common Agent Tasks

### New Feature Implementation
1. Review [Feature Implementation](./feature-implementation.prompt.md) template
2. Identify required components and dependencies
3. Implement following established patterns
4. Add comprehensive tests and documentation

### Debugging & Troubleshooting
1. Use [Debugging Workflow](./debugging-workflow.prompt.md) template
2. Examine error logs and stack traces
3. Check connection and authentication status
4. Validate configuration and environment

### Performance Optimization
1. Apply [Performance Optimization](./performance-optimization.prompt.md) patterns
2. Review query execution times and caching
3. Optimize bundle size and resource usage
4. Implement efficient error handling

### Security Implementation
1. Follow security patterns from instruction files
2. Implement proper credential management
3. Add audit logging for compliance
4. Validate OAuth/JDBC security flows

## Command Syntax Reminders

### PowerShell Commands (Windows Environment)
```powershell
# Build and test
npm run compile; npm test

# Install dependencies
npm install; npm audit fix

# Extension packaging
npm run package; npm run install-extension

# Database testing
npm run test:jdbc; npm run test:oauth

# Automated git workflow (use VS Code task instead of manual commands)
# Use: "Git: Add, Commit & Push" task from Command Palette
# Script: ./scripts/git-commit-push.ps1
```

### VS Code Task Execution Pattern
```typescript
// 1. Execute VS Code task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\Users\ct300299\DBCode")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "=== SUCCESS ===" and completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>
```

### VS Code Extension Commands
```typescript
// Command registration pattern
vscode.commands.registerCommand('redshift.commandName', async () => {
    // Implementation with audit logging
});

// TreeDataProvider pattern
export class MyTreeProvider implements vscode.TreeDataProvider<MyItem> {
    // Follow existing patterns in src/ui/
}
```

## Error Handling Patterns

### Standard Error Processing
```typescript
try {
    // Operation implementation
    const result = await someOperation();
    
    // Audit logging
    this.auditLogger.logEvent({
        action: 'operation_name',
        success: true,
        details: { /* relevant data */ }
    });
    
    return { success: true, data: result };
} catch (error) {
    // Error analysis and logging
    const errorInfo = ErrorAnalyzer.analyze(error);
    
    this.auditLogger.logEvent({
        action: 'operation_name',
        success: false,
        error: errorInfo.message
    });
    
    return { success: false, error: errorInfo.userMessage };
}
```

## Reference Links

- [Framework Map](../copilot-framework-map.instructions.md) - Complete navigation guide
- [Redshift Extension Dev](../instructions/redshift-extension-dev.instructions.md) - Main architecture patterns
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md) - Coding standards
- [Database Patterns](../instructions/database-patterns.instructions.md) - Connection and query patterns
- [Security Patterns](../instructions/security-patterns.instructions.md) - Compliance and audit requirements

---

*Use this workflow template for complex, multi-step development tasks that require systematic analysis and implementation.*