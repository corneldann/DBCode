# 🧪 Testing Guide

## Overview
This guide provides comprehensive testing procedures for the VS Code Redshift Extension with Copilot integration.

## Quick Test Commands

### Build and Package
```powershell
# Clean build
npm run clean

# Compile TypeScript
npm run compile

# Package extension
npm run package
```

### Run Tests
```powershell
# Run all tests
npm test

# Run tests with clean output
npm run test-clean

# Lint code
npm run lint
```

## Extension Installation Testing

### Install from VSIX
```powershell
# Install latest version
code --install-extension vscode-redshift-copilot-tool-1.2.0.vsix

# Verify installation
code --list-extensions | grep redshift
```

### Development Testing
```powershell
# Open Extension Development Host
# Press F5 in VS Code or use:
code --extensionDevelopmentPath=.
```

## Functionality Testing

### 1. Chat Participant Testing
1. Open VS Code Copilot Chat (`Ctrl+Alt+I`)
2. Type `@redshift` - should show autocomplete
3. Test basic commands:
   ```
   @redshift help
   @redshift connect
   @redshift query SELECT * FROM table LIMIT 5
   ```

### 2. Language Model Tool Testing
1. Open Copilot Chat
2. Click "Select Tools" button
3. Verify "Redshift JDBC OAuth Tool" appears in list
4. Select tool and test SQL generation

### 3. Authentication Testing
1. Test OAuth flow:
   ```
   @redshift authenticate
   ```
2. Verify Azure AD login page opens
3. Complete authentication
4. Verify token storage

### 4. Connection Testing
1. Configure connection settings in VS Code Settings
2. Test connection:
   ```
   @redshift test-connection
   ```
3. Verify successful database connection

## Test Results Validation

### Expected Behaviors
- ✅ Extension activates without errors
- ✅ @redshift participant available in chat
- ✅ Language Model Tool appears in tools list
- ✅ OAuth authentication flow completes
- ✅ Database connections establish successfully
- ✅ SQL queries execute and return results

### Common Issues and Solutions

#### Extension Not Activating
```powershell
# Check VS Code logs
code --log-level=trace
```

#### Authentication Failures
- Verify Azure AD app registration
- Check redirect URI configuration
- Validate client credentials

#### Connection Issues
- Verify JDBC driver installation
- Check network connectivity
- Validate connection parameters

## Performance Testing

### Bundle Analysis
```powershell
# Check bundle size
npm run package
# Output: vscode-redshift-copilot-tool-1.2.0.vsix (~8.2 MB, ~47 files)
```

### Memory Usage
- Monitor extension host memory usage
- Test with multiple database connections
- Verify proper resource cleanup

## Automated Testing

### Unit Tests
All tests are located in `src/test/` directory:
- Extension activation tests
- Chat participant registration tests
- OAuth component tests
- JDBC connection tests

### Test Coverage
Run tests to ensure all critical functionality is covered:
```powershell
npm test
# Expected: All 17 tests passing
```

## Manual Testing Checklist

### Pre-Installation
- [ ] Clean VS Code environment
- [ ] Remove previous extension versions
- [ ] Backup VS Code settings if needed

### Installation
- [ ] Extension installs without errors
- [ ] Extension appears in Extensions list
- [ ] Extension activates on VS Code startup

### Chat Participant
- [ ] @redshift appears in chat autocomplete
- [ ] Help command shows available options
- [ ] Commands execute without errors
- [ ] Error messages are user-friendly

### Language Model Tool
- [ ] Tool appears in "Select Tools" list
- [ ] Tool can be selected and activated
- [ ] Tool generates appropriate SQL queries
- [ ] Tool integrates with chat responses

### Authentication
- [ ] OAuth flow initiates correctly
- [ ] Azure AD login page loads
- [ ] Authentication completes successfully
- [ ] Tokens are stored securely
- [ ] Token refresh works automatically

### Database Operations
- [ ] Connection establishes successfully
- [ ] Simple queries execute correctly
- [ ] Complex queries handle properly
- [ ] Error handling works for invalid queries
- [ ] Results are formatted correctly

### Cleanup
- [ ] Extension uninstalls cleanly
- [ ] No residual files or settings
- [ ] No memory leaks or resource issues

## Troubleshooting

### Debug Mode
Enable debug logging in VS Code settings:
```json
{
    "redshift.debugMode": true,
    "redshift.logLevel": "trace"
}
```

### Extension Logs
Check Output panel → "Redshift Extension" for detailed logs.

### Common Error Solutions

#### "Extension not found"
- Verify VSIX installation path
- Check VS Code version compatibility (requires ^1.85.0)

#### "Authentication failed"
- Verify Azure AD configuration
- Check client ID and tenant ID
- Validate redirect URI

#### "Connection timeout"
- Check network connectivity
- Verify Redshift cluster endpoint
- Validate security group settings

---

**Last Updated**: December 2024  
**Version**: 1.2.0  
**Status**: All tests passing ✅
