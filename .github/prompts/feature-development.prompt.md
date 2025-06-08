---
mode: 'agent'
tools: ['codebase', 'terminalLastCommand']
description: 'Feature development and code enhancement workflow for the Redshift extension with documentation pollution prevention'
---

# Feature Development & Code Enhancement

**Prompt Guidelines**: This prompt follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for workspace prompt file structure and metadata.

## ⚠️ DOCUMENTATION POLLUTION PREVENTION

**CRITICAL**: Never create status files during feature development. This workspace implements web documentation best practices:

### VS Code Task Automation Pattern for Feature Development
**Always use this enhanced pattern when developing features that require task execution**:

```typescript
// 1. Execute VS Code task (build, test, git, etc.)
const taskResult = run_vs_code_task("task-id", "workspace-folder")

// 2. Monitor completion with 5-second intervals (MAX 30 seconds)
let completed = false
let attempts = 0
const maxAttempts = 6 // 30 seconds total (6 × 5 seconds)

while (!completed && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000)) // Wait 5 seconds
    const output = get_terminal_last_command()
    
    if (output.includes("=== SUCCESS ===") || output.includes("completed successfully")) {
        completed = true
        console.log(`Feature development task completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed")) {
        throw new Error(`Feature development task failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

// 3. Final verification for feature development operations
if (!completed) {
    const finalOutput = get_terminal_last_command()
    console.log(`Feature development task may still be running after 30 seconds. Final status: ${finalOutput}`)
}
```

### Feature Development Task Integration
Apply this pattern to:
- Feature compilation and testing (`npm run compile`, `npm test`)
- Git operations during feature development (`Git: Add, Commit & Push`)
- Extension packaging for feature validation (`npm run package`)
- Integration testing for new features
- Documentation updates for completed features

**ALWAYS use run_vs_code_task with get_terminal_last_command() for feature development workflows** - Never use run_in_terminal for development tasks.

### Status Update Protocol for Feature Development
When completing features:

1. **Use Commit Messages** with status keywords:
   ```powershell
   git commit -m "feat(feature-name): implement new functionality COMPLETE"
   git commit -m "feat(ui): add database connection wizard MILESTONE"
   ```

2. **Update Source File Headers** with current status:
   ```typescript
   // FEATURE STATUS: Implementation Complete v1.0
   // LAST UPDATED: 2025-06-08
   // TESTS: All passing
   ```

3. **Update PROJECT-STATUS.md** only - no new status files
4. **Run Automation**: Use `Status: Update Automated Tracking` VS Code task

### Prohibited Actions During Development
- ❌ **Never create**: `*-complete.md`, `*-success.md`, `*-finished.md` files
- ❌ **Never generate**: Feature completion status files
- ❌ **Never duplicate**: Status information across multiple files

You are enhancing a **production-ready VS Code extension** (v2.0.0+) for Amazon Redshift with dual GitHub Copilot integration. This prompt guides the implementation of new features and enhancements to the enterprise-grade extension.

**Instruction References**: Apply guidance from:
- [General Coding Guidelines](../instructions/redshift-extension-dev.instructions.md)
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [VS Code Commands](../instructions/vscode-commands.instructions.md)

## Pre-Development Checklist

Before implementing any new feature:

### 1. Architecture Review
- [ ] Review existing component architecture in [`src/extension.ts`](../src/extension.ts)
- [ ] Understand initialization flow and component dependencies
- [ ] Identify integration points with existing systems

### 2. Standards Compliance
- [ ] Apply [TypeScript standards](../instructions/typescript-standards.instructions.md)
- [ ] Follow [development guidelines](../instructions/redshift-extension-dev.instructions.md)
- [ ] Ensure [SQL standards](../instructions/sql-standards.instructions.md) compliance

### 3. Security & Compliance
- [ ] Review credential handling requirements
- [ ] Plan audit logging integration
- [ ] Consider enterprise security implications

## Feature Implementation Workflow

### Step 1: Component Design
```typescript
// Design new component following established patterns
interface NewComponent {
    // Define clear interfaces
    // Follow existing naming conventions
    // Include comprehensive error handling
    // Plan for audit logging integration
}
```

### Step 2: Core Implementation
Choose the appropriate implementation pattern:

#### Database Feature Enhancement
```typescript
// Pattern for database-related features
1. Extend existing query/schema/connection components
2. Add method to appropriate manager class
3. Include comprehensive error handling
4. Add performance monitoring and caching
5. Update audit logging
```

#### UI Feature Enhancement
```typescript
// Pattern for UI-related features
1. Create new provider or extend existing tree provider
2. Register in extension.ts
3. Add context menu items and commands
4. Include loading states and error handling
5. Add keyboard shortcuts if applicable
```

#### Chat Integration Enhancement
```typescript
// Pattern for conversational features
1. Add command parsing in CommandParser
2. Implement handler in CommandHandlers
3. Add natural language processing logic
4. Include follow-up suggestions
5. Update help system
```

### Step 3: Integration Points

#### Core Component Integration
Reference these production components:

**Database Operations**
- [`src/query/query-executor.ts`](../src/query/query-executor.ts) - Query execution and performance monitoring
- [`src/schema/schema-explorer.ts`](../src/schema/schema-explorer.ts) - Schema metadata and caching
- [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) - Connection management

**AI Integration**
- [`src/chat/command-handlers.ts`](../src/chat/command-handlers.ts) - Chat command implementations
- [`src/redshift-language-model-tool.ts`](../src/redshift-language-model-tool.ts) - Language model tool integration
- [`src/ai/sql-assistant.ts`](../src/ai/sql-assistant.ts) - AI-powered SQL assistance

**Enterprise Features**
- [`src/security/audit-logger.ts`](../src/security/audit-logger.ts) - Compliance logging
- [`src/ui/schema-tree-provider.ts`](../src/ui/schema-tree-provider.ts) - VS Code UI integration

### Step 4: Testing Implementation
```typescript
// Comprehensive testing approach
1. Unit Tests: Test individual component functionality
2. Integration Tests: Test component interactions
3. UI Tests: Test VS Code integration points
4. Chat Tests: Test conversational workflows
5. Performance Tests: Validate performance requirements
```

## Code Enhancement Patterns

### Performance Optimization
```typescript
// Caching implementation pattern
class CacheManager {
    private cache = new Map<string, CachedData>();
    
    async getCachedData(key: string): Promise<CachedData | null> {
        // Include performance monitoring
        // Add audit logging for cache hits/misses
        // Implement cache expiration logic
    }
}
```

### Error Handling Enhancement
```typescript
// Robust error handling pattern
try {
    // Feature implementation
} catch (error) {
    // Log to audit system
    auditLogger.logError({
        action: 'feature_execution',
        error: error.message,
        context: { /* relevant context */ }
    });
    
    // Provide user-friendly error message
    // Include recovery suggestions
    // Return appropriate fallback behavior
}
```

### Security Integration
```typescript
// Security-first implementation pattern
class SecureFeature {
    constructor(
        private auditLogger: AuditLogger,
        private secretStorage: vscode.SecretStorage
    ) {}
    
    async executeSecureOperation(): Promise<Result> {
        // Log operation start
        await this.auditLogger.logEvent({
            eventType: 'operation',
            action: 'secure_feature_start'
        });
        
        // Implement feature logic
        // Handle credentials securely
        // Log completion
    }
}
```

## Enhancement Areas & Opportunities

### Immediate Development Opportunities

#### 1. Utility Module Enhancement
**Location**: [`src/utils/`](../src/utils/)
**Current Status**: Placeholder files ready for implementation

**Enhancement Ideas**:
- Data validation utilities
- Connection string parsing helpers
- Query formatting and optimization utilities
- Error message standardization helpers
- Performance measurement utilities

#### 2. Command Registry Development
**Location**: [`src/commands/`](../src/commands/)
**Current Status**: Directory structure exists

**Enhancement Ideas**:
- Keyboard shortcut commands
- Context menu actions for database objects
- Quick action commands for common operations
- Batch operation commands
- Export/import commands

#### 3. Advanced UI Components
**Enhancement Ideas**:
- Query result visualization components
- Performance monitoring dashboard
- Connection health indicators
- Query history browser with search/filter
- Favorites management interface

#### 4. AI Feature Enhancements
**Enhancement Ideas**:
- Advanced query optimization suggestions
- Natural language to SQL improvements
- Schema-aware code completion
- Query performance prediction
- Automated query tuning recommendations

### Long-term Enhancement Opportunities

#### 1. Advanced Analytics
- Query performance trending
- Resource usage analytics
- User behavior insights
- Optimization recommendations

#### 2. Team Collaboration Features
- Shared connection profiles
- Query template sharing
- Team analytics and reporting
- Collaborative query development

#### 3. Extended Integration
- Additional AWS services integration
- Third-party tool compatibility
- Enterprise SSO enhancements
- Advanced audit and compliance features

## Implementation Guidelines

### Code Quality Standards
```typescript
// Every new feature should include:
1. Comprehensive TypeScript typing
2. JSDoc documentation for all public methods
3. Error handling with user-friendly messages
4. Performance monitoring integration
5. Audit logging for compliance
6. Unit and integration tests
7. VS Code API best practices compliance
```

### Performance Requirements
- Query operations: < 100ms for cached data
- UI responsiveness: < 50ms for user interactions
- Memory usage: Efficient resource management
- Bundle size: Minimize impact on extension size

### Security Requirements
- Never log sensitive data in plaintext
- Use VS Code SecretStorage for credentials
- Implement proper OAuth token refresh
- Include comprehensive audit trails
- Follow enterprise security patterns

## Testing Strategy

### Test Implementation Pattern
```typescript
// Comprehensive test structure
describe('NewFeature', () => {
    let mockAuditLogger: jest.Mocked<AuditLogger>;
    let mockQueryExecutor: jest.Mocked<QueryExecutor>;
    
    beforeEach(() => {
        // Setup mocks following existing patterns
    });
    
    it('should handle success scenarios', async () => {
        // Test normal operation
    });
    
    it('should handle error scenarios gracefully', async () => {
        // Test error handling and recovery
    });
    
    it('should integrate with audit logging', async () => {
        // Verify audit trail creation
    });
});
```

## Success Criteria

### Feature Quality Metrics
- **Code Coverage**: > 80% for new features
- **Performance**: Meets established performance benchmarks
- **Security**: Passes security review checklist
- **User Experience**: Clear error messages and intuitive workflows
- **Integration**: Seamless integration with existing components

### Development Efficiency
- **Code Reuse**: Leverage existing components and patterns
- **Maintainability**: Clear, well-documented, testable code
- **Extensibility**: Design for future enhancements
- **Compliance**: Meets enterprise standards and audit requirements

Remember: Every enhancement should strengthen the extension's core value proposition of making Redshift database operations as intuitive as having a conversation with an expert DBA while maintaining enterprise-grade security and performance.
