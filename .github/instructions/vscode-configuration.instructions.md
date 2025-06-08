---
applyTo: ".vscode/**/*.json"
description: "VS Code configuration patterns for extension development workspace settings"
---

# VS Code Configuration Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for workspace configuration best practices.

## VS Code Task Automation Configuration

### Enhanced Task Execution Pattern
When configuring and executing VS Code tasks from the configuration files, always use the standardized monitoring pattern:

```typescript
// 1. Execute configured VS Code task
const taskResult = run_vs_code_task("task-label-from-tasks.json", "workspace-folder")

// 2. Monitor completion with 5-second intervals (MAX 30 seconds)
let completed = false
let attempts = 0
const maxAttempts = 6 // 30 seconds total (6 × 5 seconds)

while (!completed && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000)) // Wait 5 seconds
    const output = get_terminal_last_command()
    
    if (output.includes("=== SUCCESS ===") || output.includes("Task completed successfully")) {
        completed = true
        console.log(`VS Code task completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed") || output.includes("task failed")) {
        throw new Error(`VS Code task failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

// 3. Final verification for VS Code task operations
if (!completed) {
    const finalOutput = get_terminal_last_command()
    console.log(`VS Code task may still be running after 30 seconds. Final status: ${finalOutput}`)
}
```

### Task Configuration Integration
Apply this pattern when executing tasks defined in `.vscode/tasks.json`:
- Build tasks (`npm run compile`, `npm run lint`)
- Git workflow tasks (`Git: Add, Commit & Push`)
- Status automation tasks (`Status: Update Automated Tracking`)
- Test execution tasks (`npm test`, `npm run test:integration`)

**ALWAYS use run_vs_code_task with get_terminal_last_command() for tasks defined in tasks.json** - This ensures proper task completion verification.

## Settings Configuration

### Required Copilot Settings
```json
{
    "github.copilot.chat.codeGeneration.useInstructionFiles": true,
    "chat.promptFiles": true,
    "chat.instructionsFilesLocations": [".github/instructions"],
    "chat.promptFilesLocations": [".github/prompts"]
}
```

### Extension Development Settings
```json
{
    "typescript.preferences.quoteStyle": "single",
    "editor.insertSpaces": false,
    "editor.detectIndentation": false,
    "files.trimTrailingWhitespace": true
}
```

### Build and Debug Configuration
- Use proper TypeScript compilation settings
- Configure source maps for debugging
- Set up proper exclusion patterns

## Tasks Configuration

### Task Structure
```json
{
    "type": "shell",
    "label": "Task Name",
    "command": "powershell.exe",
    "args": ["-ExecutionPolicy", "Bypass", "-File", "./scripts/script.ps1"],
    "group": "build",
    "isBackground": false,
    "options": {
        "cwd": "${workspaceFolder}"
    }
}
```

### PowerShell Integration
- Always use `powershell.exe` as command
- Include `-ExecutionPolicy Bypass` for script execution
- Use proper working directory settings

### Task Categories
- **Build**: Compilation and bundling tasks
- **Test**: Testing and validation tasks
- **Git**: Automated git operations
- **Deploy**: Extension packaging and deployment

## Launch Configuration

### Extension Development
```json
{
    "name": "Run Extension",
    "type": "extensionHost",
    "request": "launch",
    "args": ["--extensionDevelopmentPath=${workspaceFolder}"]
}
```

### Test Configuration
```json
{
    "name": "Extension Tests",
    "type": "extensionHost",
    "request": "launch",
    "args": [
        "--extensionDevelopmentPath=${workspaceFolder}",
        "--extensionTestsPath=${workspaceFolder}/out/test/suite/index"
    ]
}
```

---

**Configuration Goal**: Maintain consistent workspace settings that support efficient extension development and Copilot integration.
