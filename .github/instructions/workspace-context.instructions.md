---
applyTo: "**/*"
description: "Core workspace context for VS Code Redshift extension development with PowerShell environment"
---

# Workspace Context and Architecture

**📖 Reference**: Follow [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for instruction file best practices.

## Development Environment

### Windows PowerShell Context
**CRITICAL**: This workspace uses Windows with PowerShell as the default shell.

#### PowerShell Command Chaining
- ✅ **USE**: `;` for command chaining (e.g., `npm install; npm run build`)
- ❌ **NEVER USE**: `&&` (bash/cmd syntax) - will cause errors in PowerShell
- ✅ **USE**: `|` for piping commands
- ✅ **USE**: `-and`, `-or` for logical operations

#### Correct PowerShell Examples
```powershell
# ✅ Correct command chaining
npm install; npm run build; npm test

# ✅ Correct conditional execution
if ($LASTEXITCODE -eq 0) { npm run build }

# ✅ Correct multi-line commands
npm install `
  ; npm run build `
  ; npm test

# ✅ Automated git workflow (use VS Code task)
# Task: "Git: Add, Commit & Push" - runs scripts/git-commit-push.ps1

# ❌ WRONG - Do not use bash syntax
npm install && npm run build && npm test
```

#### File Path Conventions
- Use forward slashes `/` or escaped backslashes `\\` in paths
- Windows paths: `C:\\Users\\...` or `C:/Users/...`
- Relative paths: `./src/file.ts` or `.\\src\\file.ts`

## Extension Overview
**Production-ready VS Code Redshift extension (v2.0.0+)** with dual GitHub Copilot integration:
- **Chat Participant**: `@redshift` for direct command execution
- **Language Model Tool**: `redshift-team-database-tool` for natural language operations
- **Command Registry**: 30 registered commands across 6 categories
- **Test Coverage**: 17/17 tests passing (100% success rate)

## Architecture Components

### Core Entry Points
- `src/extension.ts` - Main activation and component initialization
- `src/chat/redshift-chat-participant-refactored.ts` - Modular chat handler
- `src/redshift-language-model-tool.ts` - Copilot tool integration

### Command System (30 Commands)
Organized into 6 categories:
1. **Connection**: connect, disconnect, testConnection, manageConnections
2. **Query**: executeQuery, explainQuery, formatQuery, optimizeQuery  
3. **Schema**: refreshSchema, exploreTable, generateSelect, exportSchema
4. **Security**: viewAuditLogs, rotateTokens, validateSecurityConfig
5. **Utility**: openSettings, runDiagnostics, resetExtensionState
6. **Copilot**: showCopilotHelp, testNLP, generateSQLFromNL

### Key Services
- `QueryExecutor` - SQL execution with performance monitoring
- `SchemaExplorer` - Database schema intelligence  
- `AuditLogger` - Enterprise compliance and security logging
- `ConnectionProfileManager` - OAuth/JDBC connection management
- `CommandRegistry` - Centralized command management system

### VS Code Integration
- **Tree Providers**: Schema exploration and query history views
- **Status Bar**: Connection status and query progress indicators
- **Output Panels**: Formatted query results and debug information
- **Secret Storage**: Secure credential management

## Development Context

### Current Status
- ✅ **Production Complete**: All major features implemented
- ✅ **Dual Copilot Integration**: Both chat participant and language model tool
- ✅ **Enterprise Ready**: OAuth, audit logging, security compliance
- ✅ **Test Coverage**: Comprehensive test suite with 100% pass rate

### Enhancement Opportunities
Focus on these areas for continuous improvement:
- **Custom Instructions Framework**: Domain-specific coding patterns
- **Prompt Templates**: Reusable development workflows
- **Workspace Context Optimization**: Enhanced @workspace queries
- **Performance Monitoring**: Query execution and bundle optimization
- **Agent Mode Integration**: Leverage VS Code's agentic capabilities

## File Structure Context
```
src/
├── commands/     # 30 registered commands across 6 categories
├── chat/         # Copilot chat participant integration
├── connection/   # OAuth/JDBC connectivity and pooling
├── query/        # SQL execution and performance monitoring
├── schema/       # Database schema exploration and caching
├── security/     # Authentication, audit logging, compliance
├── ui/          # VS Code UI components and tree providers
└── test/        # Comprehensive test suite (17 tests)
```

This workspace represents a mature, production-ready extension with enterprise-grade features and comprehensive Copilot integration.