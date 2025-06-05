---
mode: 'agent'
tools: ['codebase', 'terminal']
description: 'Template for implementing new VS Code commands following established patterns'
---

# Command Implementation Template

Create a new VS Code command for the Redshift extension following established patterns.

## Command Details
- **Command ID**: redshift.${input:category}.${input:commandName}
- **Category**: ${input:category:connection|query|schema|security|utility|copilot}
- **Title**: ${input:title:Command Display Title}
- **Description**: ${input:description:Brief description of what the command does}

## Implementation Requirements

### 1. Command Registration
Add to the appropriate command class in `src/commands/`:
- `connection-commands.ts` - Connection management
- `query-commands.ts` - SQL query operations  
- `schema-commands.ts` - Database schema operations
- `security-commands.ts` - Security and audit operations
- `utility-commands.ts` - General utility functions
- `copilot-commands.ts` - AI and Copilot features

### 2. Package.json Configuration
Add command contribution to `package.json`:
```json
{
  "command": "redshift.${category}.${commandName}",
  "title": "${title}",
  "category": "Redshift",
  "icon": "${input:icon:$(icon-name)}"
}
```

### 3. Implementation Pattern
Follow this structure:
```typescript
/**
 * ${description}
 * @param args Optional command arguments
 */
public async ${commandName}(...args: any[]): Promise<void> {
  try {
    // Input validation
    // Progress indication for long operations
    // Business logic
    // Audit logging
    // User feedback
    
    this.auditLogger.logCommand('${category}_${commandName}', { args });
    this.context.outputChannel.appendLine(`${title} completed successfully`);
    
  } catch (error) {
    this.context.outputChannel.appendLine(`${title} failed: ${error.message}`);
    vscode.window.showErrorMessage(`Failed to ${commandName}: ${error.message}`);
    this.auditLogger.logError('${category}_${commandName}_failed', error);
  }
}
```

### 4. Testing Requirements
Create corresponding test in `src/test/`:
- Test successful execution
- Test error scenarios
- Validate audit logging
- Test user notifications

### 5. Documentation
Update:
- Command help system
- README.md with new command
- JSDoc comments

## Integration Checklist
- [ ] Command registered in CommandRegistry
- [ ] Added to package.json contributions
- [ ] Error handling implemented
- [ ] Audit logging included
- [ ] Progress indication for long operations
- [ ] User feedback (success/error messages)
- [ ] Unit tests created
- [ ] Documentation updated
- [ ] Icon assigned (VS Code codicons)

## Related Files
Reference these existing patterns:
- #command-registry.ts - Command registration system
- #connection-commands.ts - Connection command examples
- #query-commands.ts - Query command examples
- #audit-logger.ts - Audit logging patterns
