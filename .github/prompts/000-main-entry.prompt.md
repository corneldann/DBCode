---
mode: 'agent'
tools: ['codebase','editor','terminal','workspace','filesystem','browser','github','npm','git','shell','debugger','extensions','settings','tasks','problems','search','references','symbols','testing','coverage','diagnostics','intellisense']
description: 'Unified main entry point for all Copilot workflows'
---
# 🚀 Unified Copilot Main Entry

## ⚙️ **SETUP REQUIRED** - Tool Selection

**Before using this prompt, manually select these tools by clicking the "Select Tools" (⚙️) button:**

### ✅ **Essential Tools Checklist**
- [ ] **codebase** - Access to all source code
- [ ] **editor** - File editing capabilities  
- [ ] **terminal** - Command execution
- [ ] **workspace** - Project structure access
- [ ] **filesystem** - File operations
- [ ] **git** - Version control operations
- [ ] **npm** - Package management
- [ ] **shell** - PowerShell operations
- [ ] **tasks** - VS Code task execution
- [ ] **testing** - Test running capabilities
- [ ] **debugger** - Debugging support
- [ ] **problems** - Error diagnostics
- [ ] **search** - Code search
- [ ] **references** - Symbol references
- [ ] **symbols** - Code symbols
- [ ] **settings** - Configuration access
- [ ] **extensions** - Extension management
- [ ] **coverage** - Test coverage
- [ ] **diagnostics** - System diagnostics
- [ ] **intellisense** - Code intelligence

---

Use this single prompt to access any Copilot workflow. Invoke specialized sub-prompts by using the commands listed below:

## Commands
- `/chat <question>` — Copilot Chat: Ask code or design questions interactively.
- `/suggest <task>` — Code Suggestions: Generate or complete code snippets in context.
- `/review <PR-URL>` — Pull Request: Summarize or review an existing pull request.
- `/task <issue-ID> <description>` — Coding Agent: Assign a task to Copilot for issue resolution.
- `/spaces <action>` — Copilot Spaces: Manage and share contextual workspaces.
- `/help` — Display this help prompt.

## Sub-Prompt References
- [Chat Workflow](chat-workflow.prompt.md)
- [Suggestion Workflow](suggestion-workflow.prompt.md)
- [PR Workflow](pr-workflow.prompt.md)
- [Task Workflow](task-workflow.prompt.md)
- [Spaces Workflow](spaces-workflow.prompt.md)

---
*Automatically generated unified entry prompt, referencing specialized workflows.*
