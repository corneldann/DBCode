# PowerShell Command Syntax Reference

## 🎯 **CRITICAL REMINDER: This project uses PowerShell on Windows**

**Default Shell**: `powershell.exe`  
**Operating System**: Windows  
**Command Chaining**: Use semicolons (`;`) NOT double ampersands (`&&`)

---

## ✅ **Correct PowerShell Syntax**

### Command Chaining
```powershell
# ✅ CORRECT - Use semicolons
npm test; npm run compile
npm install; npm run build; npm start

# ✅ CORRECT - Separate commands
npm test
npm run compile
```

### Conditional Execution
```powershell
# ✅ CORRECT - PowerShell conditional
if ($LASTEXITCODE -eq 0) { npm run compile }

# ✅ CORRECT - Using PowerShell operators
npm test; if ($LASTEXITCODE -eq 0) { npm run compile }
```

### File Paths
```powershell
# ✅ CORRECT - Windows paths
cd "c:\Users\ct300299\DBCode"
Get-Content "c:\Users\ct300299\DBCode\package.json"

# ✅ CORRECT - Forward slashes (PowerShell accepts both)
cd "c:/Users/ct300299/DBCode"
```

### Package Management
```powershell
# ✅ CORRECT - Standard npm commands
npm install
npm run compile
npm test
npm run build
```

---

## ❌ **INCORRECT - Unix/Bash Syntax (DO NOT USE)**

### Command Chaining
```bash
# ❌ WRONG - Unix/Bash operators (will fail in PowerShell)
npm test && npm run compile
npm install && npm run build && npm start
```

### Conditional Execution
```bash
# ❌ WRONG - Bash syntax
npm test && npm run compile || echo "failed"
```

### File Paths
```bash
# ❌ WRONG - Unix paths
cd /c/Users/ct300299/DBCode
cat /c/Users/ct300299/DBCode/package.json
```

---

## 🔧 **Common PowerShell Commands for This Project**

### Development Workflow
```powershell
# Compile TypeScript
npm run compile

# Run tests
npm test

# Build extension package
npm run package

# Install dependencies and compile
npm install; npm run compile

# Full build and test
npm install; npm run compile; npm test
```

### VS Code Extension Development
```powershell
# Install extension locally
code --install-extension custom-dbcode-redshift-driver-0.0.5.vsix

# Launch VS Code with extension development
code --extensionDevelopmentPath="c:\Users\ct300299\DBCode"

# Package extension
npm run vscode:prepublish; vsce package
```

### Git Operations
```powershell
# Standard git workflow
git add .
git commit -m "Your commit message"
git push origin main

# Branch operations
git checkout -b feature-branch
git push -u origin feature-branch
```

### File Operations
```powershell
# Read files
Get-Content package.json
Get-Content README.md | Select-Object -First 10

# Create directories
New-Item -ItemType Directory -Path "dist" -Force

# Copy files
Copy-Item "src\*" "dist\" -Recurse
```

---

## 📝 **VS Code Workspace Settings**

The workspace is configured with these PowerShell preferences:

```json
{
  "terminal.integrated.defaultProfile.windows": "PowerShell",
  "ai.commandSyntax": "powershell",
  "ai.operatingSystem": "windows",
  "ai.preferredShell": "powershell.exe"
}
```

---

## 🚨 **AI Assistant Guidelines**

When providing terminal commands for this project:

1. **Always use PowerShell syntax**
2. **Chain commands with semicolons (`;`)**  
3. **Never use Unix operators (`&&`, `||`)**
4. **Use Windows-style paths or PowerShell-compatible paths**
5. **Test commands in PowerShell before providing them**

### Quick Reference Table

| Operation | ✅ PowerShell | ❌ Bash/Unix |
|-----------|--------------|-------------|
| Chain commands | `cmd1; cmd2` | `cmd1 && cmd2` |
| Conditional | `if ($LASTEXITCODE -eq 0) { cmd2 }` | `cmd1 && cmd2` |
| File path | `c:\path\file` | `/c/path/file` |
| Environment | `$env:VAR` | `$VAR` |

---

## 🎯 **Remember This!**

> **This workspace uses PowerShell on Windows. Always use semicolons (`;`) for command chaining, never double ampersands (`&&`).**

**Example of what to do:**
```powershell
npm test; npm run compile; npm run package
```

**Example of what NOT to do:**
```bash
npm test && npm run compile && npm run package
```
