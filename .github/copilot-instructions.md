# VS Code Redshift Extension Development Instructions

This is a production-ready VS Code extension (v2.0.0+) for Amazon Redshift with dual GitHub Copilot integration.

## Copilot Customization Guidelines

**Official Reference**: Always refer to [VS Code Copilot Customization Documentation](https://code.visualstudio.com/docs/copilot/copilot-customization) for the latest guidelines on instruction files, prompt files, and custom instructions.

**Settings Configuration**: This workspace follows VS Code's official patterns:
- `github.copilot.chat.codeGeneration.useInstructionFiles: true`
- `chat.promptFiles: true` 
- `chat.instructionsFilesLocations: [".github/instructions"]`
- `chat.promptFilesLocations: [".github/prompts"]`

**Instruction File Standards**: All `.instructions.md` files include proper Front Matter with `applyTo` patterns and descriptive metadata following VS Code best practices. See [Copilot Best Practices](instructions/copilot-best-practices.instructions.md) for complete guidelines.

**Updates**: When modifying instructions or prompts, always reference the [VS Code Copilot Customization Documentation](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for the latest standards and validate changes follow established patterns.

## Development Environment

**Important**: This is a Windows PowerShell environment. Always use semicolons (;) for command chaining, never && (bash syntax).
- Correct: `npm test; npm run compile`
- Incorrect: `npm test && npm run compile`
- **Automated Git Workflow**: Use VS Code task "Git: Add, Commit & Push" for seamless git operations
- **Task Timing**: Maximum 30 seconds wait for git operations; typically 10-15 seconds is sufficient
- **Terminal Completion**: Always wait for the terminal to reflect that the command finished and that will always be when the terminal is available again to input a new command i.e. displays PS C:\Users\ct300299\DBCode>

### VS Code Task Execution Pattern
Always use this pattern for task execution:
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

## Project Context

**Extension Status**: PRODUCTION COMPLETE v2.0.0
- **Dual Copilot Integration**: Chat Participant (`@redshift`) + Language Model Tool (`redshift-team-database-tool`)
- **Enterprise Features**: OAuth/JDBC connectivity, audit logging, schema intelligence, command registry
- **Codebase**: 8,000+ lines across 40+ TypeScript files with 30 registered commands
- **Test Coverage**: 17/17 tests passing (100% success rate)

## Core Technologies & Standards

### TypeScript Development
- Use strict TypeScript configuration with explicit return types
- Implement comprehensive JSDoc comments for all public methods
- Prefer interfaces over type aliases for data structures
- Use readonly modifiers for immutable data
- Leverage optional chaining (?.) and nullish coalescing (??) operators

### VS Code Extension Patterns
- Follow VS Code API best practices for activation events
- Use SecretStorage for credential management (never log credentials)
- Implement proper disposal patterns for resources
- Register commands through CommandRegistry system (30 commands across 6 categories)
- Use TreeDataProvider for custom views

### Database Operations
- Always implement connection pooling and caching
- Include comprehensive audit logging for compliance
- Use parameterized queries to prevent SQL injection
- Implement query cancellation for long-running operations
- Follow OAuth 2.0 best practices for authentication

### Security & Compliance
- Never log sensitive credentials or connection strings
- Use VS Code SecretStorage for persistent credentials
- Implement token rotation and expiration handling
- Follow enterprise security compliance requirements
- Include comprehensive audit trails

## Architecture Overview

### Command System (30 Commands)
Commands are organized into 6 categories:
1. **Connection**: connect, disconnect, testConnection, manageConnections
2. **Query**: executeQuery, explainQuery, formatQuery, optimizeQuery
3. **Schema**: refreshSchema, exploreTable, generateSelect, exportSchema
4. **Security**: viewAuditLogs, rotateTokens, validateSecurityConfig
5. **Utility**: openSettings, runDiagnostics, resetExtensionState
6. **Copilot**: showCopilotHelp, testNLP, generateSQLFromNL

### File Organization
```
src/
├── commands/          # Command implementations (30 commands)
├── chat/             # Copilot chat participant integration
├── connection/       # Database connectivity and pooling
├── query/            # SQL execution and management
├── schema/           # Database schema exploration
├── security/         # Authentication and audit logging
├── ui/              # VS Code UI components and tree providers
└── test/            # Comprehensive test suite (17 tests)
```

## Development Patterns

### Error Handling
- Use ErrorAnalyzer patterns for consistent error processing
- Provide user-friendly error messages with actionable guidance
- Implement graceful degradation for network failures
- Include error recovery suggestions in chat responses

### Performance Requirements
- Query execution under 100ms for cached operations
- Bundle size optimization (target < 10MB)
- Efficient schema caching with TTL
- Connection pooling for multiple queries

### AI Integration
- Create domain-specific instruction files for database patterns
- Build reusable prompt templates for common tasks
- Optimize workspace context for accurate @workspace queries
- Leverage agent mode for complex multi-file operations

## Code Generation Guidelines

When generating code for this extension:

1. **Follow established patterns** from existing components in src/
2. **Include comprehensive error handling** with ErrorAnalyzer patterns
3. **Add audit logging** for all database operations
4. **Implement proper TypeScript typing** with interfaces
5. **Add JSDoc documentation** for all public methods
6. **Include unit tests** following existing test patterns
7. **Register commands** through CommandRegistry system
8. **Use SecretStorage** for any credential handling
9. **Follow OAuth/JDBC patterns** for database connectivity
10. **Include performance monitoring** where applicable

## Testing Standards

- Maintain 100% test coverage for critical paths
- Include unit tests for all components
- Test both success and failure scenarios
- Validate audit logging and security compliance
- Test VS Code API integration properly
