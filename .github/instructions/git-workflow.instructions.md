---
applyTo: "**/*"
description: "Git workflow automation for seamless development with VS Code tasks"
---

# Automated Git Workflow Instructions

## Overview
The workspace includes an automated git workflow that combines add, commit, and push operations into a single VS Code task, eliminating the need for manual git commands and preventing command execution delays.

## Usage

### VS Code Tasks (Recommended)
Use the VS Code Command Palette (Ctrl+Shift+P) to run:
- **"Git: Add, Commit & Push"** - Automatic commit with default message
- **"Git: Add, Commit & Push (Framework Update)"** - Pre-configured for framework updates
- **"Git: Add, Commit & Push (Documentation Update)"** - Pre-configured for documentation changes

### PowerShell Script Direct Usage
For custom messages, run the script directly in the terminal:
```powershell
# Default message
.\scripts\git-commit-push.ps1

# Custom message using parameter
.\scripts\git-commit-push.ps1 -Message "feat: add new database connection feature"

# Custom message using positional parameter
.\scripts\git-commit-push.ps1 "fix: resolve OAuth token refresh issue"
```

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
2. **Wait for Completion**: Always wait for task completion before proceeding with next steps
3. **Check Terminal Output**: Use `get_terminal_output` to verify git operations completed successfully
4. **Meaningful Messages**: Use custom message option for significant changes
5. **Regular Commits**: Use automated workflow for frequent small commits
6. **Review Changes**: Script shows changes before committing - review them
7. **Error Handling**: Script provides clear feedback for any issues

## Command Execution Guidelines for AI Assistants

### When using `run_vs_code_task` for git operations:
1. **Always wait for task completion** before declaring success
2. **Use terminal output verification** with `get_terminal_output` to confirm results
3. **Wait efficiently** - Maximum 30 seconds, typically 5-15 seconds is sufficient
4. **Check for error indicators** in task output before proceeding
5. **Verify git status** after operations when possible

### Example Pattern:
```typescript
// ✅ CORRECT: Wait for completion and verify (MAX 30 seconds)
const taskResult = await run_vs_code_task("Git: Add, Commit & Push");
await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds (sufficient for most operations)
const output = await get_terminal_output(taskResult.id);
// Verify success in output before proceeding

// ❌ INCORRECT: Don't assume immediate success or wait too long
const taskResult = await run_vs_code_task("Git: Add, Commit & Push");
// Immediately declaring success without waiting - WRONG
// OR waiting longer than 30 seconds - ALSO WRONG
```

## Integration with Copilot Framework
This automated workflow is specifically designed to support:
- Continuous development sessions with AI assistants
- Rapid iteration on instruction and prompt files
- Seamless integration with VS Code Copilot customization workflows
- Prevention of command execution delays that interrupt development flow

---

*Always use the automated git workflow for commits to maintain development momentum and avoid command execution delays.*
