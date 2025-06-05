# VS Code Extension Debugging Template

Debug and troubleshoot issues with the VS Code Redshift extension.

## Extension Information
- **Name**: Redshift Copilot Agent Tool
- **Version**: 2.0.0
- **Extension ID**: redshift-team.vscode-redshift-copilot-tool

## Current Issue
${input:issue:Describe the issue you're experiencing}

## Debugging Steps

### 1. Check Extension Status
- Verify extension is activated: Look for "Redshift chat participant registered" in output
- Check command registration: Open Command Palette and search for "redshift"
- Validate configuration: Check VS Code settings for redshift configurations

### 2. Review Logs
Please check the following log sources:
- **Extension Host Output**: View → Output → Extension Host
- **Redshift Extension Output**: View → Output → Redshift Extension
- **Developer Console**: Help → Toggle Developer Tools

### 3. Connection Diagnostics
Run the following diagnostic commands:
- `redshift.runDiagnostics` - Full system diagnostics
- `redshift.testConnection` - Test database connectivity
- `redshift.validateSecurityConfig` - Verify OAuth configuration

### 4. Common Issues and Solutions

#### Extension Not Activating
- Check VS Code version compatibility (requires 1.95.0+)
- Verify extension dependencies are installed
- Check for conflicting extensions

#### Connection Issues
- Verify OAuth credentials in SecretStorage
- Check network connectivity to Redshift cluster
- Validate JDBC driver installation

#### Chat Participant Not Working
- Ensure GitHub Copilot extension is installed and active
- Verify chat participant registration in extension logs
- Check for Copilot subscription status

### 5. Collect Diagnostic Information
If the issue persists, collect:
- Extension version and VS Code version
- Error messages from all log sources
- Steps to reproduce the issue
- Expected vs actual behavior

## Related Files
Reference these files for debugging context:
- #extension.ts - Main extension activation
- #redshift-chat-participant-refactored.ts - Chat participant implementation
- #redshift-language-model-tool.ts - Language model tool
- #audit-logger.ts - Audit and error logging

## Advanced Debugging
For complex issues, enable debug logging:
1. Set `redshiftCopilotTool.enableDebugLogging` to `true`
2. Restart VS Code
3. Reproduce the issue
4. Collect detailed logs from the output panel
