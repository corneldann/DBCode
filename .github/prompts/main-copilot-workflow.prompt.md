---
mode: 'agent'
tools: ['codebase', 'editor', 'terminal', 'workspace']
description: 'Main VS Code Redshift extension workflow with comprehensive task management'
---

# Main Copilot Workflow - Redshift Extension Central Hub

**Official Guidelines**: This prompt follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) with proper task management.

**Enhanced Features**: Integrates [GitHub Copilot Official Documentation](https://docs.github.com/en/copilot/using-github-copilot) best practices for multi-model support, Copilot Spaces, and coding agent capabilities.

## 🚀 GitHub Copilot Enhancement Features (June 2025)

### AI Model Selection Strategy
**Apply [Model Selection Guidelines](../instructions/copilot-model-selection.instructions.md)**:
- **Schema Analysis**: Use GPT-4 Turbo for complex database relationships
- **Query Optimization**: Leverage Claude-3 Sonnet for performance-focused improvements  
- **Natural Language SQL**: Utilize GPT-4o for language understanding
- **Security Analysis**: Apply o1-preview for deep reasoning on vulnerabilities

### Enhanced Prompt Engineering
**Follow [Prompt Engineering Patterns](../instructions/prompt-engineering-patterns.instructions.md)**:
- **Context-First Pattern**: Always provide database context before operations
- **Structured Request Pattern**: Use consistent formatting for complex requests
- **Progressive Complexity Pattern**: Build complexity incrementally
- **Validation-Driven Prompts**: Ensure code meets quality standards

### Copilot Spaces Integration
**Implement [Spaces Integration Patterns](../instructions/copilot-spaces-integration.instructions.md)**:
- **Team Collaboration**: Share schema contexts and query libraries
- **Workspace Optimization**: Enhanced `@workspace` queries with database metadata
- **Repository Indexing**: Semantic search across database documentation
- **Knowledge Sharing**: Distribute database expertise across team members

### Coding Agent Capabilities
- **Multi-Step Workflows**: Complex database operations across multiple files
- **Automated Testing**: Generate comprehensive test suites for database operations
- **Documentation Updates**: Synchronize schema changes with documentation
- **Quality Assurance**: Automated code review and optimization suggestions

## ⚠️ REQUIRED: VS Code Task Management Setup

**BEFORE ANY WORKFLOW OPERATIONS, ensure these tasks exist in `.vscode/tasks.json`:**

### Critical Workflow Tasks
```json
{
    "label": "Git: Add, Commit & Push",
    "command": "scripts\\git-commit-push.ps1",
    "type": "shell",
    "group": "build",
    "isBackground": false
},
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
    "label": "ESLint: Lint All Files", 
    "command": "npm run lint",
    "type": "shell",
    "group": "build",
    "problemMatcher": "$eslint-stylish"
}
```

## Standard Task Execution Pattern

**CRITICAL**: Always use this exact pattern for VS Code task execution:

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

## Task Management Guidelines

### DO: Efficient Task Operations
- **Use `run_vs_code_task`** instead of `run_in_terminal` for standard operations
- **Add missing tasks** to `.vscode/tasks.json` before using them
- **Wait for terminal availability** (PS prompt) to confirm completion
- **Use appropriate task labels** that match exactly in tasks.json

### DON'T: Inefficient Patterns  
- Never use `run_in_terminal` when a VS Code task exists
- Don't execute tasks that aren't defined in tasks.json
- Don't assume immediate completion without checking terminal status
- Don't create temporary scripts when tasks can handle the operation
        console.log(`Task completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed")) {
        throw new Error(`Task failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

// 3. Final verification
if (!completed) {
    const finalOutput = get_terminal_last_command()
    console.log(`Task may still be running after 30 seconds. Final status: ${finalOutput}`)
}
```

**Example Git Workflow with Proper Monitoring**:
```typescript
// 1. Execute VS Code task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "=== SUCCESS ===" and completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("=== SUCCESS ===") || output.includes("Git workflow completed successfully!")) {
    console.log("Git operations completed successfully")
} else if (output.includes("error") || output.includes("failed") || output.includes("authentication failed")) {
    throw new Error(`Git workflow failed: ${output}`)
}
```

### Git Task Execution Pattern - VERIFIED WORKING

**Use this exact pattern for git operations:**

```typescript
// 1. Execute VS Code task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")

// 2. Monitor completion - wait for terminal availability
get_terminal_last_command()

// 3. Successful completion example:
/*
*  Executing task: scripts\git-commit-push.ps1 

=== VS Code Redshift Extension - Git Workflow ===
Current Git Status:
==================
Current Branch: main
Remote Status: Up to date with origin/main
Working Directory: Clean (no changes to commit)
*/
```

**CRITICAL**: Always wait for the terminal to become available again (shows `PS C:\Users\ct300299\DBCode>`) before proceeding, even if no explicit success message appears.

### Automated Tagging System
The project uses automated git tagging for milestone tracking:
- **Milestone Tags**: `web-docs-best-practices-v2.0.0` - Major project milestones
- **Release Tags**: `v2.0.0-production` - Production-ready releases  
- **Feature Tags**: `feature-YYYYMMDD-HHMM` - Feature implementations
- **Documentation Tags**: `docs-optimization-v2.0.0` - Documentation improvements

Use VS Code tasks or PowerShell script directly:
```powershell
# Create milestone tag
.\scripts\status-automation.ps1 -Action tag -TagType milestone -Message "Web Documentation Best Practices Implementation Complete"

# Create release tag
.\scripts\status-automation.ps1 -Action tag -TagType release

# Update status without tagging
.\scripts\status-automation.ps1 -Action update
```

### Context Efficiency Guarantee
This extension maintains **100% context pollution elimination** for optimal Copilot performance.

---

## Welcome to the VS Code Redshift Extension Development Hub

You are working with a **production-ready VS Code extension (v2.0.0+)** for Amazon Redshift with dual GitHub Copilot integration. This central workflow connects all specialized instructions and prompts into one cohesive development experience.

### Extension Overview
- **Status**: Production Complete with enterprise compliance
- **Architecture**: 8,000+ lines across 40+ TypeScript files
- **Commands**: 30 registered commands across 6 categories
- **Integration**: Dual Copilot (Chat Participant `@redshift` + Language Model Tool)
- **Test Coverage**: 17/17 tests passing (100% success rate)
- **Environment**: Windows PowerShell (use `;` for command chaining)

---

## Workflow Navigation Menu

### Development Tasks
Choose your development workflow:

#### New Feature Development
- **Prompt**: Use [Feature Development](./feature-development.prompt.md) for comprehensive feature implementation
- **Instructions**: Apply [Redshift Extension Dev](../instructions/redshift-extension-dev.instructions.md) + [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- **Command Registration**: Follow [VS Code Commands](../instructions/vscode-commands.instructions.md) for adding new commands

#### **Database Operations**
- **Connection Issues**: Use [Debug Connection Issues](./debug-connection-issues.prompt.md)
- **OAuth/JDBC Setup**: Use [OAuth ODBC Driver Activation](./oauth-odbc-driver-activation.prompt.md)
- **Query Optimization**: Use [Optimize Redshift Query](./optimize-redshift-query.prompt.md)
- **Patterns**: Apply [Database Patterns](../instructions/database-patterns.instructions.md)

#### **Testing & Quality Assurance**
- **Test Creation**: Use [Testing Workflow](./testing-workflow.prompt.md)
- **Comprehensive Tests**: Use [Create Comprehensive Tests](./create-comprehensive-tests.prompt.md)
- **Debugging**: Use [Extension Debugging](./extension-debugging.prompt.md)

#### **Performance & Optimization**
- **Performance Tuning**: Use [Performance Optimization](./performance-optimization.prompt.md)
- **Code Review**: Use [Code Review](./code-review.prompt.md)
- **Troubleshooting**: Use [Troubleshooting Debug](./troubleshooting-debug.prompt.md)

#### **UI & User Experience**
- **UI Components**: Use [Create VS Code UI Components](./create-vscode-ui-components.prompt.md)
- **Command Implementation**: Use [Command Implementation](./command-implementation.prompt.md)

### **Security & Compliance**
- **Security Patterns**: Apply [Security Patterns](../instructions/security-patterns.instructions.md)
- **Audit Logging**: Ensure compliance with enterprise requirements
- **Credential Management**: Use VS Code SecretStorage patterns

### **AI & Copilot Integration**
- **Chat Participant**: Reference [AI Integration Patterns](../instructions/ai-integration-patterns.instructions.md)
- **Language Model Tool**: Follow dual integration patterns
- **SQL Generation**: Use [SQL Generation](./sql-generation.prompt.md)

### **Workflow Management**
- **Git Operations**: Use [Git Workflow](../instructions/git-workflow.instructions.md) with automated VS Code tasks
- **Task Timing**: Follow [Task Timing Patterns](../instructions/task-timing-patterns.instructions.md)
- **Continuous Development**: Use [Continuous Development](./continuous-development.prompt.md)

---

## **Quick Action Commands**

### **Development Actions**
```
@workspace /new feature [feature-name] - Start new feature development workflow
@workspace /debug connection - Troubleshoot database connection issues  
@workspace /optimize query - Analyze and optimize SQL queries
@workspace /test create - Generate comprehensive test suite
@workspace /review code - Perform code quality review
@workspace /ui component - Create new VS Code UI components
```

### **Maintenance Actions**
```
@workspace /git workflow - Execute automated git operations
@workspace /performance check - Analyze extension performance
@workspace /security audit - Review security compliance
@workspace /documentation update - Update project documentation
```

### **Troubleshooting Actions**
```
@workspace /debug extension - Debug extension activation/runtime issues
@workspace /fix errors - Analyze and fix compilation/runtime errors
@workspace /validate framework - Check Copilot framework integrity
@workspace /environment test - Test PowerShell environment setup
```

---

## **Pre-Development Checklist**

Before starting any development task:

### **Environment Validation**
- [ ] Confirm Windows PowerShell environment (use `;` not `&&`)
- [ ] Verify VS Code Copilot settings are enabled
- [ ] Check extension activation status
- [ ] Validate test environment (17/17 tests passing)

### **Architecture Review**
- [ ] Review [Framework Map](../copilot-framework-map.instructions.md) for relevant patterns
- [ ] Understand component dependencies in `src/` structure
- [ ] Identify integration points with existing 30 commands
- [ ] Review security and compliance requirements

### **Standards Compliance**
- [ ] Apply [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [ ] Follow [Copilot Best Practices](../instructions/copilot-best-practices.instructions.md)
- [ ] Ensure [Workspace Context](../instructions/workspace-context.instructions.md) awareness
- [ ] Implement proper error handling and audit logging

---

## **Workflow Execution Pattern**

### **Step 1: Task Identification**
```
User Request → Identify Category → Select Appropriate Prompt/Instructions
```

### **Step 2: Context Gathering**
```
Review Relevant Instructions → Apply Development Patterns → Check Dependencies
```

### **Step 3: Implementation**
```
Execute Specialized Workflow → Follow TypeScript Standards → Implement Tests
```

### **Step 4: Validation**
```
Run Tests → Check Compliance → Update Documentation → Git Workflow
```

### **Step 5: Integration**
```
Register Commands → Update Framework → Validate Copilot Integration
```

---

## **Specialized Workflow Triggers**

### **Complex Multi-File Operations**
When working across multiple components:
1. Use [Agent Workflow](./agent-workflow.prompt.md) for comprehensive operations
2. Apply [Feature Implementation](./feature-implementation.prompt.md) for feature-specific work
3. Reference [Workspace Context](../instructions/workspace-context.instructions.md) for file organization

### **Database-Intensive Tasks**
When working with Redshift connectivity:
1. Start with [Debug Connection Issues](./debug-connection-issues.prompt.md) if troubleshooting
2. Use [Database Patterns](../instructions/database-patterns.instructions.md) for new implementations
3. Apply [Security Patterns](../instructions/security-patterns.instructions.md) for compliance

### **Testing & Quality**
When ensuring code quality:
1. Use [Testing Workflow](./testing-workflow.prompt.md) for systematic testing
2. Apply [Performance Optimization](./performance-optimization.prompt.md) for performance
3. Use [Code Review](./code-review.prompt.md) for quality assurance

---

## **Documentation Integration**

### **Always Reference**
- [Copilot Framework Map](../copilot-framework-map.md) - Complete navigation
- [Redshift Extension Dev](../instructions/redshift-extension-dev.instructions.md) - Core patterns
- [Copilot Best Practices](../instructions/copilot-best-practices.instructions.md) - Framework standards

### **Context-Specific References**
- Development: [TypeScript Patterns](../instructions/typescript-patterns.instructions.md) + [VS Code Commands](../instructions/vscode-commands.instructions.md)
- Database: [Database Patterns](../instructions/database-patterns.instructions.md) + [Security Patterns](../instructions/security-patterns.instructions.md)
- AI Integration: [AI Integration Patterns](../instructions/ai-integration-patterns.instructions.md)
- Process: [Git Workflow](../instructions/git-workflow.instructions.md) + [Task Timing Patterns](../instructions/task-timing-patterns.instructions.md)

---

## **Getting Started**

**To begin any development task, simply specify your goal and I'll:**

1. **Analyze your request** against the 11 instruction files and 20 specialized prompts
2. **Select the optimal workflow** from our comprehensive framework
3. **Apply relevant patterns** from TypeScript, database, security, and AI integration guidelines
4. **Execute the task** following production-ready standards with full test coverage
5. **Integrate changes** using automated git workflows and compliance validation

**Ready to start? Just tell me what you'd like to work on!**

---

*This main workflow prompt integrates all 31 specialized files in your Copilot customization framework, providing a unified entry point for production-ready VS Code Redshift extension development.*
