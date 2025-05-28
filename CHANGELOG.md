# Changelog

All notable changes to the VS Code Redshift Driver project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2025-01-28

### 🔧 Bug Fixes
- **Fixed Row Count Issue** - Updated Java JDBC helper to count rows during iteration instead of using unreliable `getRowCount()` method
- **Improved Error Handling** - Enhanced TypeScript error handling for unknown error types in component validation
- **Java Class Updates** - Recompiled Java classes with improved row counting logic

### 📚 Documentation Updates
- **Comprehensive Review** - Updated all documentation for accuracy and consistency
- **Version Alignment** - Standardized JDBC driver version references throughout documentation
- **Status Updates** - Added production testing status and functional verification notes

## [1.0.0] - 2025-05-28

### 🎉 Initial Production Release

This is the first stable release of the VS Code Redshift Driver with complete DBeaver SSO compatibility.

#### ✨ Added
- **100% DBeaver SSO Compatibility** - Exact OAuth flow matching DBeaver's implementation
- **Official JDBC Driver Integration** - Amazon Redshift JDBC driver (v2.1.0.25) with all dependencies
- **Automated OAuth Flow** - Browser-based Azure AD authentication with token exchange
- **Production-Ready Architecture** - Hybrid Node.js + Java implementation for maximum compatibility
- **Real Redshift Connectivity** - Successfully tested with production Redshift clusters
- **Comprehensive Documentation** - Complete setup, configuration, and troubleshooting guides
- **Secure Credential Handling** - VS Code SecretStorage integration with no credential persistence
- **Full Test Coverage** - Unit tests, integration tests, and end-to-end validation
- **Cross-Platform Support** - Windows, macOS, and Linux compatibility

#### 🏗️ Core Components
- **VS Code Extension** (`src/extension.ts`) - Main extension with dbcode driver registration
- **OAuth + JDBC Tool** (`src/redshift-jdbc-oauth-tool.ts`) - Complete OAuth and JDBC integration
- **JDBC Helper** (`src/redshift-jdbc-helper.ts`) - Node.js ↔ Java bridge for JDBC operations
- **Java JDBC Class** (`jdbc/java/RedshiftSSO.java`) - Native JDBC driver wrapper
- **Complete JDBC Infrastructure** - All required JAR files and dependencies

#### 🔐 Security Features
- **No Credential Storage** - Tokens are never persisted to disk
- **Secure OAuth Flow** - Industry-standard OAuth 2.0 authorization code flow
- **Token Validation** - JWT token parsing and UPN extraction
- **HTTPS Enforcement** - All communications over encrypted channels

## [0.0.1] - 2025-05-26
### Added
- Production-ready Redshift driver for dbcode with OAuth and secure credential handling
- Automated OAuth flow with browser login, local code listener, token exchange, and refresh support
- Real Redshift metadata discovery (schemas, tables, columns) using the `pg` client
- User-friendly configuration via VS Code settings
- Comprehensive test coverage for driver registration, config, and error handling
- Packaged as a `.vsix` file for easy installation
- `.env` file is excluded from the package for security
- All documentation updated for production-ready status