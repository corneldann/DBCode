---
applyTo: "**"
description: "Master VS Code Copilot customization framework map for the Redshift extension - entry point to all instruction and prompt files"
---

# VS Code Copilot Customization Framework Map

**Production-Ready VS Code Redshift Extension v2.0.0+**  
*Dual GitHub Copilot Integration (Chat Participant `@redshift` + Language Model Tool)*

**Entry Point**: This file serves as the unified navigation hub for all Copilot customization files in this workspace, following official VS Code best practices from [VS Code Copilot Customization Documentation](https://code.visualstudio.com/docs/copilot/copilot-customization).

## Framework Architecture

### Core Integration Components
- **Extension Status**: ✅ Production Complete (v2.0.0+)
- **Codebase**: 8,000+ lines across 40+ TypeScript files
- **Commands**: 30 registered commands across 6 categories
- **Test Coverage**: 17/17 tests passing (100% success rate)
- **Environment**: Windows PowerShell with enterprise compliance

## Instruction Files Directory

### Core Development Patterns
| File | Scope | Description |
|------|-------|-------------|
| [Redshift Extension Development](./instructions/redshift-extension-dev.instructions.md) | `**/*.{ts,js,json}` | Main extension architecture, component patterns, and production guidelines |
| [TypeScript Patterns](./instructions/typescript-patterns.instructions.md) | `**/*.{ts,tsx}` | Strict TypeScript with JSDoc, interfaces, and performance patterns |
| [VS Code Commands](./instructions/vscode-commands.instructions.md) | `**/commands/**/*.ts` | Command registry system with 30 commands across 6 categories |
| [Database Patterns](./instructions/database-patterns.instructions.md) | `**/connection/**/*.ts, **/query/**/*.ts` | OAuth/JDBC connectivity, query optimization, and schema management |

### Security and AI Integration
| File | Scope | Description |
|------|-------|-------------|
| [Security Patterns](./instructions/security-patterns.instructions.md) | `**/security/**/*.ts` | Audit logging, credential management, and compliance requirements |
| [AI Integration Patterns](./instructions/ai-integration-patterns.instructions.md) | `**/chat/**/*.ts, **/ai/**/*.ts` | Copilot chat participant and language model tool integration |
| [Workspace Context](./instructions/workspace-context.instructions.md) | `**` | Project structure, file organization, and development environment |

### Framework and Process Management
| File | Scope | Description |
|------|-------|-------------|
| [Copilot Best Practices](./instructions/copilot-best-practices.instructions.md) | `**/*.{instructions.md,prompt.md}` | VS Code Copilot customization standards and official guidelines compliance |
| [Task Timing Patterns](./instructions/task-timing-patterns.instructions.md) | `**/*` | Task execution timing patterns and best practices for VS Code operations |
| [Git Workflow](./instructions/git-workflow.instructions.md) | `**/*` | Automated git workflow with VS Code tasks for seamless development |

## Prompt Files Directory

### Main Entry Point
| **Central Hub** | **[Main Copilot Workflow](./prompts/main-copilot-workflow.prompt.md)** | **Unified entry point connecting all 11 instruction files and 21 prompt files into one comprehensive workflow** |
|----------------|----------|-------------|

### Development Workflows
| Category | Files | Description |
|----------|-------|-------------|
| **Core Development** | [Agent Workflow](./prompts/agent-workflow.prompt.md), [Feature Implementation](./prompts/feature-implementation.prompt.md) | Multi-step development processes and feature creation templates |
| **Testing & QA** | [Testing Workflow](./prompts/testing-workflow.prompt.md), [Create Comprehensive Tests](./prompts/create-comprehensive-tests.prompt.md) | Test creation patterns and quality assurance processes |
| **Debugging** | [Debugging Workflow](./prompts/debugging-workflow.prompt.md), [Extension Debugging](./prompts/extension-debugging.prompt.md), [Troubleshooting Debug](./prompts/troubleshooting-debug.prompt.md) | Systematic debugging approaches and issue resolution |

### Database & Query Operations
| Category | Files | Description |
|----------|-------|-------------|
| **Connection Management** | [Debug Connection Issues](./prompts/debug-connection-issues.prompt.md), [Implement Connection Profiles](./prompts/implement-connection-profiles.prompt.md) | OAuth/JDBC troubleshooting and profile management |
| **Query Operations** | [SQL Generation](./prompts/sql-generation.prompt.md), [Optimize Redshift Query](./prompts/optimize-redshift-query.prompt.md) | AI-powered SQL assistance and performance optimization |
| **OAuth Integration** | [OAuth ODBC Driver Activation](./prompts/oauth-odbc-driver-activation.prompt.md) | Enterprise OAuth flow implementation |

### Code Quality & Performance
| Category | Files | Description |
|----------|-------|-------------|
| **Code Review** | [Code Review](./prompts/code-review.prompt.md) | Quality assessment and improvement suggestions |
| **Performance** | [Performance Optimization](./prompts/performance-optimization.prompt.md) | Query execution, bundle size, and caching optimization |
| **UI Components** | [Create VS Code UI Components](./prompts/create-vscode-ui-components.prompt.md) | TreeDataProvider and VS Code UI patterns |

### Advanced Workflows
| Category | Files | Description |
|----------|-------|-------------|
| **Command Implementation** | [Command Implementation](./prompts/command-implementation.prompt.md) | CommandRegistry patterns for new commands |
| **Feature Development** | [Feature Development](./prompts/feature-development.prompt.md) | End-to-end feature creation process |
| **Continuous Development** | [Continuous Development](./prompts/continuous-development.prompt.md) | Ongoing development and maintenance workflows |

### Framework Testing & Validation
| Category | Files | Description |
|----------|-------|-------------|
| **Framework Validation** | [Copilot Framework Validation](./prompts/copilot-framework-validation.prompt.md) | Test instruction/prompt file integration and framework compliance |
| **Environment Testing** | [PowerShell Environment Test](./prompts/powershell-environment-test.prompt.md) | Validate PowerShell syntax patterns and command compliance |

## 🛠️ VS Code Settings Configuration

### Current Copilot Settings (Aligned with Official Documentation)
```json
{
  // Enable custom instructions and prompt files (Official VS Code Settings)
  "github.copilot.chat.useInstructionFiles": true,
  "github.copilot.chat.instructionFiles": [
    ".github/instructions/**/*.instructions.md"
  ],
  "github.copilot.chat.promptFiles": [
    ".github/prompts/**/*.prompt.md"
  ],
  
  // Workspace-specific code generation instructions
  "github.copilot.chat.codeGeneration.instructions": [
    {
      "text": "This is a Windows PowerShell environment. Always use semicolons (;) for command chaining, never && (bash syntax)."
    },
    {
      "text": "Use TypeScript strict mode with explicit return types and comprehensive JSDoc documentation."
    },
    {
      "text": "Follow the VS Code Redshift extension patterns with 30 commands across 6 categories, OAuth/JDBC connectivity, and dual Copilot integration."
    }
  ]
}
```

## 🚀 Usage Patterns

### For Chat Interactions
1. **Quick Access**: Type `@redshift` in VS Code Chat for extension-specific assistance
2. **Instruction Reference**: Use "Add Context > Instructions" in Chat view to attach specific instruction files
3. **Prompt Execution**: Type `/prompt-name` in chat or run `Chat: Run Prompt` command
4. **File References**: Reference code files using `#filename.ts` syntax in prompts

### For Development Tasks
1. **New Features**: Start with [Feature Implementation](./prompts/feature-implementation.prompt.md) prompt
2. **Debugging**: Use [Debugging Workflow](./prompts/debugging-workflow.prompt.md) for systematic troubleshooting
3. **Testing**: Apply [Testing Workflow](./prompts/testing-workflow.prompt.md) for comprehensive test creation
4. **Performance**: Leverage [Performance Optimization](./prompts/performance-optimization.prompt.md) for optimization tasks

### For Code Generation
1. **Commands**: Follow [VS Code Commands](./instructions/vscode-commands.instructions.md) patterns for new command implementation
2. **Database Operations**: Apply [Database Patterns](./instructions/database-patterns.instructions.md) for connection and query logic
3. **Security**: Implement [Security Patterns](./instructions/security-patterns.instructions.md) for audit logging and compliance
4. **TypeScript**: Use [TypeScript Patterns](./instructions/typescript-patterns.instructions.md) for strict typing and documentation

## 🔍 Navigation Quick Reference

### Development Context Files
- **Main Architecture**: [`redshift-extension-dev.instructions.md`](./instructions/redshift-extension-dev.instructions.md)
- **Code Patterns**: [`typescript-patterns.instructions.md`](./instructions/typescript-patterns.instructions.md)
- **Environment Setup**: [`workspace-context.instructions.md`](./instructions/workspace-context.instructions.md)

### Framework & Process Files
- **Copilot Best Practices**: [`copilot-best-practices.instructions.md`](./instructions/copilot-best-practices.instructions.md)
- **Task Timing**: [`task-timing-patterns.instructions.md`](./instructions/task-timing-patterns.instructions.md)
- **Git Workflow**: [`git-workflow.instructions.md`](./instructions/git-workflow.instructions.md)

### Specialized Workflows
- **Database Integration**: [`database-patterns.instructions.md`](./instructions/database-patterns.instructions.md)
- **Security Implementation**: [`security-patterns.instructions.md`](./instructions/security-patterns.instructions.md)
- **AI Integration**: [`ai-integration-patterns.instructions.md`](./instructions/ai-integration-patterns.instructions.md)

### Command Reference
- **Command System**: [`vscode-commands.instructions.md`](./instructions/vscode-commands.instructions.md)
- **Implementation Guide**: [`command-implementation.prompt.md`](./prompts/command-implementation.prompt.md)

## 📊 Framework Metrics

- **Total Instruction Files**: 11 (covering all development aspects, framework management, and process automation)
- **Total Prompt Files**: 21 (including main entry workflow + specialized workflows, templates, and validation tools)
- **Main Entry Point**: [`main-copilot-workflow.prompt.md`](./prompts/main-copilot-workflow.prompt.md) - unified hub for all workflows
- **Coverage Areas**: Development, Testing, Debugging, Database, Security, Performance, UI, Framework Management, Validation
- **VS Code Integration**: Full compliance with official Copilot customization standards

---

> 💡 **Pro Tip**: This framework follows the official VS Code Copilot customization best practices. All instruction files use proper front matter with `applyTo` patterns, and prompt files include metadata for optimal AI assistance. Reference this map whenever you need to understand the project structure or find the right template for your task.

*Last Updated: June 5, 2025 - Based on VS Code Copilot Customization Documentation v2025*
