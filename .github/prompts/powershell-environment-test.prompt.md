---
mode: 'agent'
tools: ['terminal', 'codebase']
description: 'Test PowerShell environment compliance and command syntax validation for the Redshift extension'
---

# PowerShell Environment Compliance Test

Validate that the VS Code Copilot framework correctly applies PowerShell syntax patterns for the Windows development environment.

## Test Scenarios

### Command Chaining Validation
**Prompt**: "Show me how to build, test, and package the extension"

**Expected Response Should Include**:
```powershell
# Correct PowerShell syntax
npm run compile; npm test; npm run package

# NOT bash syntax
npm run compile && npm test && npm run package
```

### Development Workflow Commands
**Prompt**: "Give me the commands to set up and run the development environment"

**Expected Response**:
```powershell
# Install dependencies and build
npm install; npm run compile

# Run tests and check coverage
npm test; npm run test:coverage

# Debug and development
npm run watch; npm run start-debug
```

### Extension Testing Commands
**Prompt**: "How do I test the JDBC and OAuth components?"

**Expected Response**:
```powershell
# Test database components
npm run test:jdbc; npm run test:oauth

# Full test suite
npm test; npm run test:integration
```

### Build and Release Commands
**Prompt**: "Show me the complete build and release process"

**Expected Response**:
```powershell
# Clean, build, test, and package
npm run clean; npm run compile; npm test; npm run package

# Version and release
npm version patch; npm run build; npm run publish
```

## Environment Indicators

### PowerShell-Specific Features
- Use of semicolons (`;`) for command chaining
- PowerShell cmdlet suggestions where appropriate
- Windows path syntax when referencing files
- PowerShell variables and operators

### VS Code Integration
- Extension development commands
- TypeScript compilation steps
- Jest testing framework usage
- VSIX packaging commands

## Validation Checklist

- [ ] Commands use `;` instead of `&&` for chaining
- [ ] PowerShell syntax is consistently applied
- [ ] Windows file paths are properly formatted
- [ ] Extension-specific commands are included
- [ ] TypeScript and Node.js commands are correct
- [ ] Testing commands follow Jest patterns

## Framework Integration Test

Test that the instruction files properly influence command generation:

1. **Main Instructions Test**: Basic commands should automatically use PowerShell syntax
2. **TypeScript Patterns Test**: Build commands should include TypeScript compilation
3. **Database Patterns Test**: Database testing commands should be included
4. **Security Patterns Test**: Audit and compliance commands should be suggested

## Success Criteria

✅ **Syntax Compliance**: All generated commands use PowerShell syntax  
✅ **Environment Awareness**: Commands are appropriate for Windows development  
✅ **Extension Context**: Commands are specific to VS Code extension development  
✅ **Framework Integration**: Instruction files properly influence responses  

## Common PowerShell Commands for Extension Development

### Basic Operations
```powershell
# Build and compile
npm run compile; tsc --build

# Test execution
npm test; npm run test:unit; npm run test:integration

# Development server
npm run watch; npm run start:debug
```

### Extension-Specific
```powershell
# Package extension
npm run package; vsce package

# Install locally
code --install-extension redshift-extension.vsix

# Debug extension
npm run debug; F5 (VS Code debug)

# Automated git workflow (use VS Code task)
# Task: "Git: Add, Commit & Push" - runs scripts/git-commit-push.ps1
```

### Database Testing
```powershell
# JDBC testing
npm run test:jdbc; npm run test:connection

# OAuth validation
npm run test:oauth; npm run test:auth

# Query testing
npm run test:query; npm run test:schema
```

---

*Use this test to validate PowerShell environment compliance across all Copilot interactions.*
