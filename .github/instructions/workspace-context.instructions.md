---
applyTo: "src/**/*.ts"
description: "Core workspace context for VS Code Redshift extension TypeScript development with documentation pollution prevention"
---

# Workspace Context and Architecture

**Reference**: Follow [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for instruction file best practices.

## ⚠️ CRITICAL: Documentation Pollution Prevention

### Status File Creation Rules
**NEVER CREATE NEW STATUS FILES** - This project implements web documentation best practices:

#### Prohibited File Types
- ❌ No new `*complete*.md`, `*success*.md`, `*accomplished*.md` files
- ❌ No new `*mission*.md`, `*status*.md`, `*progress*.md` files  
- ❌ No new `*milestone*.md`, `*update*.md`, `*summary*.md` files
- ❌ No duplicate documentation or redundant status tracking

#### Required Status Update Protocol
Instead of creating files, use these methods:

1. **Update Existing Files Only**:
   - `docs/PROJECT-STATUS.md` - Single source of truth
   - `README.md` - Status badges and quick links
   - `package.json` - Version and description updates
   - Source file headers - Dynamic status comments

2. **Use Automated Status Tracking**:
   - Run `Status: Update Automated Tracking` VS Code task
   - Use `Status: Create Production Tag` for milestones
   - Use `Status: Create Release Tag` for production releases
   - Use `Status: Create Documentation Tag` for doc improvements
   - Execute `scripts\status-automation.ps1` with appropriate action and tag type

3. **Automated Git Tagging System**:
   ```powershell
   # Milestone tagging
   .\scripts\status-automation.ps1 -Action tag -TagType milestone
   
   # Release tagging  
   .\scripts\status-automation.ps1 -Action tag -TagType release
   
   # Feature tagging
   .\scripts\status-automation.ps1 -Action tag -TagType feature
   
   # Documentation tagging
   .\scripts\status-automation.ps1 -Action tag -TagType docs
   ```

4. **VS Code Task Automation Pattern**:
   ```typescript
   // ALWAYS use this pattern for automated tasks
   run_vs_code_task("task-id", "workspace-folder")
   get_terminal_last_command()  // Wait for completion and check output
   
   // Example: Git workflow
   run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")
   get_terminal_last_command()  // Check for "=== SUCCESS ==="
   
   // Example: Status updates  
   run_vs_code_task("shell: Status: Update Automated Tracking", "c:\\Users\\ct300299\\DBCode")
   get_terminal_last_command()  // Verify completion
   ```

5. **Conventional Commit Messages**:
   - Use `.gitmessage` template for consistent formatting
   - Include status keywords: MILESTONE, COMPLETE, OPTIMIZE
   - Reference automated tracking in commit descriptions
   - Use git commit messages with conventional format
   - Update status via VS Code tasks, not manual scripts

3. **Proper Status Recording**:
   ```typescript
   // Update source file headers with status
   // CURRENT STATUS: Production Ready v2.0.0
   // LAST UPDATED: 2025-06-08
   // TESTS: 17/17 passing
   ```

6. **Git-Based Progress Tracking**:
   ```typescript
   // Use VS Code tasks for git operations
   run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")
   get_terminal_last_command()  // Check for completion
   
   // Use automated tagging via tasks
   run_vs_code_task("shell: Status: Create Production Tag", "c:\\Users\\ct300299\\DBCode")
   get_terminal_last_command()  // Verify tag creation
   ```

### Context Efficiency Requirements
This extension maintains **100% context pollution elimination** for VS Code Copilot:
- Semantic searches return only relevant source files
- No redundant status documentation in search results
- Optimized context targeting for instruction files
- Archive historical documents in `docs/archive/`

## Development Environment

### Windows PowerShell Context
**CRITICAL**: This workspace uses Windows with PowerShell as the default shell.

#### PowerShell Command Chaining
- **USE**: `;` for command chaining (e.g., `npm install; npm run build`)
- **NEVER USE**: `&&` (bash/cmd syntax) - will cause errors in PowerShell
- **USE**: `|` for piping commands
- **USE**: `-and`, `-or` for logical operations

#### Correct PowerShell Examples
```powershell
# Correct command chaining
npm install; npm run build; npm test

# Correct conditional execution
if ($LASTEXITCODE -eq 0) { npm run build }

# Correct multi-line commands
npm install `
  ; npm run build `
  ; npm test

# Automated git workflow (use VS Code task)
# Task: "Git: Add, Commit & Push" - runs scripts/git-commit-push.ps1

# WRONG - Do not use bash syntax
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
- **Production Complete**: All major features implemented
- **Dual Copilot Integration**: Both chat participant and language model tool
- **Enterprise Ready**: OAuth, audit logging, security compliance
- **Test Coverage**: Comprehensive test suite with 100% pass rate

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