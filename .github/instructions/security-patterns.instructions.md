---
applyTo: "src/{security,auth}/**/*.ts"
description: "Security and compliance patterns for VS Code Redshift extension authentication and data protection"
---

# Security and Compliance Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) and enterprise security best practices.

## Credential Management
- NEVER log credentials, tokens, or connection strings
- Use VS Code SecretStorage for persistent credential storage
- Implement token rotation and expiration handling
- Use environment variables for development credentials only

## OAuth Implementation
- Follow OAuth 2.0 best practices with PKCE
- Implement proper state validation
- Handle token refresh automatically
- Store tokens securely using SecretStorage

## Audit Logging
- Log all database operations with timestamp and user context
- Include security-relevant events (authentication, authorization failures)
- Use structured logging with consistent format
- Implement log rotation and cleanup policies

## Connection Security
- Always use encrypted connections (SSL/TLS)
- Validate certificates in production environments
- Implement connection timeout and retry policies
- Use connection pooling with proper cleanup

## Example Secure Implementation
```typescript
export class SecureCredentialManager {
  private static readonly SECRET_KEY_PREFIX = 'redshift.credentials';
  
  constructor(private readonly secretStorage: vscode.SecretStorage) {}

  /**
   * Stores credentials securely without logging sensitive data
   */
  public async storeCredentials(profileName: string, credentials: OAuthCredentials): Promise<void> {
    const key = `${SecureCredentialManager.SECRET_KEY_PREFIX}.${profileName}`;
    const serialized = JSON.stringify({
      clientId: credentials.clientId,
      // Never store client secret in logs
      hasSecret: !!credentials.clientSecret,
      tokenUrl: credentials.tokenUrl,
      scope: credentials.scope
    });
    
    await this.secretStorage.store(key, JSON.stringify(credentials));
    
    // Log only non-sensitive information
    console.log(`Stored credentials for profile: ${profileName}`);
    // Never log: credentials, tokens, secrets
  }

  /**
   * Retrieves credentials with audit logging
   */
  public async getCredentials(profileName: string): Promise<OAuthCredentials | undefined> {
    const key = `${SecureCredentialManager.SECRET_KEY_PREFIX}.${profileName}`;
    const stored = await this.secretStorage.get(key);
    
    if (stored) {
      console.log(`Retrieved credentials for profile: ${profileName}`);
      return JSON.parse(stored);
    }
    
    console.log(`No credentials found for profile: ${profileName}`);
    return undefined;
  }
}
```

## VS Code Task Automation for Security Operations

### VS Code Task Execution Pattern for Security Operations
**ALWAYS use this standardized pattern for all security-related VS Code task execution**:

```typescript
// 1. Execute security-related VS Code task
run_vs_code_task("shell: npm: test:oauth", "workspace-folder")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "OAuth tests passed", "Security validation complete", or completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("error") || output.includes("failed") || output.includes("authentication failed")) {
    throw new Error(`Security task failed: ${output}`)
}
```

### Security-Specific Task Integration
Apply this pattern to:
- OAuth authentication testing
- Token rotation validation
- Credential storage verification
- Audit log generation
- Security compliance checks
- Certificate validation
- Authentication flow testing

**CRITICAL**: Never log security task outputs that may contain sensitive information. Use filtered output logging for security operations.

## Security Checklist
- [ ] No credentials in logs or console output
- [ ] All tokens stored in SecretStorage
- [ ] OAuth flows use PKCE
- [ ] Connections use TLS/SSL
- [ ] Audit logging for all security events
- [ ] Token expiration handling
- [ ] Connection timeout configuration
- [ ] Error messages don't leak sensitive information
