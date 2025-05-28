# Amazon Redshift Copilot Agent Tool

**Production-ready GitHub Copilot agent tool for Amazon Redshift connectivity with OAuth SSO authentication and 100% DBeaver compatibility.**

> 🤖 **GitHub Copilot Integration**: This tool registers directly with GitHub Copilot, enabling natural language database queries and operations through AI assistance.

[![Version](https://img.shields.io/badge/version-1.0.2-blue.svg)](https://github.com/corneldann/vscode-redshift-driver)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.54%2B-orange.svg)](https://code.visualstudio.com/)
[![Copilot](https://img.shields.io/badge/GitHub-Copilot-purple.svg)](https://github.com/features/copilot)

## 🎯 What This Tool Does

This GitHub Copilot agent tool provides seamless Amazon Redshift database connectivity through natural language interactions with AI. Instead of writing complex SQL or managing database connections manually, you can simply ask Copilot to:

- **Query your Redshift database** with natural language
- **Explore database schemas** and table structures  
- **Test connections** and troubleshoot issues
- **Set up authentication** with OAuth/SSO (Azure AD)

## ✨ Key Features

### 🤖 **GitHub Copilot Integration**
- **Natural Language Queries**: Ask Copilot to query your database in plain English
- **Smart Schema Discovery**: "Show me all tables in the sales schema"
- **Connection Management**: "Test my Redshift connection"
- **Automated Setup**: "Setup JDBC drivers for Redshift"

### 🔐 **Enterprise-Grade Authentication**
- **100% DBeaver SSO Compatibility**: Works with existing DBeaver configurations
- **Azure AD OAuth Integration**: Secure enterprise authentication
- **No Password Storage**: Token-based authentication with automatic refresh

### 🏗️ **Production-Ready Architecture**
- **Official JDBC Driver**: Uses Amazon Redshift JDBC driver v2.1.0.25
- **Cross-Platform**: Windows, macOS, Linux support
- **Error Handling**: Comprehensive error reporting and troubleshooting
- **Performance Optimized**: Efficient connection management

## 🚀 Quick Start

### 1. Install the Extension

```bash
# Install from VSIX
code --install-extension vscode-redshift-copilot-tool-1.0.2.vsix
```

### 2. Activate the Tool

The tool automatically registers with GitHub Copilot when the extension loads. You'll see:
```
✅ Redshift Copilot tool registered successfully
🚀 Redshift Copilot tool is now available!
```

### 3. Use with GitHub Copilot

Open GitHub Copilot chat and try these commands:

#### **Setup & Testing**
```
@workspace Setup Redshift JDBC environment

@workspace Test connection to my Redshift cluster:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: production  
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
- Client: 1a94da56-e32a-4220-859c-7609072f3bc2
- Region: us-east-1
```

#### **Database Queries**
```
@workspace Query my Redshift database for:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com
- Database: analytics
- SQL: SELECT TOP 10 * FROM sales_data WHERE date >= '2024-01-01'
- Use Azure AD tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
```

#### **Schema Exploration**
```
@workspace Show me all tables in the public schema of my Redshift database:
- Host: my-cluster.abc123.us-east-1.redshift.amazonaws.com  
- Database: warehouse
- Tenant: a428b46f-c29b-4a6c-85f1-8e05c10b6671
```

## 🔧 Tool Actions

The Copilot tool supports four main actions:

### `query` - Execute SQL Queries
Execute SQL queries against your Redshift database with OAuth authentication.

**Required Parameters:**
- `action`: "query"
- `sql`: Your SQL query
- `host`: Redshift cluster endpoint
- `database`: Database name
- `tenantId`: Azure AD tenant ID
- `clientId`: Azure AD application ID
- `region`: AWS region

**Optional Parameters:**
- `port`: Port number (default: 5439)
- `scope`: OAuth scope (default: auto-generated)
- `clusterId`: Redshift cluster ID

### `describe` - Schema Discovery
Explore database schemas, tables, and column information.

**Parameters:**
- `action`: "describe"
- `host`, `database`, `tenantId`, `clientId`, `region` (required)
- `schema`: Schema name (optional, defaults to 'public')
- `table`: Specific table name (optional, shows all if omitted)

### `test` - Connection Testing
Test your Redshift connection and OAuth authentication.

**Parameters:**
- `action`: "test"
- `host`, `database`, `tenantId`, `clientId`, `region` (required)

### `setup` - JDBC Environment Setup
Setup and verify the JDBC environment for Redshift connectivity.

**Parameters:**
- `action`: "setup"

## 🏗️ Architecture

```
GitHub Copilot Chat
         ↓
VS Code Extension (Copilot Tool Registration)
         ↓
RedshiftCopilotTool (Tool Implementation)
         ↓
RedshiftJDBCOAuthTool (OAuth + JDBC)
         ↓
Java JDBC Bridge (RedshiftSSO.java)
         ↓
Amazon Redshift JDBC Driver
         ↓
Amazon Redshift Cluster
```

## 🔐 Authentication Setup

### Azure AD Configuration

1. **Register Application** in Azure AD
2. **Set Redirect URI**: `http://localhost:7890/redshift/`
3. **Configure API Permissions**: 
   - `openid`
   - `api://{client-id}/jdbc_login`

### DBeaver Compatibility

This tool uses the **exact same authentication flow** as DBeaver, ensuring 100% compatibility:

- Same OAuth endpoints and parameters
- Same token exchange mechanism  
- Same redirect URI pattern
- Same scope configuration

## 📊 Example Interactions

### Natural Language Database Query

**User**: "*Show me the top 10 customers by revenue from our sales database*"

**Copilot Response**: 
```sql
-- I'll query your Redshift database for the top customers by revenue
SELECT 
    customer_name,
    SUM(revenue) as total_revenue
FROM sales_data 
GROUP BY customer_name 
ORDER BY total_revenue DESC 
LIMIT 10
```

### Schema Exploration

**User**: "*What tables are available in my analytics database?*"

**Copilot Response**:
```
📋 **Redshift Schema Information**

**Database:** analytics
**Schema:** public

Found 15 tables:
- customers (5 columns)
- orders (8 columns) 
- products (6 columns)
- sales_data (12 columns)
- ...
```

## 🛠️ Development & Troubleshooting

### Manual Commands

If you need to test the tool manually:

```typescript
// Test JDBC setup
vscode.commands.executeCommand('custom-dbcode-redshift-driver.testRedshift')

// View tool registration status
console.log('Redshift tool registered:', vscode.lm.getTools().includes('redshift-connector'))
```

### Common Issues

**Tool Not Available in Copilot**
```bash
# Check extension is loaded
code --list-extensions | grep redshift

# Reload window
Ctrl+Shift+P > "Developer: Reload Window"
```

**JDBC Setup Issues**
```bash
# Verify Java installation
java -version

# Check JDBC driver
ls jdbc/lib/redshift-jdbc42-2.1.0.25.jar
```

**OAuth Authentication Issues**
- Verify Azure AD app registration
- Check redirect URI: `http://localhost:7890/redshift/`
- Confirm client ID and tenant ID are correct

## 📋 Requirements

### System Requirements
- **VS Code**: 1.54.0 or higher
- **GitHub Copilot**: Active subscription required
- **Java**: JDK 8 or higher
- **Node.js**: 14.0 or higher

### Network Requirements
- **Internet Access**: For OAuth authentication
- **Port 7890**: Available for OAuth callback
- **Redshift Access**: Network connectivity to your cluster

## 🔄 Version History

### v1.0.2 (Current)
- 🤖 **NEW**: GitHub Copilot agent tool integration
- 🔧 Simplified activation (automatic tool registration)
- 📚 Enhanced documentation for Copilot usage
- 🎯 Focused on AI-driven database interactions

### v1.0.1
- 🐛 Fixed Java row counting issue
- 📝 Complete documentation review
- ✅ Production-ready status verification

### v1.0.0
- 🎉 Initial release with DBeaver SSO compatibility
- 🔐 OAuth authentication with Azure AD
- 🏗️ Production-tested JDBC integration

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

```bash
# Clone repository
git clone https://github.com/corneldann/vscode-redshift-driver.git

# Install dependencies
npm install

# Setup JDBC environment
npm run setup-jdbc

# Compile TypeScript
npm run compile

# Package extension
npm run package
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Amazon Web Services** for the Redshift JDBC driver
- **Microsoft** for the VS Code extension platform and GitHub Copilot
- **DBeaver** team for OAuth flow inspiration
- **Azure AD** team for enterprise authentication

---

**🚀 Ready to revolutionize your database workflows with AI? Install the Redshift Copilot Agent Tool today!**

*For support, issues, or feature requests, visit our [GitHub repository](https://github.com/corneldann/vscode-redshift-driver).*
