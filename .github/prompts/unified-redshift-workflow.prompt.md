---
mode: agent
tools:
  - codebase
  - editor
  - terminal
  - workspace
  - filesystem
  - browser
  - github
  - npm
  - git
  - shell
  - debugger
  - extensions
  - settings
  - tasks
  - problems
  - search
  - references
  - symbols
  - testing
  - coverage
  - diagnostics
  - compiler
  - formatter
  - linter
  - refactor
  - intellisense
description: Unified Copilot entry point for all VS Code Redshift extension workflows - ALL TOOLS ENABLED
---

# 🚀 Unified Redshift Extension Workflow

**Single Entry Point** - Press ▶️ to start any workflow for the VS Code Redshift Extension

## ✅ **ALL TOOLS NOW CONFIGURED PERSISTENTLY**
**VS Code Settings Updated:** All 29+ tools are now automatically enabled by default in [`.vscode/settings.json`](../../.vscode/settings.json)!

*No need to manually select tools anymore - they persist across VS Code sessions*

Based on [GitHub Copilot Best Practices](https://docs.github.com/en/copilot/using-github-copilot) and [VS Code Copilot Customization](https://code.visualstudio.com/docs/copilot/copilot-customization) guidelines.

## Quick Start Menu

**Choose your workflow by uncommenting ONE section below:**

<!-- 🔧 DEVELOPMENT WORKFLOWS -->
<!--
**DEVELOPMENT**: Implement features, fix bugs, optimize code
@workspace implement [describe feature] following TypeScript patterns with audit logging
-->

<!-- 🧪 TESTING WORKFLOWS -->
<!--
**TESTING**: Run tests, debug issues, validate functionality  
@workspace run comprehensive tests and validate [specific component]
-->

<!-- 📊 DATABASE WORKFLOWS -->
<!--
**DATABASE**: Query optimization, schema analysis, SQL generation
@workspace optimize Redshift queries for [describe scenario] with performance analysis
-->

<!-- 🔐 SECURITY WORKFLOWS -->
<!--
**SECURITY**: OAuth setup, credential management, audit compliance
@workspace implement secure [authentication/authorization] following enterprise patterns
-->

<!-- 🏗️ ARCHITECTURE WORKFLOWS -->
<!--
**ARCHITECTURE**: Extension structure, command registry, UI components
@workspace review and improve [architectural component] with VS Code best practices
-->

<!-- 📚 DOCUMENTATION WORKFLOWS -->
<!--
**DOCUMENTATION**: Update docs, generate API reference, create guides
@workspace update documentation for [specific feature] with comprehensive examples
-->

<!-- 🚀 DEPLOYMENT WORKFLOWS -->
<!--
**DEPLOYMENT**: Package extension, release management, version control
@workspace prepare release for [version] with complete validation and packaging
-->

## Smart Context Loading

**Automatically applies relevant patterns based on your workflow choice:**

### 🔧 Development Context
- **Instructions**: [TypeScript Patterns](../instructions/typescript-patterns.instructions.md), [Redshift Development](../instructions/redshift-extension-dev.instructions.md)
- **Patterns**: Command registration, error handling, audit logging
- **Testing**: Unit tests, integration tests, VS Code API validation

### 🧪 Testing Context  
- **Instructions**: [Test Patterns](../instructions/test-patterns.instructions.md), [PowerShell Environment](../instructions/powershell-environment.instructions.md)
- **Validation**: 17/17 test suite, performance benchmarks, security compliance
- **Tools**: Jest framework, VS Code testing API, automated validation

### 📊 Database Context
- **Instructions**: [Database Patterns](../instructions/database-patterns.instructions.md), [Security Patterns](../instructions/security-patterns.instructions.md) 
- **Features**: OAuth/JDBC connectivity, query optimization, schema intelligence
- **Tools**: Redshift drivers, connection pooling, audit logging

### 🔐 Security Context
- **Instructions**: [Security Patterns](../instructions/security-patterns.instructions.md), [Git Workflow](../instructions/git-workflow.instructions.md)
- **Standards**: Enterprise OAuth, credential management, compliance auditing
- **Validation**: Security scanning, access control, token management

## Progressive Workflow Pattern

**Follows GitHub's "Start General, Then Get Specific" best practice:**

### 1. **Initial Context** (Automatic)
```
@workspace analyze current state of [selected workflow area]
Provide overview of existing implementation and identify opportunities
```

### 2. **Specific Planning** (Interactive)
```
Based on analysis, create detailed plan for [specific task]
Include: requirements, dependencies, implementation strategy, testing approach
```

### 3. **Implementation** (Autonomous)
```
Execute planned changes with:
- TypeScript best practices and strict typing
- Comprehensive error handling and audit logging  
- Unit tests following existing patterns
- Documentation updates where needed
```

### 4. **Validation** (Automated)
```
Run validation sequence:
- TypeScript compilation check
- ESLint validation (zero warnings)
- Test suite execution (17/17 passing)
- VS Code extension integration test
```

## Enhanced AI Model Selection

**Automatically selects optimal AI model based on workflow type:**

- **Complex Architecture**: `GPT-4 Turbo` for deep reasoning and system design
- **Performance Optimization**: `Claude-3 Sonnet` for efficiency-focused solutions
- **Natural Language Processing**: `GPT-4o` for SQL generation and user interfaces
- **Security Analysis**: `o1-preview` for thorough vulnerability assessment
- **Code Generation**: `GPT-4` for reliable, production-ready implementations

## Execution Commands

**Standard VS Code Task Integration:**

```typescript
// 1. Compile TypeScript
run_vs_code_task("shell: TypeScript: Compile", "c:\\Users\\ct300299\\DBCode")

// 2. Run Tests  
run_vs_code_task("shell: Test: Run All Tests", "c:\\Users\\ct300299\\DBCode")

// 3. Lint Code
run_vs_code_task("shell: ESLint: Lint All Files", "c:\\Users\\ct300299\\DBCode")

// 4. Git Workflow
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")
```

**Always wait for terminal availability (PS prompt) before proceeding to next step.**

## Context-Aware Variables

**Automatically configured based on project state:**

- `#file:` - Target specific files for focused operations
- `#selection` - Work with highlighted code sections  
- `#editor` - Reference active editor content
- `#workspace` - Full project context for complex operations
- `@terminal` - PowerShell environment with proper Windows syntax

## Extension Architecture Context

**Production-ready VS Code extension with:**

- **30 Commands** across 6 categories (Connection, Query, Schema, Security, Utility, Copilot)
- **Dual Copilot Integration** (Chat Participant `@redshift` + Language Model Tool)
- **Enterprise Features** (OAuth/JDBC, audit logging, connection pooling)
- **Performance Optimized** (50.04KB bundle, <100ms query execution)
- **100% Test Coverage** (17/17 tests passing consistently)

## Quick Reference Links

- **[Main Instructions](../instructions/redshift-extension-dev.instructions.md)** - Core development patterns
- **[Task Patterns](../instructions/task-timing-patterns.instructions.md)** - VS Code task execution
- **[Git Workflow](../instructions/git-workflow.instructions.md)** - Automated git operations  
- **[PowerShell Environment](../instructions/powershell-environment.instructions.md)** - Windows-specific commands

---

**🎯 Ready to start? Uncomment your desired workflow above and press ▶️**

*This unified prompt replaces 40+ individual prompts with intelligent workflow branching.*
