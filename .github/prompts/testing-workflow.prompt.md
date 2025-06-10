---
mode: 'agent'
tools: ['codebase', 'terminal', 'testing']
description: 'Complete testing workflow with proper task completion verification'
---

# Testing Workflow with Git Integration

**Best Practices**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for structured prompt files with Front Matter metadata.

**References**: Apply patterns from:
- [Git Workflow Instructions](../instructions/git-workflow.instructions.md)
- [VS Code Commands](../instructions/vscode-commands.instructions.md)
- [PowerShell Environment](../instructions/workspace-context.instructions.md)
- [Task Timing Patterns](../instructions/task-timing-patterns.instructions.md)

## Testing and Commit Pattern

When implementing features and running tests, follow this complete workflow:

### 1. Implementation Phase
- Make code changes following TypeScript patterns
- Fix any compilation errors using `get_errors` tool
- Validate changes with `npm run compile`

### 2. Testing Phase
- Run comprehensive tests: `run_tests`
- Fix any failing tests
- Verify all tests pass before proceeding

### 3. Git Commit Phase (CRITICAL - Use VS Code Tasks)
**ALWAYS use run_vs_code_task with get_terminal_last_command**:

```typescript
// 1. Execute git task
run_vs_code_task("shell: Git: Add, Commit & Push", "c:\\Users\\ct300299\\DBCode")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "=== SUCCESS ===" and completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("=== SUCCESS ===") && output.includes("Git workflow completed successfully!")) {
    console.log("Git operations completed successfully");
} else if (output.includes("error") || output.includes("failed")) {
    console.log("Git operations failed:", output);
    // Check specific error and provide guidance
} else {
    console.log("Checking git status:", output);
}
```

**Other VS Code Tasks Available**:
```typescript
// Run tests
run_vs_code_task("shell: npm: test", "c:\\Users\\ct300299\\DBCode")
get_terminal_last_command()

// Update status
run_vs_code_task("shell: Status: Update Automated Tracking", "c:\\Users\\ct300299\\DBCode")
get_terminal_last_command()

// Create production tag
run_vs_code_task("shell: Status: Create Production Tag", "c:\\Users\\ct300299\\DBCode")
get_terminal_last_command()
```
if (output.includes("Successfully pushed") || output.includes("Everything up-to-date")) {
    console.log("Git operations completed successfully");
} else if (output.includes("error") || output.includes("failed")) {
    console.log("Git operations failed:", output);
} else {
    // If still unclear, wait a bit more but don't exceed 30 seconds total
    await new Promise(resolve => setTimeout(resolve, 5000)); // Additional 5 seconds
    const finalOutput = await get_terminal_output(taskResult.id);
    console.log("Git status:", finalOutput);
}
```

### 4. Validation Phase
- Confirm all files are committed
- Verify no compilation errors remain
- Document completion status

## Key Timing Guidelines

### Git Operations Timing (MAX 30 SECONDS TOTAL)
- **Quick commits**: 5-10 seconds wait time
- **Standard commits**: 10-15 seconds wait time  
- **Large commits**: 15-20 seconds wait time
- **Maximum allowed**: 30 seconds total (including verification)
- **Always verify**: Use terminal output to confirm completion

### Terminal Command Timing
- **npm compile**: 2-3 seconds
- **npm test**: 5-10 seconds depending on test count
- **Git operations**: 5-20 seconds depending on change size (MAX 30 seconds)

## Common Pitfalls to Avoid

**DON'T**: Immediately declare git success without waiting
**DON'T**: Skip terminal output verification  
**DON'T**: Wait longer than 30 seconds for git operations
**DON'T**: Assume failure if task takes 10-20 seconds (normal for git operations)
**DO**: Wait 10-15 seconds, verify output, then declare success or investigate
**DON'T**: Use insufficient wait times
**DON'T**: Ignore error indicators in output

**DO**: Wait adequate time for completion
**DO**: Verify terminal output for success/failure
**DO**: Check for specific completion indicators
**DO**: Handle errors gracefully with feedback