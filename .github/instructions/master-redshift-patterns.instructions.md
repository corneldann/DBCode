---
applyTo: "**/*"
description: "Master instruction consolidation for all VS Code Redshift extension development - supports simplified workflow routing"
---

# Master Redshift Extension Instructions

**UNIFIED PATTERNS** - Supports the master workflow prompt with automatic context loading for all development scenarios.

Based on [GitHub Copilot Best Practices](https://docs.github.com/en/copilot/using-github-copilot) and [VS Code Copilot Customization](https://code.visualstudio.com/docs/copilot/copilot-customization) guidelines.

## 🎯 Project Context

### Production Status: COMPLETE v2.1.0
- **Extension Type**: Production-ready VS Code extension for Amazon Redshift
- **Architecture**: 8,000+ lines, 40+ TypeScript files, 30 registered commands
- **Integration**: Dual GitHub Copilot (Chat Participant + Language Model Tool)
- **Security**: Enterprise OAuth/JDBC, comprehensive audit logging
- **Performance**: 50.04KB bundle, <100ms query execution, 17/17 tests passing

## 🛠 Universal Development Patterns

### PowerShell Environment (CRITICAL)
**Windows PowerShell Environment** - Always use proper syntax:
```powershell
# CORRECT: Use semicolons for command chaining
npm run compile; npm run lint; npm test

# WRONG: Never use bash && syntax
npm run compile && npm run lint && npm test  // FAILS in PowerShell
```

### VS Code Task Automation Pattern
**ALWAYS use this standardized pattern for ALL task execution:**
```typescript
// 1. Execute VS Code task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Critical: Wait for terminal availability
// Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>
```

## 🔧 Development Workflow Patterns

### TypeScript Standards
- **Interfaces**: Use for all data structures, prefer over type aliases
- **Error Handling**: Custom error classes extending Error, ErrorAnalyzer patterns
- **Async Operations**: Comprehensive async/await patterns for database operations
- **Documentation**: JSDoc comments for all public methods with parameters and return types
- **Performance**: Lazy loading, caching with TTL, connection pooling

### VS Code Extension Patterns
- **Command Registration**: Through CommandRegistry system (30 commands across 6 categories)
- **Resource Management**: Proper disposal patterns for all resource-managing classes
- **Dependency Injection**: For better testability and modularity
- **Extension Activation**: Proper activation events and lifecycle management

## 🧪 Testing Workflow Patterns

### Jest Framework Standards
- **Test Structure**: Comprehensive beforeEach/afterEach cleanup
- **Mock Patterns**: VS Code API mocking, database connection isolation
- **Coverage**: 100% test coverage for critical paths, 17/17 tests passing
- **Performance**: Query execution validation (<100ms), bundle size optimization

### Task Execution for Testing
```typescript
// Test execution with proper monitoring
run_vs_code_task("shell: Test: Run All Tests", "c:\\Users\\ct300299\\DBCode")
get_terminal_last_command()

// Look for success indicators: "17/17 passing", "All tests passed"
```

## 📊 Database Workflow Patterns

### Connection Management
- **Connection Pooling**: Always implement with proper cleanup
- **OAuth/JDBC**: Enterprise-grade authentication with Azure AD
- **Security**: Parameterized queries, never log credentials or connection strings
- **Performance**: Query caching, timeout handling, cancellation support
- **Audit Logging**: Comprehensive compliance-grade logging system

### Query Execution Standards
```typescript
// Database operations with monitoring
export class QueryExecutor {
  /**
   * Executes query with comprehensive monitoring and caching
   */
  public async executeQuery(query: string, params?: any[]): Promise<QueryResult> {
    // Performance monitoring, error handling, audit logging
  }
}
```

## 🔐 Security Workflow Patterns

### Credential Management (CRITICAL)
- **NEVER log credentials, tokens, or connection strings**
- **Use VS Code SecretStorage** for all persistent credential storage
- **Implement token rotation** and expiration handling
- **Enterprise compliance** with comprehensive audit trails

### OAuth Implementation
```typescript
export class SecureCredentialManager {
  private static readonly SECRET_KEY_PREFIX = 'redshift.credentials';
  
  constructor(private readonly secretStorage: vscode.SecretStorage) {}

  /**
   * Stores credentials securely without logging sensitive data
   */
  public async storeCredentials(profileName: string, credentials: OAuthCredentials): Promise<void> {
    // Secure storage implementation
  }
}
```

## 🏗 Architecture Workflow Patterns

### Extension Structure
- **Main Entry Point**: `src/extension.ts` - Complete activation with 8 core components
- **Chat Participant**: `src/chat/redshift-chat-participant-refactored.ts` - Modular architecture
- **Language Model Tool**: `src/redshift-language-model-tool.ts` - Full VS Code API integration
- **Command System**: 30 commands across 6 categories (Connection, Query, Schema, Security, Utility, Copilot)

### Component Organization
```
src/
├── commands/          # 30 command implementations
├── chat/             # Copilot chat participant integration  
├── connection/       # Database connectivity and pooling
├── query/            # SQL execution and management
├── schema/           # Database schema exploration
├── security/         # Authentication and audit logging
└── ui/              # VS Code UI components and tree providers
```

## 📚 Documentation Workflow Patterns

### Documentation Standards
- **Single Source of Truth**: Update existing files, never create redundant status files
- **Progressive Disclosure**: Information organized by user needs
- **Context Efficiency**: Optimized for VS Code Copilot context loading
- **Web Best Practices**: Following Write the Docs and Google Technical Writing standards

### Status Update Protocol
```powershell
# Use commit messages for tracking (not status files)
git commit -m "feat(copilot): implement natural language processing MILESTONE"
git commit -m "fix(auth): resolve OAuth token refresh issue COMPLETE"
```

## 🚀 Deployment Workflow Patterns

### Release Management
- **Automated Git Workflow**: Use VS Code task "Git: Add, Commit & Push"
- **Version Control**: Semantic versioning with proper git tags
- **Bundle Optimization**: Webpack configuration for minimal bundle size
- **Validation Pipeline**: Complete testing before release

### Packaging Standards
```json
{
  "name": "vscode-redshift-copilot-tool",
  "version": "2.1.0",
  "displayName": "Redshift Copilot Tool",
  "description": "Dual GitHub Copilot integration for Amazon Redshift"
}
```

## ⚡ Task Timing and Performance

### Maximum Wait Times
- **Git Operations**: 30 seconds maximum (typically 10-15 seconds)
- **TypeScript Compilation**: 10 seconds maximum
- **npm Commands**: 15 seconds maximum
- **Test Execution**: 30 seconds maximum (17 tests)

### Performance Targets
- **Query Execution**: <100ms for cached operations
- **Bundle Size**: <100KB (current: 50.04KB)
- **Test Success Rate**: 100% (17/17 passing)
- **Context Loading**: 60-80% faster than unoptimized frameworks

## 🎭 AI Model Selection Guidelines

**Automatically choose optimal AI model based on task complexity:**

- **GPT-4**: Complex architecture, advanced TypeScript patterns, multi-component integration
- **Claude-3**: Documentation, analysis, comprehensive explanations, long-form content
- **OpenAI o1**: Logic-heavy debugging, performance optimization, complex problem solving
- **Gemini**: Multi-file operations, large-scale refactoring, batch processing

## 🛡 Quality Assurance Standards

### Pre-Commit Checklist
- [ ] All tests pass (17/17)
- [ ] TypeScript compilation successful
- [ ] ESLint warnings resolved
- [ ] Security patterns followed (no credential logging)
- [ ] Performance requirements met
- [ ] Documentation updated appropriately

### Continuous Integration
- Automated testing on all commits
- Bundle size monitoring
- Security scanning
- Performance benchmarking
- Documentation validation

---

**This master instruction file supports the simplified workflow prompt system and provides comprehensive patterns for all development scenarios in the VS Code Redshift extension project.**
