# 📚 VS Code Redshift Extension Documentation

## 🚀 Quick Start

### Installation
```bash
# Install from VSIX file
code --install-extension vscode-redshift-copilot-tool-1.2.0.vsix
```

### Basic Usage
1. Open VS Code Copilot Chat (`Ctrl+Alt+I`)
2. Use `@redshift` commands for database operations
3. Configure connection settings in VS Code Settings

---

## 📁 Documentation Structure

### 📖 **Core Documentation**
- [`TESTING.md`](./TESTING.md) - Complete testing guide and procedures
- [`PROJECT-STATUS.md`](./PROJECT-STATUS.md) - Current status and version history
- [`DEVELOPMENT.md`](./DEVELOPMENT.md) - Architecture and development guide

### 📂 **Additional Resources**
- [`development/`](./development/) - Technical implementation notes
- [`archive/`](./archive/) - Historical documentation and status reports
- [`tests/`](./tests/) - Test configuration files

---

## 🎯 Key Features

- **@redshift Chat Participant** - Natural language database interactions
- **OAuth Authentication** - Secure Azure AD integration
- **JDBC Connectivity** - Direct Amazon Redshift connections
- **Language Model Tool** - AI-powered query assistance

---

## 📋 Quick Reference

### Essential Commands
```bash
# Test extension
npm test

# Build package
npm run package

# Setup JDBC
npm run setup-jdbc
```

### Copilot Commands
```
@redshift help
@redshift test connection
@redshift query SELECT current_user, current_database();
```

---

## 🔗 Links

- [Testing Guide](./TESTING.md)
- [Development Guide](./DEVELOPMENT.md) 
- [Project Status](./PROJECT-STATUS.md)
- [GitHub Repository](https://github.com/corneldann/vscode-redshift-driver)

---
*Last Updated: June 4, 2025 - v1.2.0*
