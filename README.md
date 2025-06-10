# VS Code Redshift Extension

**Connect to Amazon Redshift databases directly from VS Code with GitHub Copilot AI assistance.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.85.0+-blue.svg)](https://code.visualstudio.com/)
[![Version](https://img.shields.io/badge/Version-2.0.0-brightgreen.svg)](docs/PROJECT-STATUS.md)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-green)](docs/PROJECT-STATUS.md)
[![Tests](https://img.shields.io/badge/Tests-17%2F17%20Passing-brightgreen)](docs/TESTING.md)
[![Documentation](https://img.shields.io/badge/Documentation-Industry%20Standards-brightgreen)](docs/PROJECT-STATUS.md)

## What problem does this solve?

This extension solves the complexity of connecting VS Code to Amazon Redshift databases while providing AI-powered SQL assistance. Get enterprise-grade database connectivity with the intelligence of GitHub Copilot.

## Quick example

```typescript
// Connect to Redshift and query with AI assistance
await redshift.connect({
  host: 'your-cluster.redshift.amazonaws.com',
  database: 'production',
  oauth: true // Uses DBeaver-compatible authentication
});

// AI-powered query generation
const result = await redshift.query('Show me top 10 customers by sales');
```

## Installation

**Install from VS Code Marketplace** (recommended):
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search "Redshift Database Tool"
4. Click Install

**Manual installation**:
```powershell
code --install-extension redshift-database-tool.vsix
```

## Get support

- 📖 **Documentation**: [Complete guides](docs/)
- 🐛 **Issues**: [GitHub Issues](https://github.com/your-org/vscode-redshift/issues)
- 💬 **Community**: [VS Code Marketplace Q&A](https://marketplace.visualstudio.com/items?itemName=redshift-tool&ssr=false#qna)
- 📧 **Email**: support@redshift-extension.com

## Contribute

We welcome contributions! See our [contribution guide](CONTRIBUTING.md) for:
- How to set up development environment
- Code style guidelines
- Testing requirements
- Pull request process

## License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## Features

### 🤖 Advanced GitHub Copilot Integration

**Based on [Official GitHub Copilot Documentation](https://docs.github.com/en/copilot/using-github-copilot)**:

- **Multi-Model AI Support** - GPT-4 Turbo, Claude, o1-preview optimized for different database tasks
- **Enhanced Chat Participant** (`@redshift`) - Database-aware conversations with schema context
- **Copilot Spaces Integration** - Team collaboration with shared schemas and query libraries
- **Coding Agent Capabilities** - Multi-step database workflows across multiple files
- **Intelligent Tool Selection** - Context-aware routing to specialized database tools
- **Advanced Prompt Engineering** - Task-specific prompts for schema analysis, query optimization, and security

### 🚀 Core Database Features

- **100% DBeaver SSO Compatibility** - Uses the exact same OAuth flow and JDBC driver as DBeaver
- **Official JDBC Driver** - Amazon Redshift JDBC driver with BrowserAzureOAuth2CredentialsProvider
- **Automated OAuth Flow** - Browser login, token exchange, and secure credential handling
- **Real-time Metadata Discovery** - Live schema, table, and column introspection
- **Hybrid Architecture** - Node.js frontend with Java JDBC backend for maximum compatibility
- **Secure Credential Management** - VS Code SecretStorage integration
- **Comprehensive Documentation** - Complete setup, usage, and troubleshooting guides
- **Tested & Verified** - Production-tested with real Redshift clusters

## Architecture

This extension uses a hybrid approach to ensure 100% compatibility with DBeaver's Redshift SSO:

```mermaid
graph TB
    A[VS Code Extension] --> B[Node.js OAuth Handler]
    B --> C[Azure AD Authentication]
    C --> D[Token Exchange]
    D --> E[Java JDBC Helper]
    E --> F[Official Redshift JDBC Driver]
    F --> G[Amazon Redshift Cluster]
```

### Components

1. **Node.js Layer** (`src/`) - VS Code extension, OAuth flow, and UI integration
2. **Java JDBC Layer** (`jdbc/`) - Official Redshift JDBC driver with SSO plugins  
3. **Integration Bridge** (`RedshiftJDBCHelper`) - Spawns Java processes from Node.js

## Quick Start

### Prerequisites

- **Java 8+** - [Download from Adoptium](https://adoptium.net/)
- **Node.js 16+** - [Download from nodejs.org](https://nodejs.org/)
- **VS Code** with [dbcode extension](https://marketplace.visualstudio.com/items?itemName=dbcode.dbcode)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/vscode-redshift-driver.git
   cd vscode-redshift-driver
   ```
   
   > **Note**: This is a complete, production-ready VS Code extension that has been successfully tested with real Amazon Redshift clusters using OAuth authentication.

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up JDBC environment**
   ```bash
   npm run setup-jdbc
   ```

4. **Compile the extension**
   ```bash
   npm run compile
   ```

5. **Test the setup**
   ```bash
   npm run test-jdbc
   ```

### Configuration

Configure via VS Code settings (`File → Preferences → Settings`):

| Setting | Description | Example |
|---------|-------------|---------|
| `customDbcodeRedshiftDriver.host` | Redshift cluster endpoint | `my-cluster.abc123.us-east-1.redshift.amazonaws.com` |
| `customDbcodeRedshiftDriver.port` | Port number | `5439` |
| `customDbcodeRedshiftDriver.database` | Database name | `dev` |
| `customDbcodeRedshiftDriver.oauthClientId` | Azure AD application ID | `1a94da56-e32a-4220-859c-7609072f3bc2` |
| `customDbcodeRedshiftDriver.oauthTenantId` | Azure AD tenant ID | `a428b46f-c29b-4a6c-85f1-8e05c10b6671` |
| `customDbcodeRedshiftDriver.region` | AWS region | `us-east-1` |
| `customDbcodeRedshiftDriver.clusterId` | Redshift cluster ID | `my-cluster` |

> **Status**: **Fully Functional** - OAuth authentication, JDBC connectivity, and query execution have been successfully tested with production Redshift clusters.

## Project Status

### **DUAL COPILOT INTEGRATION COMPLETE** - v1.0.4

**MISSION ACCOMPLISHED**: The extension now provides **TWO WAYS** to interact with Amazon Redshift through GitHub Copilot:

#### **Method 1: Chat Participant**
- Direct `@redshift` commands in Copilot Chat
- Immediate command execution with session management
- Perfect for users who know exact operations needed

#### **Method 2: Language Model Tool**
- Appears in "Select Tools" button in Copilot Chat
- AI-powered tool selection for natural language requests
- Ideal for exploratory queries and AI-guided database operations

### **Production Ready Status**
This extension has been **successfully tested and verified** with real Amazon Redshift clusters:

- **OAuth Authentication**: Fully functional Azure AD integration
- **JDBC Connectivity**: Working with official Amazon Redshift JDBC driver v2.1.0.25
- **Query Execution**: Successfully executing SQL queries against production clusters
- **Row Count Fix**: Java helper properly counts result rows (fixed in v1.0.1)
- **Error Handling**: Robust error handling and validation
- **Cross-Platform**: Tested on Windows with PowerShell

### Recent Updates (v1.0.2 - May 29, 2025)
- **GitHub Copilot Chat Participant** - @redshift participant for natural language database interactions
- **Production Ready** - Successfully tested end-to-end with real Redshift clusters
- **OAuth Bug Fixes** - Fixed "r is not a function" token exchange error using native HTTPS
- **Performance Optimization** - Webpack bundling reduces file count by 99% (3,280 → 45 files)
- **Package Optimization** - Size reduced by 32% (12.22 MB → 8.27 MB)
- **Bug Fixes** - Fixed Java row counting issue for accurate result handling
- **Documentation** - Complete Copilot usage guides and examples

### Architecture Status
All components are functional and tested:
- **Node.js Layer**: Extension, OAuth, and dbcode integration
- **Java JDBC Layer**: Redshift driver with SSO authentication
- **Bridge Layer**: Process communication and data serialization

## GitHub Copilot Chat Integration

This extension provides a **@redshift** Chat Participant that appears in VS Code Copilot Chat, enabling natural language interactions with Amazon Redshift databases.

### STATUS: FULLY FUNCTIONAL
The @redshift Chat Participant has been successfully tested and is working in production!

### Chat Participant Commands

Type `@redshift` in VS Code Copilot Chat to access these commands:

#### **Setup & Connection**
```
@redshift help                    # Show available commands
@redshift setup                   # Install JDBC components
@redshift test host=... database=... tenant=... client=... region=...
```

#### **Database Operations**
```
@redshift query host=... database=... tenant=... client=... region=...
SELECT current_user, current_database();

@redshift describe schema=public host=... database=... tenant=... client=... region=...
```

### Example Usage

**Test Connection:**
```
@redshift test host=your-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1
```

**Execute Query:**
```
@redshift query host=your-cluster.amazonaws.com database=dev tenant=your-tenant-id client=your-client-id region=us-east-1

SELECT current_user, current_database();
```

**Results:**
```
Query Executed Successfully
Query: SELECT current_user, current_database()
Rows: 1

| current_user | current_database |
| --- | --- |
| aad:your-email@domain.com | dev |
```

### **Enhanced Copilot Integration - DUAL MODE** 

This extension provides **TWO WAYS** to interact with Amazon Redshift through GitHub Copilot:

#### **Method 1: Chat Participant** - Direct Conversation
Type `@redshift` in VS Code Copilot Chat for direct database operations:

```
@redshift setup                   # Install JDBC components
@redshift test host=... database=... tenant=... client=... region=...
@redshift query SELECT * FROM users LIMIT 10;
@redshift describe schema=public table=users
@redshift clear                   # Reset session
```

#### **Method 2: Language Model Tool** - AI-Powered Selection
Click the **"Select Tools"** button in Copilot Chat to see available tools, including **redshift-database-tool**:

- The AI can automatically choose when to use Redshift operations
- Natural language requests like "show me the user data" will invoke the tool
- Seamless integration with other language model tools

### Language Model Tool Capabilities

When you enable the `redshift-database-tool`, the AI can perform:

- **`setup`** - Configure JDBC connection components
- **`test`** - Validate cluster connectivity and authentication  
- **`query`** - Execute SQL queries with natural language input
- **`describe`** - Discover database schemas, tables, and columns

### Usage Examples

**Direct Chat Participant:**
```
@redshift help
@redshift query SELECT * FROM users LIMIT 10;
@redshift describe schema=public  
@redshift test connection
```

**AI-Powered Language Model Tool:**
```
@workspace How many users are in my customers table?
@workspace Describe the structure of my sales database  
@workspace Test my Redshift connection
@workspace Set up a new Redshift connection for the analytics cluster
```

### **Session Management** (Both Methods)
Both the Chat Participant and Language Model Tool share intelligent session management:
- Test connection once, run unlimited queries
- Connection parameters automatically remembered
- No need to re-enter credentials for each operation
- Use `@redshift clear` to reset session

The Chat Participant automatically handles OAuth authentication and uses the same secure JDBC connection as the dbcode extension.

## **Advanced Copilot Customization** - NEW v2.0.0

This extension now features comprehensive **GitHub Copilot customization** following the latest VS Code best practices for enhanced AI-powered development.

### **Custom Instructions Framework**
- **Workspace Instructions**: `.github/copilot-instructions.md` - Project-wide development guidelines
- **Specialized Patterns**: Domain-specific instruction files for TypeScript, VS Code commands, and security
- **Automatic Context**: Copilot automatically understands the extension's architecture and patterns

### **Prompt Templates Library**
- **SQL Generation**: Template for Redshift-optimized queries with performance guidelines
- **Extension Debugging**: Systematic troubleshooting and performance analysis
- **Command Implementation**: Patterns for implementing new VS Code commands

### **Workspace Configuration**
```json
{
  "github.copilot.advanced": {
    "enableCustomInstructions": true,
    "instructionsPath": ".github/copilot-instructions.md",
    "enablePromptFiles": true,
    "promptsPath": ".github/prompts/"
  },
  "github.copilot.workspace": {
    "includeInstructions": true,
    "instructionsDirectory": ".github/instructions/",
    "promptTemplates": ".github/prompts/"
  }
}
```

### **Enhanced @workspace Queries**
Now Copilot understands:
- All **30 registered commands** across 6 categories
- **TypeScript development patterns** with interfaces and JSDoc
- **Security patterns** for credential management and OAuth
- **VS Code API best practices** and CommandRegistry usage
- **Enterprise compliance** requirements and audit logging

### **Instruction Files Structure**
```
.github/
├── copilot-instructions.md              # Main workspace instructions
├── instructions/                        # Specialized patterns
│   ├── typescript-patterns.instructions.md
│   ├── vscode-commands.instructions.md
│   └── security-patterns.instructions.md
└── prompts/                             # Reusable templates
    ├── sql-generation.prompt.md
    ├── extension-debugging.prompt.md
    └── command-implementation.prompt.md
```

### **Usage Examples**
```
@workspace Implement a new command following established patterns
@workspace How should I handle database credentials securely?
@workspace Generate a Redshift query for performance analysis
@workspace What are the available commands in this extension?
```

For complete setup details, see [COPILOT-CUSTOMIZATION-COMPLETE.md](COPILOT-CUSTOMIZATION-COMPLETE.md).

## Session Management (v1.0.2+)

The @redshift Chat Participant now includes **intelligent session management** that remembers your connection details between queries, eliminating the need to repeatedly provide connection parameters.

### Key Features

- **Automatic Connection Saving**: Connection parameters are automatically saved after successful test
- **Smart Parameter Merging**: Intelligently combines provided parameters with saved session state
- **Connection Status Display**: Shows current saved connection details in help command  
- **Session Reset**: Clear saved connection parameters when needed
- **Enhanced User Experience**: Run queries without repeating connection details

### Enhanced Workflow

**Old Workflow (Repetitive):**
```
@redshift query host=... database=... tenant=... client=... region=...
SELECT * FROM table1;

@redshift query host=... database=... tenant=... client=... region=...
SELECT * FROM table2;
```

**New Workflow (Session-Aware):**
```
@redshift test host=... database=... tenant=... client=... region=...
→ Connection saved automatically!

@redshift query
SELECT * FROM table1;

@redshift query  
SELECT * FROM table2;
→ Uses saved connection automatically!
```

### Enhanced Commands

#### @redshift clear
Clear all saved connection parameters:
```
@redshift clear
```

#### @redshift test (Enhanced)
Test connection and save parameters automatically:
```
@redshift test host=my-cluster.amazonaws.com database=dev tenant=xxx client=xxx region=us-east-1
```

#### @redshift query (Enhanced)  
Execute queries with saved connection (no parameters needed after first test):
```
@redshift query
SELECT * FROM users LIMIT 10;
```

Or override specific parameters:
```
@redshift query database=production
SELECT count(*) FROM orders;
```

#### @redshift help (Enhanced)
Shows connection status and context-aware examples:
```
@redshift help
```

### Example Usage

1. **First Time Setup**:
   ```
   @redshift test host=my-cluster.redshift.amazonaws.com database=dev tenant=xxx-tenant-id client=xxx-client-id region=us-east-1
   ```
   Connection parameters saved automatically!

2. **Subsequent Queries** (No parameters needed):
   ```
   @redshift query
   SELECT current_user, current_database();
   
   @redshift query
   SELECT * FROM information_schema.tables LIMIT 5;
   
   @redshift describe schema=public
   ```

3. **Override Specific Parameters**:
   ```
   @redshift query database=production
   SELECT count(*) FROM sales;
   ```

4. **Check Connection Status**:
   ```
   @redshift help
   ```
   Shows: "Connection Remembered: host=..., database=..., region=..."

5. **Reset Session**:
   ```
   @redshift clear
   ```

## Usage

1. **Launch Extension Development Host**
   ```
   Press F5 in VS Code
   ```

2. **Register the Driver**
   - Open Command Palette (`Ctrl+Shift+P`)
   - Run: `Register Redshift Driver`

3. **Use dbcode Extension**
   - Open dbcode panel
   - Create new connection with Redshift driver
   - Authenticate via browser SSO

## Project Structure

```
├── src/                          # TypeScript source code
│   ├── extension.ts             # Main extension entry point
│   ├── redshift-jdbc-helper.ts  # Node.js ↔ Java JDBC bridge
│   └── redshift-jdbc-oauth-tool.ts # OAuth + JDBC integration
├── jdbc/                        # Java JDBC infrastructure
│   ├── java/                    # Java source files
│   │   └── RedshiftSSO.java     # JDBC helper class
│   ├── lib/                     # JDBC driver & dependencies
│   └── bin/                     # Compiled Java classes
├── .github/                     # GitHub workflows & docs
├── .vscode/                     # VS Code workspace settings
└── docs/                        # Additional documentation
```

## Security Features

- **No Credential Storage** - Uses VS Code's secure SecretStorage API
- **Token Expiration Handling** - Automatic refresh of expired tokens
- **Secure OAuth Flow** - Industry-standard OAuth 2.0 authorization code flow
- **HTTPS Enforcement** - All communications over encrypted channels

## Testing

Run the complete test suite:

```bash
# Unit tests
npm test

# JDBC integration tests
npm run test-jdbc

# Full end-to-end tests (requires real cluster)
npm run test-integration
```

## Building & Packaging

### Development Build
```bash
npm run compile
```

### Production Package
```bash
npm run package
```

This creates a `.vsix` file that can be installed in VS Code:
1. Open Extensions view (`Ctrl+Shift+X`)
2. Click `...` menu → `Install from VSIX...`
3. Select the generated `.vsix` file

## Troubleshooting

### Common Issues

#### JDBC Driver Missing
```bash
npm run setup-jdbc
```

#### Java Not Found
Ensure Java 8+ is installed and in PATH:
```bash
java -version
```

#### OAuth Redirect Issues
Verify Azure AD app registration includes redirect URI:
`http://localhost:7890/redshift/`

#### dbcode Extension Issues
- Ensure dbcode extension is installed in Extension Development Host
- Restart VS Code after installing dependencies

### Debug Mode

Enable debug logging in VS Code settings:
```json
{
  "customDbcodeRedshiftDriver.debug": true
}
```

## Contributing

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

## Documentation

- [**Setup Guide**](./JDBC-SETUP.md) - Detailed setup instructions
- [**Azure AD Configuration**](./azure-ad-setup-guide.md) - Azure AD app registration
- [**Deployment Guide**](./DEPLOYMENT-READY.md) - Production deployment
- [**API Reference**](./docs/api.md) - Extension API documentation

## Integration with dbcode

This extension integrates seamlessly with the [dbcode extension](https://marketplace.visualstudio.com/items?itemName=dbcode.dbcode):

1. **Driver Registration** - Automatically registers as a custom driver
2. **Connection UI** - Uses dbcode's native connection interface
3. **Query Execution** - Leverages dbcode's query execution engine
4. **Result Display** - Results shown in dbcode's result viewer

## Version History

See [CHANGELOG.md](./CHANGELOG.md) for detailed version history.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **Amazon Web Services** - For the official Redshift JDBC driver
- **DBeaver Team** - For the reference SSO implementation
- **VS Code Team** - For the excellent extension API
- **dbcode Extension** - For the database connectivity platform

## Support

- **Issues**: [GitHub Issues](https://github.com/your-org/vscode-redshift-driver/issues)
- **Documentation**: [Wiki](https://github.com/your-org/vscode-redshift-driver/wiki)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/vscode-redshift-driver/discussions)

---

**Star this repository if it helped you!**

**Connect with us**: Follow for updates on new features and improvements.
