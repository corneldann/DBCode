# Project Purpose

This project is a production-ready VS Code extension to connect to Amazon Redshift using OAuth authentication, integrated with the dbcode extension, and designed for use with the GitHub Copilot agent. It provides secure, automated, and AI-assisted database workflows with **100% compatibility with DBeaver's SSO flow** using the official Amazon Redshift JDBC driver.

## Features

- **Official JDBC Driver Support**: Uses Amazon's official Redshift JDBC driver with BrowserAzureOAuth2CredentialsProvider plugin
- **100% DBeaver SSO Compatibility**: Matches DBeaver's exact OAuth flow and authentication parameters
- **Automated OAuth Flow**: Browser login, token exchange, and secure credential handling
- **Real Redshift Metadata Discovery**: Live schema, table, and column discovery
- **Hybrid Architecture**: Node.js frontend with Java JDBC backend for maximum compatibility
- **Secure Credential Handling**: VS Code SecretStorage integration
- **Complete Documentation**: Setup, usage, and troubleshooting guidance
- **Comprehensive Test Coverage**: Automated testing for all components
- **Easy Installation**: Packaged as `.vsix` with automated setup scripts

## Architecture

The extension uses a hybrid approach to achieve 100% Redshift SSO compatibility:

1. **Node.js Layer** (`src/`): VS Code extension, OAuth flow, and UI integration
2. **Java JDBC Layer** (`jdbc/`): Official Redshift JDBC driver with SSO plugins
3. **Integration Bridge** (`RedshiftJDBCHelper`): Spawns Java processes from Node.js

This architecture ensures that we use the exact same JDBC driver and SSO plugins that DBeaver uses, guaranteeing compatibility.

## Quick Start

### 1. Prerequisites
- **Java 8 or higher**: `java -version`
- **Node.js**: For VS Code extension development
- **VS Code with dbcode extension**: Install from marketplace

### 2. Installation
1. Clone or download this extension
2. Install dependencies: `npm install`
3. Set up JDBC environment: `npm run setup-jdbc`
4. Test the setup: `npm run test-jdbc`

### 3. Configuration
Configure via VS Code settings (File → Preferences → Settings):
- `customDbcodeRedshiftDriver.host`: Redshift cluster endpoint
- `customDbcodeRedshiftDriver.port`: Port (default: 5439)
- `customDbcodeRedshiftDriver.database`: Database name
- `customDbcodeRedshiftDriver.oauthClientId`: Azure AD application ID
- `customDbcodeRedshiftDriver.oauthTenantId`: Azure AD tenant ID
- `customDbcodeRedshiftDriver.region`: AWS region
- `customDbcodeRedshiftDriver.clusterId`: Redshift cluster ID

### 4. Usage
1. Press `F5` to launch Extension Development Host
2. Open dbcode panel in the development host
3. Run "Register Redshift Driver" command
4. Use dbcode to connect to Redshift with SSO authentication

## JDBC Driver Setup

The extension requires the official Amazon Redshift JDBC driver for SSO compatibility:

### Automatic Setup (Recommended)
```powershell
npm run setup-jdbc
```

This will:
1. Guide you through downloading the JDBC driver
2. Compile the Java helper class
3. Verify the setup

### Manual Setup
1. **Download JDBC Driver**:
   - Visit: https://docs.aws.amazon.com/redshift/latest/mgmt/jdbc20-download.html
   - Download: `redshift-jdbc42-2.1.0.25.jar` (same version as DBeaver)
   - Place in: `jdbc\lib\redshift-jdbc42-2.1.0.25.jar`

2. **Compile Java Class** (Windows PowerShell):
   ```powershell
   javac -cp "jdbc\lib\redshift-jdbc42-2.1.0.25.jar" -d jdbc\bin jdbc\java\RedshiftSSO.java
   ```

3. **Verify Setup**:
   ```powershell
   npm run test-jdbc
   ```

## OAuth Authentication Flow

The extension uses the exact same OAuth flow as DBeaver:

1. **Browser Authentication**: Opens browser to Azure AD login page
2. **Token Exchange**: Receives authorization code and exchanges for access token
3. **JWT Processing**: Extracts UPN from Azure AD token for Redshift username format (`aad:username`)
4. **JDBC Connection**: Uses official Redshift JDBC driver with BrowserAzureOAuth2CredentialsProvider
5. **Query Execution**: Executes SQL queries with full SSO authentication

### Supported Authentication Parameters
- **Tenant ID**: Azure AD tenant identifier
- **Client ID**: Azure AD application registration ID
- **Scope**: `openid api://[client-id]/jdbc_login`
- **Redirect URI**: `http://localhost:7890/redshift/`

These parameters exactly match DBeaver's configuration for maximum compatibility.

## API Reference

### RedshiftJDBCOAuthTool

Main class for Redshift JDBC operations:

```typescript
import { RedshiftJDBCOAuthTool } from './src/redshift-jdbc-oauth-tool';

const tool = new RedshiftJDBCOAuthTool();

// Execute query with SSO
const result = await tool.executeQuery({
  host: 'cluster.region.redshift.amazonaws.com',
  port: 5439,
  database: 'dev',
  tenantId: 'your-tenant-id',
  clientId: 'your-client-id',
  scope: 'openid api://client-id/jdbc_login',
  redirectUri: 'http://localhost:7890/redshift/',
  region: 'us-east-1',
  clusterId: 'your-cluster-id',
  sql: 'SELECT * FROM your_table LIMIT 10'
});
```

### RedshiftJDBCHelper

Low-level JDBC integration:

```typescript
import { RedshiftJDBCHelper } from './src/redshift-jdbc-helper';

const helper = new RedshiftJDBCHelper();

// Check setup
const setup = await helper.checkSetup();
console.log('JDBC ready:', setup.isReady);

// Execute with token
const result = await helper.executeQuery({
  host: 'cluster.region.redshift.amazonaws.com',
  port: 5439,
  database: 'dev',
  user: 'aad:user@domain.com',
  accessToken: 'azure-ad-jwt-token',
  clientId: 'your-client-id',
  tenantId: 'your-tenant-id',
  sql: 'SELECT 1'
});
```

## Redshift OAuth Query Tool

This workspace includes a ready-to-use tool for running SQL queries on Amazon Redshift using AWS IAM (OAuth-style) authentication. This tool is auto-detectable by GitHub Copilot Agent.

### Usage

Import and call the tool in your code or use it via Copilot Agent:

```typescript
import { runRedshiftQueryWithIAM } from './src/redshift-oauth-tool';

const result = await runRedshiftQueryWithIAM({
  host: 'redshift-cluster-url',
  port: 5439,
  database: 'dev',
  user: 'awsuser',
  region: 'us-east-1',
  clusterId: 'my-cluster',
  awsAccessKeyId: 'AKIA...',
  awsSecretAccessKey: '...',
  sql: 'SELECT 1'
});
console.log(result);
```

#### Parameters
- `host`: Redshift cluster endpoint (host)
- `port`: Redshift port (default: 5439)
- `database`: Database name
- `user`: Database user
- `region`: AWS region
- `clusterId`: Redshift cluster identifier
- `awsAccessKeyId`: AWS access key
- `awsSecretAccessKey`: AWS secret key
- `sql`: SQL query to run

#### Returns
- A Promise resolving to the query result from Redshift.

#### Requirements
- Node.js
- `pg` and `@aws-sdk/*` libraries (install with `npm install pg @aws-sdk/signature-v4 @aws-sdk/protocol-http @aws-crypto/sha256-js`)

---

This tool is designed for Copilot Agent auto-detection. No further registration is needed if the file is present in your workspace.

## Manual OAuth 2.0 Authorization Code Flow for Redshift/Azure AD SSO (DBeaver-style)

This solution allows you to authenticate to Amazon Redshift using Azure AD SSO with the exact same browser flow as DBeaver, including:
- Fixed redirect URI (`http://localhost:7890/redshift/`)
- `response_mode=form_post`
- Your own app registration client ID and scope

### How it works
1. Starts a local Express server to receive the Azure AD authorization code.
2. Opens the browser to the Azure AD login page with the correct parameters.
3. Receives the code via POST to `/redshift/`.
4. Exchanges the code for an access token using the Azure AD token endpoint.
5. Uses the token as the password to connect to Redshift and run a query.

### Usage
1. Install dependencies:
   ```powershell
   npm install express open axios
   ```
2. Make sure your Azure AD app registration includes the redirect URI `http://localhost:7890/redshift/`.
3. Run the script:
   ```powershell
   npx ts-node src/manual-redshift-oauth.ts
   ```
   or compile and run:
   ```powershell
   npm run compile
   node .\out\manual-redshift-oauth.js
   ```
4. Follow the browser prompt and approve the app if required.
5. The script will print the query result from Redshift.

### Configuration
- Edit `src/manual-redshift-oauth.ts` to set your Redshift host, database, user, region, and clusterId.
- The script uses the same clientId, scope, and redirectUri as DBeaver.

### Requirements
- Node.js
- express, open, axios, pg, @aws-sdk/* (see package.json)
- Azure AD app registration with the correct redirect URI and permissions

---

This approach matches DBeaver's SSO flow exactly and avoids redirect URI mismatches.

## Packaging and Installation

- To package the extension, run:
  ```powershell
  npx vsce package
  ```
- This will generate a `.vsix` file (e.g., `custom-dbcode-redshift-driver-0.0.1.vsix`).
- To install the extension in VS Code:
  1. Open the Extensions view (Ctrl+Shift+X).
  2. Click the `...` menu and select `Install from VSIX...`.
  3. Select the generated `.vsix` file.
- The `.env` file is excluded from the package for security.

## Troubleshooting

### Quick Setup Issues
If you encounter issues during setup:

1. **JDBC Driver Missing**: Run `npm run setup-jdbc` and follow the download instructions
2. **Java Not Found**: Install JDK 8+ from https://adoptium.net/
3. **Compilation Errors**: Ensure JDBC driver is in `jdbc/lib/` directory
4. **OAuth Redirect Issues**: Verify Azure AD app registration redirect URI

### Detailed Troubleshooting
For comprehensive troubleshooting, setup instructions, and advanced configuration, see:
**[JDBC-SETUP.md](./JDBC-SETUP.md)** - Complete setup and troubleshooting guide

### Common dbcode Issues
If you see "dbcode extension is not installed":
- Ensure you're in the Extension Development Host (F5 window)
- Install and activate dbcode extension in the development host
- Open dbcode panel before running Redshift driver commands

## Documentation

- **[JDBC-SETUP.md](./JDBC-SETUP.md)** - Complete JDBC setup guide
- **[README.md](./README.md)** - This file (overview and quick start)
- **[jdbc/README.md](./jdbc/README.md)** - JDBC architecture details
- **[CHANGELOG.md](./CHANGELOG.md)** - Version history and changes

## Migration from pg-based Solution

If you were using the previous `pg`-based implementation:
1. The new JDBC approach provides 100% DBeaver compatibility
2. OAuth flow remains the same (Azure AD browser authentication)
3. Configuration is similar but adds `region` and `clusterId` parameters
4. Performance is improved with proper SSO plugin support

Legacy functions in `redshift-oauth-tool.ts` are still available for backward compatibility.

## Uninstall

To uninstall this extension, run:

```
code --uninstall-extension your-publisher-name.custom-dbcode-redshift-driver
```

## Project Status

- All major features, error handling, and tests are complete.
- The extension is fully packaged and ready for distribution.
- `.env` is excluded from the package for security.

## License

MIT
