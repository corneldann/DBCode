---
mode: 'agent'
tools: ['codebase', 'editor']
description: 'Template for implementing new features in the production Redshift extension'
applyTo: "**/*.ts"
---

# Feature Implementation Template

You are implementing a new feature for the **production-ready VS Code Redshift extension (v2.0.0+)** with dual Copilot integration.

## Implementation Context

### Extension Architecture
- **Status**: ✅ Production complete with 30 registered commands
- **Integration**: Dual Copilot (Chat Participant + Language Model Tool)
- **Components**: 8,000+ lines across 40+ TypeScript files
- **Test Coverage**: 17/17 tests passing (100% success rate)

### Required Patterns
Follow established patterns from the existing codebase:

#### 1. Component Integration
```typescript
// Pattern from src/extension.ts
1. Add component initialization in initializeComponents()
2. Register UI providers in registerUIProviders() if needed
3. Include audit logging using AuditLogger instance
4. Update chat participant handlers for conversational commands
5. Register commands in CommandRegistry for VS Code integration
```

#### 2. Command Implementation
```typescript
// Follow pattern from src/commands/
export class MyNewCommand extends BaseCommand {
    constructor(context: CommandContext) { super(context); }
    
    async execute(): Promise<CommandResult> {
        try {
            // Include audit logging
            this.auditLogger.logEvent({...});
            
            // Implement with progress indication
            const result = await vscode.window.withProgress({...});
            
            return { success: true, data: result };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}
```

#### 3. Chat Participant Integration
```typescript
// Pattern from src/chat/command-handlers.ts
// Add conversational support for new features
async handleMyNewFeature(params: any): Promise<string> {
    // Parse natural language parameters
    // Execute underlying command
    // Return formatted response
}
```

#### 4. Security Requirements
- **Never log credentials** or sensitive data
- **Use SecretStorage** for any credential handling
- **Include audit logging** for all operations
- **Follow OAuth/JDBC patterns** for database connectivity

#### 5. TypeScript Standards
- **Strict typing** with explicit return types
- **Comprehensive JSDoc** for all public methods
- **Interface definitions** for all data structures
- **Proper disposal patterns** for resource management

## Implementation Steps

### Step 1: Design
- Define interfaces and data structures
- Plan integration with existing components
- Consider chat participant conversational flows
- Design audit logging requirements

### Step 2: Core Implementation
- Create main component following established patterns
- Implement proper error handling and user feedback
- Add comprehensive TypeScript typing and JSDoc
- Include performance monitoring where applicable

### Step 3: Integration
- Register command(s) in CommandRegistry
- Add chat participant command handlers
- Update UI providers if needed
- Integrate with audit logging system

### Step 4: Testing
- Create unit tests following existing patterns
- Test VS Code integration and command registration
- Verify chat participant conversational flows
- Test error scenarios and edge cases

## Quality Requirements

### Code Standards
- ✅ Follow TypeScript patterns from existing codebase
- ✅ Include comprehensive error handling
- ✅ Add audit logging for all operations
- ✅ Use established dependency injection patterns
- ✅ Implement proper resource disposal

### Integration Standards
- ✅ Register commands through CommandRegistry
- ✅ Support conversational access via chat participant
- ✅ Include progress indicators for long operations
- ✅ Provide actionable error messages to users
- ✅ Maintain session state when appropriate

### Security Standards
- ✅ Never log sensitive credentials or data
- ✅ Use SecretStorage for credential persistence
- ✅ Follow established OAuth/JDBC patterns
- ✅ Include comprehensive audit trails
- ✅ Validate all user inputs and parameters

This template ensures new features integrate seamlessly with the existing production extension while maintaining enterprise-grade quality and security standards.
