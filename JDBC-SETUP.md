# Redshift JDBC Extension - Complete Setup Guide

> **Status**: ✅ **Production Ready** - Successfully tested with real Amazon Redshift clusters

This guide provides comprehensive instructions for setting up and using the Redshift JDBC extension with full SSO compatibility.

## Overview

The extension uses a hybrid architecture:
- **Node.js Frontend**: VS Code extension and OAuth flow management
- **Java JDBC Backend**: Official Amazon Redshift JDBC driver with SSO plugins
- **Integration Bridge**: Seamless communication between Node.js and Java layers

This approach ensures 100% compatibility with DBeaver's SSO authentication flow.

### ✅ Verified Functionality
- OAuth authentication with Azure AD
- JDBC connectivity using official Amazon Redshift driver v2.1.0.25
- Query execution against production Redshift clusters
- Row counting and result handling (fixed in v1.0.1)

## Prerequisites

### Required Software
1. **Java Development Kit (JDK) 8 or higher**
   ```powershell
   java -version
   javac -version
   ```
   Download from: https://adoptium.net/

2. **Node.js and npm**
   ```powershell
   node --version
   npm --version
   ```
   Download from: https://nodejs.org/

3. **VS Code with dbcode extension**
   - Install VS Code: https://code.visualstudio.com/
   - Install dbcode extension from marketplace

### Directory Structure
After setup, you'll have:
```
DBCode/
├── src/                           # Node.js extension code
│   ├── extension.ts               # Main extension
│   ├── redshift-jdbc-helper.ts    # Java bridge
│   └── redshift-jdbc-oauth-tool.ts # OAuth + JDBC tool
├── jdbc/                          # Java JDBC layer
│   ├── lib/                       # JDBC driver JAR files
│   │   └── redshift-jdbc42-2.1.0.25.jar
│   ├── bin/                       # Compiled Java classes
│   │   └── RedshiftSSO.class
│   └── java/                      # Java source files
│       └── RedshiftSSO.java       # Java SSO helper
└── out/                           # Compiled TypeScript
```

## Installation Steps

### Step 1: Clone and Install
```powershell
# Clone the repository (if not already done)
git clone <repository-url>
cd DBCode

# Install Node.js dependencies
npm install
```

### Step 2: Run Automated Setup
```powershell
# Run the complete setup script
npm run setup-jdbc
```

This script will:
1. Check Java and Node.js prerequisites
2. Guide you through JDBC driver download
3. Compile Java classes
4. Run verification tests

### Step 3: Manual JDBC Driver Download (if needed)
If the automated setup requests manual download:

1. Visit: https://docs.aws.amazon.com/redshift/latest/mgmt/jdbc20-download.html
2. Download: `redshift-jdbc42-2.1.0.25.jar` (same version as DBeaver)
3. Place in: `jdbc\lib\redshift-jdbc42-2.1.0.25.jar`
4. Rerun: `npm run setup-jdbc`

### Step 4: Verify Installation (Windows PowerShell)
```powershell
# Test the JDBC setup
npm run test-jdbc

# Run TypeScript compilation
npm run compile

# Run all tests
npm test
```

## Configuration

### VS Code Settings
Configure the extension via VS Code settings (File → Preferences → Settings):

```json
{
  "customDbcodeRedshiftDriver.host": "your-cluster.region.redshift.amazonaws.com",
  "customDbcodeRedshiftDriver.port": 5439,
  "customDbcodeRedshiftDriver.database": "your-database",
  "customDbcodeRedshiftDriver.oauthClientId": "your-azure-ad-client-id",
  "customDbcodeRedshiftDriver.oauthTenantId": "your-azure-ad-tenant-id",
  "customDbcodeRedshiftDriver.region": "your-aws-region",
  "customDbcodeRedshiftDriver.clusterId": "your-cluster-id"
}
```

### Azure AD Application Setup
Your Azure AD application must be configured with:
- **Redirect URI**: `http://localhost:7890/redshift/`
- **Scopes**: `openid` and custom scope `api://[client-id]/jdbc_login`
- **Platform**: Single-page application (SPA)

## Usage

### Basic Usage
1. Press `F5` in VS Code to launch Extension Development Host
2. Open dbcode panel in the development host
3. Run "Register Redshift Driver" command from Command Palette
4. Use dbcode to create a new connection with the Redshift driver
5. Authenticate via browser when prompted

### Programmatic Usage
```typescript
import { RedshiftJDBCOAuthTool } from './src/redshift-jdbc-oauth-tool';

const tool = new RedshiftJDBCOAuthTool();

const result = await tool.executeQuery({
  host: 'cluster.region.redshift.amazonaws.com',
  port: 5439,
  database: 'dev',
  tenantId: 'your-tenant-id',
  clientId: 'your-client-id',
  scope: 'openid api://client-id/jdbc_login',
  redirectUri: 'http://localhost:7890/redshift/',
  region: 'us-east-1',
  clusterId: 'your-cluster',
  sql: 'SELECT current_user, current_database(), version()'
});

console.log('Results:', result.rows);
```

### Testing Individual Components (Windows PowerShell)
```powershell
# Test JDBC helper only
node -e "const h = require('./out/redshift-jdbc-helper.js'); new h.RedshiftJDBCHelper().checkSetup().then(console.log)"

# Test OAuth flow only
npm run compile
node out\manual-redshift-oauth.js

# Test complete JDBC integration
npm run test-jdbc
```

## Troubleshooting

### Common Issues

#### Java Not Found
```
Error: Java not found. Please install Java 8 or higher.
```
**Solution**: Install JDK from https://adoptium.net/ and ensure `java` and `javac` are in PATH.

#### JDBC Driver Missing
```
Error: JDBC driver not found. Please download manually.
```
**Solution**: Download the driver manually from AWS documentation and place in `jdbc/lib/`.

#### Compilation Failures
```
Error: Java compilation failed
```
**Solutions** (Windows PowerShell):
1. Verify JDBC driver is in `jdbc\lib\`
2. Check Java classpath: `javac -cp "jdbc\lib\redshift-jdbc42-2.1.0.25.jar" jdbc\java\RedshiftSSO.java`
3. Ensure no syntax errors in Java code
4. Verify all dependencies are present in `jdbc\lib\`

#### OAuth Redirect Issues
```
Error: redirect_uri_mismatch
```
**Solution**: Verify Azure AD app registration includes exact redirect URI: `http://localhost:7890/redshift/`

#### Connection Timeouts
```
Error: Connection timed out
```
**Solutions**:
1. Check network connectivity to Redshift cluster
2. Verify security group rules allow access on port 5439
3. Confirm cluster is in "available" state

### Debug Mode
Enable detailed logging:
```typescript
// In your test script
process.env.NODE_ENV = 'development';
```

This will show:
- JDBC connection parameters (tokens redacted)
- Java process stdout/stderr
- Detailed error messages

### Log Files
- **JDBC Debug**: Check Java process stderr output
- **Extension Logs**: VS Code Developer Tools → Console
- **OAuth Flow**: Browser network tab during authentication

## Security Considerations

### Token Handling
- Azure AD tokens are never logged or persisted
- Tokens are passed to Java process via command line (consider environment variables for production)
- JDBC connections are closed immediately after query execution

### Network Security
- OAuth flow uses localhost redirect only
- All Redshift connections use SSL/TLS
- No credentials stored in configuration files

### Java Security
- Java process runs with minimal privileges
- JDBC driver loaded from verified AWS source only
- No dynamic class loading or reflection used

## Performance Notes

### Startup Time
- First query: ~3-5 seconds (includes OAuth + Java process startup)
- Subsequent queries: ~1-2 seconds (OAuth token cached, Java startup)

### Memory Usage
- Node.js process: ~50MB
- Java process: ~200MB (JDBC driver overhead)
- Total per connection: ~250MB

### Optimization Tips
1. Cache OAuth tokens where possible (VS Code SecretStorage)
2. Reuse JDBC connections within same session
3. Use connection pooling for high-frequency queries

## Development

### Building from Source (Windows PowerShell)
```powershell
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Setup JDBC
npm run setup-jdbc

# Run tests
npm test

# Package extension
npm run package
```

### Contributing
1. Fork the repository
2. Create feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit pull request

### Testing (Windows PowerShell)
```powershell
# Unit tests only
npm run test

# Integration tests (requires JDBC setup)
npm run test-jdbc

# Full test suite
npm test
npm run test-jdbc
```

## License

This extension is licensed under the MIT License. The Amazon Redshift JDBC driver is subject to Amazon's license terms.

## Support

For issues and questions:
1. Check this documentation
2. Review GitHub issues
3. Create new issue with detailed error information
4. Include Java version, Node.js version, and setup details
