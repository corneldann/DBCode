---
applyTo: "src/**/*.{ts,js}"
description: "Production VS Code extension for Amazon Redshift with dual Copilot integration and task management"
---

# VS Code Redshift Extension Development Guidelines

You are working on a **production-ready VS Code extension** (v2.0.0+) that provides comprehensive dual GitHub Copilot integration for Amazon Redshift databases. This is a mature, enterprise-grade extension with advanced OAuth/JDBC connectivity and AI-powered database operations.

## Required VS Code Tasks Setup

**CRITICAL**: Before using any VS Code task automation, ensure these tasks exist in `.vscode/tasks.json`:

### Essential Tasks
```json
{
    "command": "scripts\\git-commit-push.ps1",
    "label": "Git: Add, Commit & Push",
    "type": "shell",
    "group": "build"
},
{
    "command": "npm run compile",
    "label": "TypeScript: Compile", 
    "type": "shell",
    "group": "build",
    "problemMatcher": "$tsc"
},
{
    "command": "npm run test",
    "label": "Test: Run All Tests",
    "type": "shell",
    "group": "test"
}
```

### Standard Task Execution Pattern
**ALWAYS use this pattern for VS Code tasks:**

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

## Project Architecture Overview

### Core Integration Types
- **Chat Participant** (`@redshift`) - Interactive command execution with natural language processing
- **Language Model Tool** - AI-powered SQL assistance available in Copilot's "Select Tools" feature

### Production Status: COMPLETE (v2.0.0+)
This extension is production-ready with 8,000+ lines of enterprise-grade TypeScript code across 40+ source files.

## Core Components (Implementation Complete)

### Extension Infrastructure
- **Main Entry Point**: [`src/extension.ts`](../src/extension.ts) (493 lines) - Complete activation with 8 core components
- **Chat Participant**: [`src/chat/redshift-chat-participant-refactored.ts`](../src/chat/redshift-chat-participant-refactored.ts) (187 lines) - Modular architecture with command parsing
- **Language Model Tool**: [`src/redshift-language-model-tool.ts`](../src/redshift-language-model-tool.ts) (387 lines) - Full VS Code API integration
- **JDBC OAuth Bridge**: [`src/redshift-jdbc-oauth-tool.ts`](../src/redshift-jdbc-oauth-tool.ts) (373 lines) - DBeaver-compatible OAuth flow
- **JDBC Helper**: [`src/redshift-jdbc-helper.ts`](../src/redshift-jdbc-helper.ts) - Native Java JDBC bridge

### Database Operations
- **Query Executor**: [`src/query/query-executor.ts`](../src/query/query-executor.ts) (398 lines) - Performance monitoring, cancellation, caching
- **Query History**: [`src/query/query-history.ts`](../src/query/query-history.ts) (200+ lines) - Full history management with favorites
- **Result Formatter**: [`src/query/result-formatter.ts`](../src/query/result-formatter.ts) (200+ lines) - Multi-format export support

### Schema Intelligence
- **Schema Explorer**: [`src/schema/schema-explorer.ts`](../src/schema/schema-explorer.ts) (891 lines) - Comprehensive metadata management with caching
- **AI SQL Assistant**: [`src/ai/sql-assistant.ts`](../src/ai/sql-assistant.ts) (387 lines) - AI-powered query generation and optimization

### Enterprise Features
- **Profile Manager**: [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) (439 lines) - Enterprise connection management
- **Audit Logger**: [`src/security/audit-logger.ts`](../src/security/audit-logger.ts) (713 lines) - Compliance-grade logging system
- **Tree Providers**: [`src/ui/schema-tree-provider.ts`](../src/ui/schema-tree-provider.ts) (377 lines) - VS Code sidebar integration
- **Status Manager**: [`src/ui/status-bar-manager.ts`](../src/ui/status-bar-manager.ts) - Real-time connection status

## Command System (30 Commands Complete)

### Command Categories
1. **Connection Commands** (6): connect, disconnect, testConnection, manageConnections, switchProfile, createProfile
2. **Query Commands** (8): executeQuery, explainQuery, formatQuery, optimizeQuery, saveQuery, exportResults, queryHistory, cancelQuery
3. **Schema Commands** (6): refreshSchema, exploreTable, generateSelect, exportSchema, viewDDL, analyzeTable
4. **Security Commands** (4): viewAuditLogs, rotateTokens, validateSecurityConfig, exportAuditReport
5. **Utility Commands** (3): openSettings, runDiagnostics, resetExtensionState
6. **Copilot Commands** (10): showCopilotHelp, clearCopilotSession, testNLP, generateSQLFromNL, showCopilotSessionStatus, openCopilotChat, generatePLpgSQLProcedure, generatePLpgSQLFunction, validateRedshiftCompatibility, showPLpgSQLBestPractices

### Command Implementation Pattern
```typescript
export class ExampleCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.example',
        title: 'Example Command',
        description: 'Description of what this command does',
        category: 'utility',
        icon: '$(symbol-function)',
        tooltip: 'Tooltip text'
    };
    
    async execute(context?: CommandContext): Promise<CommandResult> {
        try {
            // Implementation with proper error handling
            // Use this.updateStatusBar() for status updates
            // Use this.logInfo/logError() for audit logging
            // Return CommandResult with success/failure status
        } catch (error) {
            this.logError('Command failed', error as Error);
            return {
                success: false,
                message: `Command failed: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}
```

## Development Standards

### Windows PowerShell Environment
- **CRITICAL**: This is a Windows PowerShell environment
- **Use semicolons (;) for command chaining**: `npm test; npm run compile`
- **Never use && (bash syntax)**: `npm test && npm run compile`
- **Automated Git Workflow**: Use VS Code task "Git: Add, Commit & Push" for seamless git operations

### VS Code Task Execution Pattern for Redshift Extension Development
**ALWAYS use this standardized pattern for all VS Code task execution in extension development**:

```typescript
// 1. Execute VS Code task
run_vs_code_task("task-id", "workspace-folder")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: specific completion messages, test results, or build completion
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("error") || output.includes("failed")) {
    throw new Error(`Task failed: ${output}`)
}
```

### Task-Specific Success Indicators
Apply this pattern with specific success indicators for:

- **Git Operations**: `"=== SUCCESS ==="`, `"Git workflow completed successfully!"`, `"All changes have been committed and pushed"`
- **TypeScript Compilation**: `"Compilation complete"`, `"0 errors"`, `"Build completed"`
- **Test Execution**: `"17/17 passing"`, `"All tests passed"`, `"Tests completed successfully"`
- **Database Operations**: `"Database tests passed"`, `"Connection verified"`, `"OAuth tests passed"`
- **Extension Packaging**: `"Package created successfully"`, `"Extension built"`

### Legacy Pattern (DEPRECATED)
```typescript
// INCORRECT: Old immediate check pattern - DO NOT USE
const taskResult = await run_vs_code_task("Git: Add, Commit & Push");
// Immediately declaring success without waiting - THIS CAUSES ISSUES
```

### TypeScript Guidelines
- Use strict TypeScript with explicit return types for all functions
- Implement comprehensive error handling with actionable error messages
- Use interfaces for data structures and enforce type safety
- Follow async/await patterns instead of Promise.then() chains
- Apply proper JSDoc comments for all public methods and interfaces

### VS Code Extension Patterns
- Always use VS Code's SecretStorage API for credential persistence
- Implement proper activation events and extension lifecycle management
- Use VS Code's Configuration API for all settings management
- Follow VS Code's UI guidelines for custom views, panels, and tree providers
- Register all commands, views, and providers in the extension manifest

### Security Implementation
- Never log sensitive credentials, tokens, or query data in plaintext
- Implement robust token refresh mechanisms for OAuth flows
- Add comprehensive audit trails for all database operations
- Use secure OAuth flows compatible with enterprise identity providers
- Encrypt sensitive data before storage using VS Code's built-in mechanisms

### Performance Optimization
- Cache schema metadata to minimize database round trips
- Implement connection pooling for efficient resource utilization
- Use pagination for large result sets and schema browsing
- Add query timeout handling and user-initiated cancellation support
- Monitor and log performance metrics for optimization insights

### User Experience Principles
- Provide clear progress indicators for all long-running operations
- Offer meaningful follow-up suggestions in chat interactions
- Support both expert and beginner user workflows with adaptive interfaces
- Maintain session state and connection persistence across VS Code restarts
- Implement graceful degradation when services are unavailable

## Core Interface Definitions

Reference these production-ready interfaces when implementing new features:

### Connection Management
```typescript
// From src/connection/profile-manager.ts
interface ConnectionProfile {
    id: string;
    name: string;
    host: string;
    database: string;
    tenantId: string;
    clientId: string;
    region: string;
    description?: string;
    tags?: string[];
    createdAt: Date;
    lastUsed?: Date;
    isFavorite: boolean;
    isDefault: boolean;
}
```

### Query Operations
```typescript
// From src/query/query-executor.ts
interface QueryResult {
    data: any[][];
    columns: ColumnInfo[];
    executionTime: number;
    rowCount: number;
    queryId?: string;
    performance?: QueryPerformance;
    metadata?: QueryMetadata;
}
```

### Command System
```typescript
// From src/commands/command-registry.ts
interface CommandMetadata {
    id: string;
    title: string;
    description: string;
    category: 'connection' | 'query' | 'schema' | 'security' | 'utility' | 'copilot';
    icon?: string;
    tooltip?: string;
    keybinding?: string;
    when?: string;
}

interface CommandResult {
    success: boolean;
    message: string;
    data?: any;
    error?: Error;
    showNotification?: boolean;
}
```

## File Structure Overview

```typescript
src/
├── extension.ts                     // Main activation (493 lines)
├── redshift-jdbc-oauth-tool.ts      // OAuth/JDBC bridge (373 lines)
├── redshift-language-model-tool.ts  // Copilot tool integration (387 lines)
├── redshift-jdbc-helper.ts          // Java JDBC helper
├── chat/                            // Chat participant system
│   ├── redshift-chat-participant-refactored.ts  // Main orchestrator (187 lines)
│   ├── session-manager.ts           // Session persistence (114 lines)
│   ├── command-parser.ts            // NLP command parsing (113 lines)
│   ├── command-handlers.ts          // Command implementations (416 lines)
│   └── interfaces.ts                // Type definitions
├── commands/                        // Command system (30 commands)
│   ├── command-registry.ts          // Command infrastructure (214 lines)
│   ├── copilot-commands.ts          // Copilot integration commands (1000+ lines)
│   ├── connection-commands.ts       // Database connection commands
│   ├── query-commands.ts            // SQL execution commands
│   ├── schema-commands.ts           // Schema exploration commands
│   ├── security-commands.ts         // Security and audit commands
│   └── utility-commands.ts          // Utility and diagnostic commands
├── query/                           // Query management system
│   ├── query-executor.ts            // Advanced execution engine (398 lines)
│   ├── query-history.ts             // History management (200+ lines)
│   └── result-formatter.ts          // Multi-format export (200+ lines)
├── schema/                          // Schema intelligence
│   └── schema-explorer.ts           // Comprehensive metadata (891 lines)
├── connection/                      // Profile management
│   └── profile-manager.ts           // Enterprise profiles (439 lines)
├── ui/                             // VS Code integration
│   ├── schema-tree-provider.ts      // Sidebar tree view (377 lines)
│   └── status-bar-manager.ts       // Status indicators
├── ai/                             // AI assistance
│   └── sql-assistant.ts            // Query generation (387 lines)
├── security/                       // Compliance & audit
│   └── audit-logger.ts             // Enterprise logging (713 lines)
├── sql/                            // SQL enhancements
│   └── redshift-sql-enhancements.ts // PL/pgSQL support (729 lines)
├── auth/                           // Authentication types
│   └── types.ts                    // OAuth interfaces
├── interfaces/                     // Type definitions
├── utils/                          // Utility modules
├── test/                           // Test suites (17 tests passing)
└── jdbc/                           // Java integration
```

## Testing Standards

### Test Coverage Requirements
- Maintain 100% test coverage for critical paths
- Include unit tests for all command implementations
- Test both success and failure scenarios
- Validate audit logging and security compliance
- Test VS Code API integration properly

### Current Test Status: 17/17 Tests Passing
```
Extension Test Suite: 1 test
Custom dbcode Redshift Driver Extension: 5 tests  
Redshift JDBC Extension Tests: 11 tests
```

## PL/pgSQL Support (Complete)

### Redshift SQL Enhancements
The extension includes comprehensive PL/pgSQL support through `src/sql/redshift-sql-enhancements.ts` (729 lines):

- **RedshiftSQLValidator**: Compatibility checking for Redshift SQL dialect
- **RedshiftPLpgSQLHelper**: Template generation for procedures and functions
- **RedshiftSQLFormatter**: Redshift-specific SQL optimizations
- **Data Type Support**: Complete mapping of Redshift-supported PostgreSQL types
- **Best Practices**: Comprehensive guidelines for PL/pgSQL in Redshift environment

### Available PL/pgSQL Commands
1. **Generate PL/pgSQL Procedure** (`redshift.generatePLpgSQLProcedure`)
2. **Generate PL/pgSQL Function** (`redshift.generatePLpgSQLFunction`)
3. **Validate Redshift Compatibility** (`redshift.validateRedshiftCompatibility`)
4. **Show PL/pgSQL Best Practices** (`redshift.showPLpgSQLBestPractices`)

## Dual Copilot Integration Architecture

### Chat Participant (`@redshift`)
- Natural language command processing
- Context-aware query generation
- Session state management
- Interactive database exploration

### Language Model Tool (`redshift-team-database-tool`)
- Available in "Select Tools" in GitHub Copilot Chat
- Provides database schema context
- Enables AI-powered SQL assistance
- Integrates with VS Code's language model APIs

## Best Practices for AI-Assisted Development

### When implementing new features:
1. **Follow established patterns** from existing components in src/
2. **Include comprehensive error handling** with proper error types
3. **Add audit logging** for all database operations
4. **Implement proper TypeScript typing** with interfaces
5. **Add JSDoc documentation** for all public methods
6. **Include unit tests** following existing test patterns
7. **Register commands** through CommandRegistry system
8. **Use SecretStorage** for any credential handling
9. **Follow OAuth/JDBC patterns** for database connectivity
10. **Wait proper time for task completion** and verify results

### Code Generation Guidelines
- Use the existing command patterns from `src/commands/`
- Implement proper VS Code UI integration (progress, status bar, notifications)
- Follow the established error handling patterns with CommandResult
- Include comprehensive JSDoc comments
- Use TypeScript strict mode with explicit return types
- Implement proper disposal patterns for resources

## Enterprise Production Readiness

This extension is production-ready with:
- Enterprise OAuth/JDBC connectivity
- Comprehensive audit logging and compliance
- 30 registered commands across 6 categories
- Dual GitHub Copilot integration
- 17/17 tests passing (100% success rate)
- Multiple VSIX releases available
- Complete PL/pgSQL support for Amazon Redshift
- Schema intelligence with caching
- Performance monitoring and optimization
- Security-first design with credential encryption

---

*This extension represents a complete, production-ready solution for Amazon Redshift development in VS Code with cutting-edge AI integration.*