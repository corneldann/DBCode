---
mode: 'agent'
tools: ['codebase', 'terminal', 'testing']
description: 'Complete testing workflow with proper task completion verification'
---

# Testing Workflow with Git Integration

**📖 Best Practices**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for structured prompt files with Front Matter metadata.

**🔗 References**: Apply patterns from:
- [Git Workflow Instructions](../instructions/git-workflow.instructions.md)
- [VS Code Commands](../instructions/vscode-commands.instructions.md)
- [PowerShell Environment](../instructions/workspace-context.instructions.md)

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

### 3. Git Commit Phase (CRITICAL TIMING)
Follow this exact pattern for git operations:

```typescript
// ✅ CORRECT: Proper wait and verification
const taskResult = await run_vs_code_task("Git: Add, Commit & Push", workspaceFolder);
// CRITICAL: Wait sufficient time for git operations
await new Promise(resolve => setTimeout(resolve, 8000)); // 8 seconds minimum
const output = await get_terminal_output(taskResult.id);

// Verify success indicators in output
if (output.includes("Successfully pushed") || output.includes("Everything up-to-date")) {
    console.log("✅ Git operations completed successfully");
} else if (output.includes("error") || output.includes("failed")) {
    console.log("❌ Git operations failed:", output);
} else {
    console.log("⏳ Git operations may still be in progress");
}
```

### 4. Validation Phase
- Confirm all files are committed
- Verify no compilation errors remain
- Document completion status

## Key Timing Guidelines

### Git Operations Timing
- **Minimum wait**: 5 seconds for small changes
- **Standard wait**: 8 seconds for normal commits  
- **Extended wait**: 15+ seconds for large commits with many files
- **Always verify**: Use terminal output to confirm completion

### Terminal Command Timing
- **npm compile**: 2-3 seconds
- **npm test**: 5-10 seconds depending on test count
- **Git operations**: 5-15 seconds depending on change size

## Common Pitfalls to Avoid

❌ **DON'T**: Immediately declare git success
❌ **DON'T**: Skip terminal output verification
❌ **DON'T**: Use insufficient wait times
❌ **DON'T**: Ignore error indicators in output

✅ **DO**: Wait adequate time for completion
✅ **DO**: Verify terminal output for success/failure
✅ **DO**: Check for specific completion indicators
✅ **DO**: Handle errors gracefully with feedback