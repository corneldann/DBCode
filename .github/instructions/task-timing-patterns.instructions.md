---
applyTo: "{.vscode/tasks.json,scripts/**/*.ps1}"
description: "Task execution timing patterns and VS Code task management best practices"
---

# Task Timing Patterns and VS Code Task Management

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for timing-specific instruction patterns.

## Essential Tasks Required in .vscode/tasks.json

**CRITICAL**: Always ensure these tasks are available before using `run_vs_code_task`:

### Git Operations Task
```json
{
    "command": "scripts\\git-commit-push.ps1",
    "group": "build",
    "isBackground": false,
    "label": "Git: Add, Commit & Push",
    "type": "shell",
    "problemMatcher": [],
    "presentation": {
        "echo": true,
        "reveal": "always",
        "focus": false,
        "panel": "shared",
        "showReuseMessage": false,
        "clear": false
    }
}
```

### Build Operations Tasks
```json
{
    "command": "npm run compile",
    "group": "build",
    "isBackground": false,
    "label": "TypeScript: Compile",
    "type": "shell",
    "problemMatcher": "$tsc"
}
```

### Test Operations Tasks
```json
{
    "command": "npm run test",
    "group": "test",
    "isBackground": false,
    "label": "Test: Run All Tests",
    "type": "shell",
    "problemMatcher": []
}
```

## Core Task Execution Pattern

**ALWAYS use this standardized pattern:**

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

### Task Completion Verification Examples

**Successful Git Task Example:**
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
✅ This indicates the task completed successfully with clean working directory.

**Successful Test Task Example:**
```
> npm run test

    ✓ should create audit logger instance (54ms)

    1 passing (54ms)
```
✅ This shows successful test execution with timing information.

**Successful Build Task Example:**
```
> npm run compile

Exit code: 0
```
✅ TypeScript compilation successful (no output typically means success).

## Core Timing Principles

### Maximum Wait Times
- **Git Operations**: 30 seconds maximum (typically 10-15 seconds sufficient)
- **TypeScript Compilation**: 10 seconds maximum
- **npm Commands**: 15 seconds maximum for standard operations
- **Test Execution**: 30 seconds maximum (varies by test count)

### Efficient Wait Patterns

#### Git Commit/Push Operations
```typescript
// 1. Execute VS Code task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\Users\ct300299\DBCode")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "=== SUCCESS ===" and completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

// Quick verification pattern
if (!output.includes("Successfully pushed") && !output.includes("up-to-date")) {
    // Wait additional time if unclear, but don't exceed 30 seconds total
    get_terminal_last_command() // Check again
    // Proceed based on final output and terminal prompt availability
}
```

#### Build and Test Operations
```typescript
// BUILD TIMING: Quick verification
const buildResult = await run_vs_code_task("Build", workspaceFolder);
await new Promise(resolve => setTimeout(resolve, 5000)); // 5 seconds for builds
const buildOutput = await get_terminal_output(buildResult.id);

// TEST TIMING: Allow more time for comprehensive tests
const testResult = await run_vs_code_task("Test", workspaceFolder);
await new Promise(resolve => setTimeout(resolve, 15000)); // 15 seconds for tests
const testOutput = await get_terminal_output(testResult.id);
```

## Best Practices

### DO: Efficient Operations
- Wait 10-15 seconds for standard git operations
- Use terminal output verification to confirm completion
- Implement reasonable retry logic (one additional check)
- Proceed confidently after successful verification

### DON'T: Inefficient Patterns
- Wait longer than 30 seconds for any single operation
- Assume immediate completion without waiting
- Repeatedly retry without clear success indicators
- Block development flow with excessive wait times

## Operation-Specific Guidelines

### Git Operations (MAX 30 seconds)
- **Small commits**: 5-10 seconds
- **Standard commits**: 10-15 seconds
- **Large commits**: 15-25 seconds
- **Emergency max**: 30 seconds

### Build Operations (MAX 10 seconds)
- **TypeScript compilation**: 3-5 seconds
- **Webpack builds**: 5-8 seconds
- **Full rebuilds**: 8-10 seconds

### Test Operations (MAX 30 seconds)
- **Unit tests**: 5-10 seconds
- **Integration tests**: 10-20 seconds
- **Full test suite**: 20-30 seconds

## Error Handling

### Timeout Management
```typescript
// PROPER TIMEOUT HANDLING
const maxWaitTime = 30000; // 30 seconds max
const checkInterval = 5000; // Check every 5 seconds

let totalWaitTime = 0;
let taskCompleted = false;

while (totalWaitTime < maxWaitTime && !taskCompleted) {
    await new Promise(resolve => setTimeout(resolve, checkInterval));
    totalWaitTime += checkInterval;
    
    const output = await get_terminal_output(taskResult.id);
    if (output.includes("success") || output.includes("completed")) {
        taskCompleted = true;
    }
}

if (!taskCompleted) {
    console.log("WARNING: Task exceeded maximum wait time, proceeding with caution");
}
```

### Success Indicators
- **Git Success**: "Successfully pushed", "Everything up-to-date", "Pushed to origin"
- **Build Success**: "Compilation successful", "Build completed", "No errors"
- **Test Success**: "All tests passed", "Tests completed successfully"

### Failure Indicators
- **Git Failure**: "error:", "failed to push", "authentication failed"
- **Build Failure**: "compilation failed", "error TS", "build failed"
- **Test Failure**: "tests failed", "error in test", "assertion failed"

## Integration with AI Assistants

### Command Execution Flow
1. **Execute Task**: Use `run_vs_code_task` with appropriate task ID
2. **Wait Efficiently**: Apply operation-specific timing (10-15 seconds typical)
3. **Verify Completion**: Use `get_terminal_output` to check results
4. **Handle Outcomes**: Proceed, retry once, or report issues
5. **Document Results**: Confirm success or document any issues

### Timing Optimization
- Start with shorter wait times (10 seconds) for efficiency
- Add one verification check if needed (5 more seconds)
- Never exceed 30 seconds total wait time
- Use success/failure indicators for early completion detection

---

**SUMMARY**: Keep task operations efficient with maximum 30-second wait times. Most git operations complete in 10-15 seconds. Always verify completion through terminal output rather than assuming success or failure.
