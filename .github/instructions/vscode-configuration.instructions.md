---
applyTo: ".vscode/**/*.json"
description: "VS Code configuration patterns for extension development workspace settings"
---

# VS Code Configuration Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for workspace configuration best practices.

## VS Code Task Automation Configuration

### VS Code Task Execution Pattern for Configuration Tasks
**ALWAYS use this standardized pattern for all VS Code task execution from configuration files**:

```typescript
// 1. Execute configured VS Code task
run_vs_code_task("task-label-from-tasks.json", "workspace-folder")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "Task completed successfully", build completion, or completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("error") || output.includes("failed") || output.includes("task failed")) {
    throw new Error(`VS Code task failed: ${output}`)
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
