---
mode: 'agent'
tools: ['codebase','editor','terminal','workspace','filesystem','browser','github','npm','git','shell','debugger','extensions','settings','tasks','problems','search','references','symbols','testing','coverage','diagnostics','intellisense']
description: 'Unified main entry point for all Copilot workflows'
---
# 🚀 Unified Copilot Main Entry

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
*Central unified entry prompt for Copilot workflows.*
```
