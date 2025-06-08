---
applyTo: "scripts/**/*.ps1"
description: "PowerShell scripting patterns and Windows environment best practices"
---

# PowerShell Environment Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for PowerShell-specific instruction patterns.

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
