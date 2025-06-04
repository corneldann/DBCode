# 🏗️ Development & Architecture Guide

## Architecture Overview

### Extension Components

```
src/
├── extension.ts                    # Main extension entry point
├── redshift-chat-participant.ts    # Chat participant implementation
├── redshift-language-model-tool.ts # Language Model Tool integration
├── redshift-oauth-tool.ts          # OAuth authentication
├── redshift-jdbc-helper.ts         # JDBC connection management
└── copilot-redshift-tool.ts        # Copilot tool wrapper
```

### Component Interactions

```
VS Code Extension Host
├── Extension Activation (extension.ts)
├── Chat Participant Registration (@redshift)
├── Language Model Tool Registration (AI Tools)
├── OAuth Service (Azure AD)
└── JDBC Service (Amazon Redshift)
```

## Technical Implementation

### Extension Activation
```typescript
// extension.ts - Main activation function
export function activate(context: vscode.ExtensionContext) {
    // Register chat participant
    const participant = vscode.chat.createChatParticipant(
        'redshift', 
        handler
    );
    
    // Register language model tool
    const tool = vscode.lm.registerTool(
        'redshift-jdbc-oauth-tool',
        toolHandler
    );
    
    context.subscriptions.push(participant, tool);
}
```

### Chat Participant
The `@redshift` chat participant provides natural language interaction:
- Command parsing and routing
- SQL query generation assistance
- Connection management
- Result formatting

### Language Model Tool
AI-powered tool that appears in "Select Tools":
- Integrates with VS Code's Language Model API
- Provides schema-aware SQL generation
- Enhances Copilot responses with database context

### Authentication Flow
```mermaid
graph LR
    A[User Request] --> B[Check Token]
    B --> C{Valid Token?}
    C -->|No| D[OAuth Flow]
    C -->|Yes| E[Execute Query]
    D --> F[Azure AD Login]
    F --> G[Store Token]
    G --> E
```

### JDBC Integration
- **Driver**: Amazon Redshift JDBC driver
- **Connection Pooling**: Efficient resource management
- **SSL/TLS**: Secure database connections
- **OAuth Integration**: Token-based authentication

## Development Environment

### Prerequisites
```powershell
# Node.js 18+
node --version

# VS Code 1.85.0+
code --version

# TypeScript compiler
npm install -g typescript
```

### Setup Commands
```powershell
# Clone and setup
git clone <repository>
cd DBCode

# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode for development
npm run watch
```

### Build Process
```powershell
# Development build
npm run compile

# Production package
npm run package

# Clean build
npm run clean
```

## Configuration

### VS Code Settings
```json
{
    "redshift.oauthConfig": {
        "clientId": "your-azure-ad-client-id",
        "tenantId": "your-azure-ad-tenant-id",
        "redirectUri": "vscode://vscode.redshift-extension"
    },
    "redshift.connectionConfig": {
        "host": "your-cluster.region.redshift.amazonaws.com",
        "port": 5439,
        "database": "your-database",
        "ssl": true
    },
    "redshift.debugMode": false,
    "redshift.logLevel": "info"
}
```

### Package Configuration
```json
// package.json - Key configurations
{
    "contributes": {
        "chatParticipants": [{
            "id": "redshift",
            "name": "redshift",
            "description": "Amazon Redshift database assistant"
        }],
        "configuration": {
            "title": "Redshift Extension",
            "properties": {
                "redshift.oauthConfig": {
                    "type": "object",
                    "description": "OAuth configuration"
                }
            }
        }
    }
}
```

## Testing Strategy

### Unit Tests
```typescript
// src/test/extension.test.ts
suite('Extension Tests', () => {
    test('Extension activation', async () => {
        const ext = vscode.extensions.getExtension('redshift.extension');
        await ext?.activate();
        assert.ok(ext?.isActive);
    });
});
```

### Integration Tests
- OAuth flow testing
- JDBC connection testing
- Chat participant interaction testing
- Language Model Tool integration testing

### Manual Testing
- Extension Development Host (`F5`)
- VSIX installation testing
- Real database connection testing
- Authentication flow validation

## Debugging

### Debug Configuration
```json
// .vscode/launch.json
{
    "type": "extensionHost",
    "request": "launch",
    "name": "Run Extension",
    "runtimeExecutable": "${execPath}",
    "args": [
        "--extensionDevelopmentPath=${workspaceFolder}"
    ]
}
```

### Logging
```typescript
// Use VS Code's output channel
const outputChannel = vscode.window.createOutputChannel('Redshift');
outputChannel.appendLine('Debug message');
outputChannel.show();
```

### Common Debug Scenarios
1. **Extension not activating**: Check activation events
2. **Chat participant not found**: Verify registration
3. **OAuth failures**: Check Azure AD configuration
4. **JDBC errors**: Validate connection parameters

## Performance Optimization

### Bundle Optimization
```javascript
// webpack.config.js
module.exports = {
    target: 'node',
    entry: './src/extension.ts',
    externals: {
        vscode: 'commonjs vscode'
    },
    optimization: {
        minimize: true
    }
};
```

### Memory Management
- Proper disposal of resources
- Connection pooling for JDBC
- Token caching for OAuth
- Event listener cleanup

### Load Time Optimization
- Lazy loading of heavy components
- Deferred initialization
- Minimal activation events

## Security Considerations

### OAuth Security
- Secure token storage in VS Code's SecretStorage
- Token expiration handling
- Refresh token management
- PKCE (Proof Key for Code Exchange) implementation

### JDBC Security
- SSL/TLS encrypted connections
- Connection parameter validation
- SQL injection prevention
- Credential protection

### Extension Security
- Input validation for chat commands
- Safe SQL query construction
- Error message sanitization
- Secure configuration handling

## Extension Packaging

### VSIX Creation
```powershell
# Create VSIX package
npm run package

# Output: vscode-redshift-copilot-tool-1.2.0.vsix
```

### Publishing Preparation
1. Update version in package.json
2. Update CHANGELOG.md
3. Run comprehensive tests
4. Create VSIX package
5. Test installation from VSIX

### Release Process
1. **Development**: Feature implementation and testing
2. **Staging**: VSIX creation and manual testing
3. **Production**: Final validation and release
4. **Documentation**: Update guides and examples

## Troubleshooting

### Common Issues

#### Extension Won't Activate
```powershell
# Check VS Code logs
code --log-level=trace

# Verify package.json activation events
# Check for JavaScript/TypeScript compilation errors
```

#### Chat Participant Not Working
```typescript
// Verify registration in extension.ts
const participant = vscode.chat.createChatParticipant('redshift', handler);
context.subscriptions.push(participant);
```

#### OAuth Failures
- Verify Azure AD app registration
- Check redirect URI configuration
- Validate client credentials
- Review token storage permissions

#### JDBC Connection Issues
- Test network connectivity to Redshift
- Verify JDBC driver installation
- Check connection parameters
- Validate security group settings

### Debug Commands
```powershell
# View extension logs
code --inspect-extensions

# Reset VS Code extension cache
code --reset-extensions

# Install from local VSIX
code --install-extension ./vscode-redshift-copilot-tool-1.2.0.vsix
```

## Best Practices

### Code Organization
- Separate concerns (auth, database, UI)
- Use TypeScript interfaces for type safety
- Implement proper error handling
- Follow VS Code extension guidelines

### Testing
- Write tests for all public APIs
- Test error conditions
- Validate with real database connections
- Automate testing where possible

### Documentation
- Keep README.md current
- Document all configuration options
- Provide usage examples
- Maintain troubleshooting guides

### Performance
- Minimize extension activation time
- Use connection pooling
- Implement proper caching
- Monitor memory usage

---

**Architecture**: Modular & Extensible  
**Testing**: Comprehensive & Automated  
**Performance**: Optimized & Efficient  
**Security**: Enterprise-Grade
