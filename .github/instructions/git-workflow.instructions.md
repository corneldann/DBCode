---
applyTo: "**/*"
description: "Git workflow automation for seamless development with VS Code tasks"
---

# Automated Git Workflow Instructions

## Overview
The workspace includes an automated git workflow that combines add, commit, and push operations into a single VS Code task, eliminating the need for manual git commands and preventing command execution delays.

## Usage

### VS Code Task (Recommended)
Use the VS Code Command Palette (Ctrl+Shift+P) to run:
- **"Git: Add, Commit & Push"** - Automatic commit with default message
- **"Git: Add, Commit & Push (Custom Message)"** - Prompts for custom commit message

### PowerShell Script Direct Execution
```powershell
# Default commit message
./scripts/git-commit-push.ps1

# Custom commit message
./scripts/git-commit-push.ps1 -Message "feat: implement new feature"
```

## Script Features
- ✅ Automatic git status checking
- ✅ Shows changes before committing
- ✅ Adds all changes to staging
- ✅ Creates timestamped commit
- ✅ Pushes to remote repository
- ✅ Comprehensive error handling
- ✅ Visual progress indicators

## Benefits
- **No Blocking**: Eliminates command execution delays in AI assistants
- **Efficiency**: Single command for complete git workflow
- **Safety**: Checks for changes and provides feedback
- **Consistency**: Standardized commit process across team
- **Integration**: Seamlessly integrates with VS Code development workflow

## Best Practices
1. **Use VS Code Tasks**: Prefer tasks over manual PowerShell execution
2. **Meaningful Messages**: Use custom message option for significant changes
3. **Regular Commits**: Use automated workflow for frequent small commits
4. **Review Changes**: Script shows changes before committing - review them
5. **Error Handling**: Script provides clear feedback for any issues

## Integration with Copilot Framework
This automated workflow is specifically designed to support:
- Continuous development sessions with AI assistants
- Rapid iteration on instruction and prompt files
- Seamless integration with VS Code Copilot customization workflows
- Prevention of command execution delays that interrupt development flow

---

*Always use the automated git workflow for commits to maintain development momentum and avoid command execution delays.*
