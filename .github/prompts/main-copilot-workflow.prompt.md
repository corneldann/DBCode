---
mode: 'agent'
tools: ['codebase', 'editor', 'terminal', 'workspace']
description: 'Main entry point for all VS Code Redshift extension development with documentation pollution prevention'
---

# Main Copilot Workflow - Redshift Extension Central Hub

**Official Guidelines**: This prompt follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) and serves as the unified entry point for all workspace customizations.

**Framework Map**: Reference the complete [Copilot Framework Map](../copilot-framework-map.instructions.md) for detailed navigation of all 13 instruction files and 21 prompt files.

## ⚠️ CRITICAL: Documentation Pollution Prevention

**NEVER CREATE STATUS FILES** - This workspace implements web documentation best practices:

### Prohibited Actions
- ❌ **No new status files**: `*complete*.md`, `*success*.md`, `*accomplished*.md`
- ❌ **No mission files**: `*mission*.md`, `*milestone*.md`, `*summary*.md` 
- ❌ **No duplicate status**: Multiple files with same information
- ❌ **No context pollution**: Files that interfere with Copilot semantic search

### Required Status Update Methods
Instead of creating files, use these approved automated methods:

1. **Update Existing Files**: `docs/PROJECT-STATUS.md`, `README.md`, `package.json`
2. **Use Commit Messages**: `git commit -m "feat(copilot): implement feature MILESTONE"`
3. **Use VS Code Tasks with Output Monitoring**:
   - Use `run_vs_code_task` to execute tasks
   - Check output with `get_terminal_last_command` to wait for completion
   - Tasks: `Status: Update Automated Tracking`, `Status: Create Production Tag`, `Git: Add, Commit & Push`
4. **Automated Git Workflow**: Use `run_vs_code_task` with `Git: Add, Commit & Push` task and monitor completion
5. **Update Source Headers**: Add status comments to TypeScript files

### VS Code Task Automation Pattern
**Always use this enhanced pattern for task execution with 5-second interval monitoring**:
```typescript
// 1. Execute VS Code task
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

**Example Git Workflow with Enhanced Monitoring**:
```typescript
// Execute git workflow with 5-second interval checking
const taskResult = run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")

let completed = false
let attempts = 0
const maxAttempts = 6 // 30 seconds maximum

while (!completed && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000))
    const output = get_terminal_last_command()
    
    if (output.includes("=== SUCCESS ===") || output.includes("Git workflow completed successfully!")) {
        completed = true
        console.log(`Git operations completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed") || output.includes("authentication failed")) {
        throw new Error(`Git workflow failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

if (!completed) {
    console.log("Git workflow may still be processing. Check terminal for final status.")
}
```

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
- [Copilot Framework Map](../copilot-framework-map.instructions.md) - Complete navigation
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
