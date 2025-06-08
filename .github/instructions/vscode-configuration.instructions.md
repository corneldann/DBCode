---
applyTo: ".vscode/**/*.json"
description: "VS Code configuration patterns for extension development workspace settings"
---

# VS Code Configuration Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for workspace configuration best practices.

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
