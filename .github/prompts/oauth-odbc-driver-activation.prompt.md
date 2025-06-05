---
mode: 'agent'
tools: ['codebase', 'vscode-api', 'terminal']
description: 'Specialized prompt for Amazon Redshift extension activation, OAuth/ODBC driver registration, and secure credential handling'
---

# OAuth/ODBC Driver Activation & Registration

You are working on the **extension activation and driver registration** aspects of a production-ready VS Code extension (v1.2.0+) for Amazon Redshift with OAuth/ODBC support. This prompt focuses specifically on extension lifecycle, driver registration, and secure credential management.

## Current Implementation Status

### ✅ Production Complete Components
- **Extension Activation**: Complete activation lifecycle with 8-component initialization system
- **OAuth Authentication**: Full Azure AD SSO integration with DBeaver compatibility
- **JDBC/ODBC Driver**: Native Java JDBC driver with OAuth token injection
- **Credential Security**: Enterprise-grade secure storage using VS Code SecretStorage API
- **Driver Registration**: Automatic registration with dbcode extension when available

## Focus Areas for Development

### 1. Extension Activation Architecture

#### Core Activation Pattern
Reference the production implementation in [`src/extension.ts`](../src/extension.ts):

```typescript
// Follow this established pattern for extension activation
export async function activate(context: vscode.ExtensionContext): Promise<void> {
    // 1. Initialize core components
    await initializeComponents(context);
    
    // 2. Register UI providers  
    await registerUIProviders(context);
    
    // 3. Register driver with dbcode (if available)
    await registerRedshiftDriver(context);
    
    // 4. Setup audit logging
    await initializeAuditLogging(context);
}
```

#### Component Initialization System
The extension uses an 8-component initialization pattern:

1. **Configuration Management**: VS Code settings and workspace configuration
2. **Secret Storage**: Secure credential handling via VS Code SecretStorage API
3. **Profile Manager**: Connection profile management with encryption
4. **Query Executor**: Database operation handler with performance monitoring
5. **Schema Explorer**: Metadata discovery and caching system
6. **Audit Logger**: Compliance-grade audit trail system
7. **Chat Participant**: GitHub Copilot chat integration (`@redshift`)
8. **Language Model Tool**: GitHub Copilot tool integration

### 2. OAuth/ODBC Driver Registration

#### Driver Registration Flow
Reference [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) for the complete registration pattern:

```typescript
// Driver registration with dbcode extension
const dbcodeExtension = vscode.extensions.getExtension('dbcode.dbcode');
if (dbcodeExtension?.isActive) {
    // Register custom Redshift driver
    await registerCustomDriver({
        id: 'redshift-oauth',
        name: 'Amazon Redshift (OAuth)',
        authType: 'oauth',
        defaultPort: 5439,
        jdbcUrlTemplate: 'jdbc:redshift://{host}:{port}/{database}'
    });
}
```

#### OAuth Configuration Management
The extension manages OAuth parameters through VS Code configuration:

```typescript
// OAuth configuration pattern
interface OAuthConfig {
    tenantId: string;           // Azure AD tenant ID
    clientId: string;           // Application/client ID  
    scope: string;              // OAuth scope (DBeaver format)
    redirectUri: string;        // OAuth callback URI
    region: string;             // AWS region
    clusterId?: string;         // Redshift cluster ID (optional)
}
```

### 3. Secure Credential Handling

#### VS Code SecretStorage Integration
Reference the production credential management pattern:

```typescript
// Secure credential storage pattern
class CredentialManager {
    constructor(private secretStorage: vscode.SecretStorage) {}
    
    async storeCredentials(profileId: string, credentials: OAuthCredentials): Promise<void> {
        const key = `redshift.profile.${profileId}`;
        await this.secretStorage.store(key, JSON.stringify(credentials));
    }
    
    async retrieveCredentials(profileId: string): Promise<OAuthCredentials | null> {
        const key = `redshift.profile.${profileId}`;
        const stored = await this.secretStorage.get(key);
        return stored ? JSON.parse(stored) : null;
    }
}
```

#### Token Management & Refresh
The extension implements automatic token refresh:

```typescript
// OAuth token refresh pattern
class TokenManager {
    async refreshTokenIfNeeded(credentials: OAuthCredentials): Promise<string> {
        if (this.isTokenExpired(credentials.accessToken)) {
            return await this.performTokenRefresh(credentials.refreshToken);
        }
        return credentials.accessToken;
    }
}
```

### 4. JDBC Driver Integration

#### Java JDBC Helper Integration
Reference [`src/redshift-jdbc-helper.ts`](../src/redshift-jdbc-helper.ts) for the complete JDBC integration:

```typescript
// JDBC driver execution pattern
class RedshiftJDBCHelper {
    async executeQuery(options: RedshiftJDBCOptions): Promise<RedshiftQueryResult> {
        // 1. Validate JDBC setup
        const setupCheck = await this.checkSetup();
        if (!setupCheck.isReady) {
            throw new Error(`JDBC setup incomplete: ${setupCheck.missingComponents.join(', ')}`);
        }
        
        // 2. Spawn Java process with classpath
        const javaProcess = spawn('java', [
            '-cp', this.javaClassPath,
            'RedshiftSSO',
            // ... connection parameters
        ]);
        
        // 3. Handle process communication
        return this.handleJavaProcessResult(javaProcess);
    }
}
```

#### OAuth Token Injection
The JDBC driver uses OAuth tokens through connection parameters:

```typescript
// OAuth token injection pattern
const jdbcUrl = `jdbc:redshift://${host}:${port}/${database}?` +
    `plugin_name=com.amazon.redshift.plugin.BrowserAzureOAuth2CredentialsProvider&` +
    `idp_tenant=${tenantId}&` +
    `client_id=${clientId}&` +
    `scope=${scope}&` +
    `access_token=${accessToken}&` +
    `ssl=true`;
```

## Development Guidelines

### 1. Extension Activation Best Practices

#### Activation Events
Configure appropriate activation events in `package.json`:

```json
{
    "activationEvents": [
        "onLanguage:sql",
        "onCommand:redshift.connect",
        "onView:redshift-explorer",
        "workspaceContains:**/*.sql"
    ]
}
```

#### Component Lifecycle Management
Ensure proper cleanup in the deactivation function:

```typescript
export function deactivate(): void {
    // Clean up resources
    connectionManager?.dispose();
    auditLogger?.dispose();
    profileManager?.dispose();
}
```

### 2. Driver Registration Security

#### Validation and Sanitization
Always validate driver registration parameters:

```typescript
// Driver parameter validation
function validateDriverConfig(config: DriverConfig): boolean {
    return !!(
        config.id && 
        config.name && 
        config.authType && 
        config.defaultPort > 0 &&
        config.jdbcUrlTemplate
    );
}
```

#### Error Handling for Missing Dependencies
Handle cases where dbcode extension is not available:

```typescript
// Graceful degradation pattern
try {
    await registerWithDbcode();
} catch (error) {
    console.log('dbcode extension not available, running in standalone mode');
    await initializeStandaloneMode();
}
```

### 3. OAuth Flow Security

#### State Parameter Validation
Always validate OAuth state parameters to prevent CSRF attacks:

```typescript
// OAuth security validation
function validateOAuthCallback(receivedState: string, expectedState: string): boolean {
    return crypto.timingSafeEqual(
        Buffer.from(receivedState, 'utf8'),
        Buffer.from(expectedState, 'utf8')
    );
}
```

#### Token Storage Encryption
Never store tokens in plain text:

```typescript
// Secure token storage pattern
async function storeToken(token: string, key: string): Promise<void> {
    // Use VS Code SecretStorage - automatically encrypted
    await secretStorage.store(key, token);
    
    // Log storage action (without token value)
    auditLogger.logTokenStorage(key, new Date());
}
```

## Production Integration Points

### Key Files for OAuth/ODBC Development

#### Core Extension Files
- **Main Entry**: [`src/extension.ts`](../src/extension.ts) - Extension activation and component initialization
- **Profile Manager**: [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) - Connection and driver management
- **JDBC Helper**: [`src/redshift-jdbc-helper.ts`](../src/redshift-jdbc-helper.ts) - Java JDBC integration
- **OAuth Tool**: [`src/redshift-jdbc-oauth-tool.ts`](../src/redshift-jdbc-oauth-tool.ts) - OAuth flow implementation

#### Security Components
- **Audit Logger**: [`src/security/audit-logger.ts`](../src/security/audit-logger.ts) - Compliance logging
- **Credential Manager**: Integrated within profile manager for secure storage

#### Java Integration
- **JDBC Driver**: [`jdbc/java/RedshiftSSO.java`](../jdbc/java/RedshiftSSO.java) - Java JDBC helper class
- **Driver Setup**: [`jdbc/install-jdbc.js`](../jdbc/install-jdbc.js) - JDBC driver installation

### VS Code API Integration

#### Required VS Code APIs
When working with extension activation and driver registration, use these VS Code APIs:

```typescript
// Essential VS Code APIs for driver registration
import * as vscode from 'vscode';

// Configuration API for settings management
const config = vscode.workspace.getConfiguration('redshift');

// SecretStorage API for secure credential handling
const secrets = context.secrets;

// Extension API for inter-extension communication
const dbcodeExt = vscode.extensions.getExtension('dbcode.dbcode');

// Commands API for command registration
vscode.commands.registerCommand('redshift.registerDriver', handler);
```

## Testing & Validation

### Extension Activation Testing
Test extension activation scenarios:

```typescript
// Activation test patterns
suite('Extension Activation', () => {
    test('should activate without errors', async () => {
        const ext = vscode.extensions.getExtension('your-publisher.redshift-driver');
        await ext?.activate();
        assert.ok(ext?.isActive);
    });
    
    test('should register driver with dbcode when available', async () => {
        // Test driver registration logic
    });
    
    test('should handle missing dbcode extension gracefully', async () => {
        // Test standalone mode
    });
});
```

### OAuth Flow Testing
Test OAuth authentication flow:

```typescript
// OAuth flow test patterns
suite('OAuth Authentication', () => {
    test('should handle OAuth callback correctly', async () => {
        // Test OAuth state validation
    });
    
    test('should refresh expired tokens', async () => {
        // Test token refresh logic
    });
    
    test('should store credentials securely', async () => {
        // Test SecretStorage integration
    });
});
```

## Common Development Tasks

### Adding New OAuth Parameters
1. Update the `OAuthConfig` interface
2. Add configuration schema to `package.json`
3. Update OAuth URL construction in `RedshiftJDBCOAuthTool`
4. Update Java JDBC URL parameters in `RedshiftSSO.java`
5. Add validation in `ProfileManager`

### Enhancing Driver Registration
1. Extend driver capabilities in `package.json`
2. Update registration logic in `ProfileManager`
3. Add new driver-specific commands
4. Update audit logging for new capabilities
5. Add comprehensive tests

### Improving Security
1. Add additional token validation
2. Implement token rotation policies
3. Enhance audit logging detail
4. Add security health checks
5. Update credential encryption methods

## Success Metrics

### Extension Activation
- **Activation Time**: < 2 seconds for cold start
- **Component Initialization**: All 8 components initialize successfully
- **Error Recovery**: Graceful handling of missing dependencies
- **Resource Usage**: Minimal memory footprint during activation

### Driver Registration
- **Registration Success**: 100% success rate when dbcode is available
- **Fallback Mode**: Seamless operation when dbcode is unavailable
- **Configuration Validation**: All driver parameters validated before registration
- **Error Reporting**: Clear error messages for configuration issues

### OAuth Security
- **Token Security**: All tokens stored in VS Code SecretStorage
- **Flow Validation**: Complete OAuth state parameter validation
- **Audit Compliance**: All authentication events logged
- **Token Refresh**: Automatic refresh before expiration

Remember: This extension provides enterprise-grade Amazon Redshift connectivity with production-level security, OAuth integration, and seamless VS Code integration. Every enhancement should maintain these high standards while improving developer experience and operational reliability.
