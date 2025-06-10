---
applyTo: "scripts/git-*.ps1"
description: "Git workflow automation for PowerShell scripts with documentation pollution prevention and automated tagging"
---

# Automated Git Workflow Instructions

## ⚠️ Documentation Pollution Prevention Protocol

### Automated Status Tracking System
**Web documentation best practices implementation** - Use automated systems instead of manual status files:

#### Automated Git Tagging Workflow
Use the automated tagging system for milestone tracking:
```powershell
# Create milestone tags automatically
.\scripts\status-automation.ps1 -Action tag -TagType milestone -Message "Web Documentation Best Practices Implementation Complete"

# Create production release tags
.\scripts\status-automation.ps1 -Action tag -TagType release

# Create feature completion tags  
.\scripts\status-automation.ps1 -Action tag -TagType feature -Message "Dual Copilot integration complete"

# Create documentation optimization tags
.\scripts\status-automation.ps1 -Action tag -TagType docs -Message "Framework optimization and context cleanup"
```

#### VS Code Task Integration
**ALWAYS use run_vs_code_task with proper completion monitoring**:
```typescript
// 1. Execute git workflow task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "=== SUCCESS ===" and completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("=== SUCCESS ===") || 
    output.includes("Git workflow completed successfully!") ||
    output.includes("All changes have been committed and pushed")) {
    completed = true
    console.log(`Git workflow completed successfully`)
} else if (output.includes("error") || output.includes("failed")) {
    throw new Error(`Git workflow failed: ${output}`)
}
```

**Other automated tasks with enhanced monitoring**:
```typescript
// Status updates with 5-second intervals
const statusTask = run_vs_code_task("shell: Status: Update Automated Tracking", "c:\\Users\\ct300299\\DBCode")
let statusCompleted = false
let statusAttempts = 0

while (!statusCompleted && statusAttempts < 4) { // 20 seconds max for status updates
    await new Promise(resolve => setTimeout(resolve, 5000))
    const output = get_terminal_last_command()
    if (output.includes("completed") || output.includes("success")) {
        statusCompleted = true
    }
    statusAttempts++
}

// Production tagging with monitoring
const tagTask = run_vs_code_task("shell: Status: Create Production Tag", "c:\\Users\\ct300299\\DBCode")
// Apply same 5-second interval pattern for tag operations

// Project health verification with monitoring
const healthTask = run_vs_code_task("shell: Status: Verify Project Health", "c:\\Users\\ct300299\\DBCode")
// Apply same 5-second interval pattern for health checks
```

**NEVER use run_in_terminal for git operations** - Always use VS Code tasks with output monitoring.

### Commit Message Standards (CRITICAL)
**Follow web documentation best practices** - Never create status files, use commit messages for tracking:

#### Required Commit Message Format
Use conventional commit format with status tracking:
```powershell
# Format: <type>(<scope>): <description> [STATUS_KEYWORD]
# Examples:
.\scripts\git-commit-push.ps1 "feat(copilot): implement natural language processing MILESTONE"
.\scripts\git-commit-push.ps1 "fix(auth): resolve OAuth token refresh issue COMPLETE"
.\scripts\git-commit-push.ps1 "docs(status): update automated tracking OPTIMIZE"
.\scripts\git-commit-push.ps1 "test(query): add comprehensive execution tests COMPLETE"
```

#### Status Keywords for Automated Detection
- `MILESTONE` - Major project milestone reached
- `COMPLETE` - Feature or component completion  
- `OPTIMIZE` - Performance or efficiency improvement
- `BREAKING` - Breaking change requiring version bump
- `SECURITY` - Security-related changes
- `DEPRECATE` - Deprecation of functionality

#### Prohibited Actions
- ❌ **Never create new status files** during git operations
- ❌ **Never generate** `*complete*.md`, `*success*.md`, `*accomplished*.md` files
- ❌ **Never duplicate** status information across multiple files
- ❌ **Never use** manual status file creation instead of commit messages

#### Required Status Updates
Instead of creating files, update these existing files only:
- `docs/PROJECT-STATUS.md` - Single source of truth updates
- `README.md` - Status badge updates only
- `package.json` - Version and description updates
- Source file headers - Dynamic status comments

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
- Automatic git status checking
- Shows changes before committing
- Adds all changes to staging
- Creates timestamped commit
- Pushes to remote repository
- Comprehensive error handling
- Visual progress indicators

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
2. **Monitor completion and verify success** using `get_terminal_last_command()`
3. **Wait efficiently** - Maximum 30 seconds, typically 5-15 seconds is sufficient
4. **Check for error indicators** in task output before proceeding
5. **Verify git status** after operations when possible
6. **Use shell-based autonomous verification** for complete operation confirmation
7. **Wait for terminal availability** - Some commands do not end with success or completion messages, but you must always wait for the terminal to reflect that the command finished and that will always be when the terminal is available again to input a new command i.e. displays PS C:\Users\ct300299\DBCode>

### Autonomous Verification Pattern:
```typescript
// COMPLETE AUTONOMOUS WORKFLOW: Git operation with shell-based verification
const taskResult = await run_vs_code_task("Git: Add, Commit & Push");
await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds (sufficient for most operations)
const output = await get_terminal_output(taskResult.id);

// AUTONOMOUS VERIFICATION: Check git status via shell command
const statusCheck = await run_in_terminal(
    "git status --porcelain; echo 'GIT_STATUS_COMPLETE'",
    "Verify git repository status for autonomous confirmation",
    false
);

// AUTONOMOUS VALIDATION: Parse status output
if (statusCheck.includes('GIT_STATUS_COMPLETE') && statusCheck.trim().split('\n').length <= 2) {
    // Success: No uncommitted changes (clean working directory)
    console.log("Git workflow completed successfully - clean working directory confirmed");
} else {
    // Handle remaining changes or errors autonomously
    console.log("Git status check indicates remaining changes or issues");
}
```

### Shell-Based Status Verification Commands:
1. **Clean Status Check**: `git status --porcelain` (empty output = clean)
2. **Commit Verification**: `git log --oneline -1` (shows latest commit)
3. **Remote Sync Check**: `git status -uno` (checks remote sync status)
4. **Branch Status**: `git rev-parse --abbrev-ref HEAD` (current branch)

### Example Pattern:
```typescript
// CORRECT: Wait for completion and verify (MAX 30 seconds)
const taskResult = await run_vs_code_task("Git: Add, Commit & Push");
await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds (sufficient for most operations)
const output = await get_terminal_output(taskResult.id);
// Verify success in output before proceeding

// INCORRECT: Don't assume immediate success or wait too long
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

## Autonomous Operation Guidelines
For fully autonomous git operations without human intervention:

### 1. Pre-Operation Validation
```powershell
# Check repository state before operations
git status --porcelain | measure-object -line
# Returns 0 lines if clean, >0 if changes exist
```

### 2. Post-Operation Verification  
```powershell
# Verify clean working directory after git operations
git status --porcelain; if ($LASTEXITCODE -eq 0 -and (git status --porcelain).Count -eq 0) { 
    Write-Host "SUCCESS: Clean working directory confirmed" 
} else { 
    Write-Host "WARNING: Repository state requires attention" 
}
```

### 3. Remote Sync Confirmation
```powershell
# Verify remote synchronization status
git status -uno | Select-String "Your branch is up to date"
```

### 4. Complete Autonomous Workflow
```typescript
// Full autonomous git workflow with verification
async function autonomousGitWorkflow() {
    // Execute git task
    const taskResult = await run_vs_code_task("Git: Add, Commit & Push");
    await new Promise(resolve => setTimeout(resolve, 15000)); // Wait 15 seconds
    
    // Shell-based verification
    const verification = await run_in_terminal(
        "git status --porcelain; echo '---SEPARATOR---'; git log --oneline -1; echo 'VERIFICATION_COMPLETE'",
        "Autonomous git operation verification",
        false
    );
    
    // Parse verification results
    const parts = verification.split('---SEPARATOR---');
    const statusOutput = parts[0].trim();
    const commitOutput = parts[1];
    
    if (statusOutput === '' && commitOutput.includes('VERIFICATION_COMPLETE')) {
        return { success: true, message: "Git workflow completed autonomously" };
    } else {
        return { success: false, message: "Manual intervention may be required" };
    }
}
```

## Verified Successful Completion Pattern

**Example of successful git task completion:**
```
*  Executing task: scripts\git-commit-push.ps1 

=== VS Code Redshift Extension - Git Workflow ===
Web Documentation Best Practices Implementation

Current Git Status:
==================
Current Branch: main
Remote Status: Up to date with origin/main
Working Directory: Clean (no changes to commit)
```

This output indicates:
✅ Task executed successfully  
✅ All changes were committed and pushed  
✅ Working directory is clean  
✅ Repository is up to date  

**Key Success Indicators:**
- Script execution completed without errors
- "Working Directory: Clean" message appears
- No error messages or failure indicators
- Terminal becomes available for next command

---

*Always use the automated git workflow for commits to maintain development momentum and avoid command execution delays.*
