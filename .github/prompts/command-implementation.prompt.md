---
mode: 'agent'
tools: ['codebase', 'terminal']
description: 'Template for implementing VS Code commands with proper task management'
---

# Command Implementation Template

Create a new VS Code command for the Redshift extension following established patterns and proper task management.

## Pre-Implementation: Verify Task Setup

**REQUIRED**: Ensure these tasks exist in `.vscode/tasks.json` before implementation:
```json
{
    "label": "TypeScript: Compile",
    "command": "npm run compile",
    "type": "shell",
    "group": "build",
    "problemMatcher": "$tsc"
},
{
    "label": "Test: Run All Tests", 
    "command": "npm run test",
    "type": "shell",
    "group": "test"
},
{
    "label": "Git: Add, Commit & Push",
    "command": "scripts\\git-commit-push.ps1", 
    "type": "shell",
    "group": "build"
}
```

## Implementation Workflow with Task Automation

### Step 1: Code Implementation
Implement the command in the appropriate command class.

### Step 2: Compile and Test
```typescript
// Compile TypeScript
run_vs_code_task("shell: TypeScript: Compile", "c:\\Users\\ct300299\\DBCode")
get_terminal_last_command()

// Run tests to verify
run_vs_code_task("shell: Test: Run All Tests", "c:\\Users\\ct300299\\DBCode") 
get_terminal_last_command()
```

### Step 3: Commit Changes  
```typescript
// Git commit with proper task automation
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")
get_terminal_last_command()

// Wait for terminal availability: PS C:\Users\ct300299\DBCode>
```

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
