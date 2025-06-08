---
applyTo: "scripts/**/*.ps1"
description: "PowerShell scripting patterns and Windows environment best practices"
---

# PowerShell Environment Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for PowerShell-specific instruction patterns.

## VS Code Task Automation for PowerShell Operations

### Enhanced Task Monitoring Pattern for PowerShell Tasks
When executing PowerShell-related VS Code tasks, use the standardized 5-second interval monitoring:

```typescript
// 1. Execute PowerShell-related VS Code task
const taskResult = run_vs_code_task("shell: Git: Add, Commit & Push", "workspace-folder")

// 2. Monitor completion with 5-second intervals (MAX 30 seconds)
let completed = false
let attempts = 0
const maxAttempts = 6 // 30 seconds total (6 × 5 seconds)

while (!completed && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000)) // Wait 5 seconds
    const output = get_terminal_last_command()
    
    if (output.includes("=== SUCCESS ===") || output.includes("Script execution completed successfully")) {
        completed = true
        console.log(`PowerShell task completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed") || output.includes("execution policy")) {
        throw new Error(`PowerShell task failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

// 3. Final verification for PowerShell operations
if (!completed) {
    const finalOutput = get_terminal_last_command()
    console.log(`PowerShell task may still be running after 30 seconds. Final status: ${finalOutput}`)
```

### PowerShell-Specific Task Integration
Apply this pattern to:
- Git operations (`scripts/git-commit-push.ps1`)
- Status automation (`scripts/status-automation.ps1`)
- Build scripts and deployment automation
- Extension packaging and release tasks
- Development environment setup scripts

**ALWAYS use run_vs_code_task with get_terminal_last_command() for PowerShell operations** - Never use run_in_terminal for PowerShell scripts.

## Core PowerShell Principles

### Command Chaining
- **ALWAYS use semicolons (;)** for command chaining in PowerShell
- **NEVER use && (bash syntax)** - this will fail in PowerShell
- Correct: `npm test; npm run compile`
- Incorrect: `npm test && npm run compile`

### Error Handling
```powershell
try {
    # PowerShell operations
    npm install
    npm run build
} catch {
    Write-Error "Build failed: $_"
    exit 1
}
```

### Parameter Patterns
```powershell
param(
    [Parameter(Mandatory=$false)]
    [string]$Message = "Default commit message",
    
    [Parameter(Mandatory=$false)]
    [switch]$Verbose
)
```

### Execution Policy
- Use `-ExecutionPolicy Bypass` for script execution
- Include proper script headers for VS Code tasks

### Git Operations
- Use PowerShell-native git commands
- Handle authentication and credentials securely
- Implement proper error checking for git operations

### File Operations
- Use PowerShell cmdlets: `Get-Content`, `Set-Content`, `Test-Path`
- Handle Windows path separators correctly
- Use `Join-Path` for cross-platform compatibility

### Environment Variables
```powershell
$env:NODE_ENV = "development"
$workspaceRoot = $PSScriptRoot
```

## VS Code Integration

### Task Configuration
- Design scripts to work with VS Code tasks
- Return appropriate exit codes (0 for success, 1 for failure)
- Provide meaningful output for VS Code terminal

### Background Processes
- Handle long-running operations appropriately
- Use proper process management for build tasks

---

**Environment Reminder**: This is a Windows PowerShell environment. All script commands must use PowerShell syntax and conventions.
