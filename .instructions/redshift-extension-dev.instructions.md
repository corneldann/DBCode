---
applyTo: "**/*.{ts,js,json}"
description: "Production VS Code extension for Amazon Redshift with dual Copilot integration (Chat Participant + Language Model Tool)"
---

# VS Code Redshift Extension Development Guidelines

You are working on a **production-ready VS Code extension** (v1.2.0+) that provides comprehensive dual GitHub Copilot integration for Amazon Redshift databases. This is a mature, enterprise-grade extension with advanced OAuth/JDBC connectivity and AI-powered database operations.

## Project Architecture Overview

### Core Integration Types
- **Chat Participant** (`@redshift`) - Interactive command execution with natural language processing
- **Language Model Tool** - AI-powered SQL assistance available in Copilot's "Select Tools" feature

### Production Status: ✅ COMPLETE (v1.2.0+)
This extension is production-ready with 8,000+ lines of enterprise-grade TypeScript code across 40+ source files.

## Core Components (Implementation Complete)

### Extension Infrastructure
- **Main Entry Point**: [`src/extension.ts`](../src/extension.ts) (493 lines) - Complete activation with 8 core components
- **Chat Participant**: [`src/chat/redshift-chat-participant-refactored.ts`](../src/chat/redshift-chat-participant-refactored.ts) (187 lines) - Modular architecture with command parsing
- **Language Model Tool**: [`src/redshift-language-model-tool.ts`](../src/redshift-language-model-tool.ts) (387 lines) - Full VS Code API integration
- **JDBC OAuth Bridge**: [`src/redshift-jdbc-oauth-tool.ts`](../src/redshift-jdbc-oauth-tool.ts) (373 lines) - DBeaver-compatible OAuth flow
- **JDBC Helper**: [`src/redshift-jdbc-helper.ts`](../src/redshift-jdbc-helper.ts) - Native Java JDBC bridge

### Database Operations
- **Query Executor**: [`src/query/query-executor.ts`](../src/query/query-executor.ts) (398 lines) - Performance monitoring, cancellation, caching
- **Query History**: [`src/query/query-history.ts`](../src/query/query-history.ts) (200+ lines) - Full history management with favorites
- **Result Formatter**: [`src/query/result-formatter.ts`](../src/query/result-formatter.ts) (200+ lines) - Multi-format export support

### Schema Intelligence
- **Schema Explorer**: [`src/schema/schema-explorer.ts`](../src/schema/schema-explorer.ts) (891 lines) - Comprehensive metadata management with caching
- **AI SQL Assistant**: [`src/ai/sql-assistant.ts`](../src/ai/sql-assistant.ts) (387 lines) - AI-powered query generation and optimization

### Enterprise Features
- **Profile Manager**: [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) (439 lines) - Enterprise connection management
- **Audit Logger**: [`src/security/audit-logger.ts`](../src/security/audit-logger.ts) (713 lines) - Compliance-grade logging system
- **Tree Providers**: [`src/ui/schema-tree-provider.ts`](../src/ui/schema-tree-provider.ts) (377 lines) - VS Code sidebar integration
- **Status Manager**: [`src/ui/status-bar-manager.ts`](../src/ui/status-bar-manager.ts) - Real-time connection status

## File Structure Overview

```typescript
src/
├── extension.ts                     // Main activation (493 lines)
├── redshift-jdbc-oauth-tool.ts      // OAuth/JDBC bridge (373 lines)
├── redshift-language-model-tool.ts  // Copilot tool integration (387 lines)
├── redshift-jdbc-helper.ts          // Java JDBC helper
├── chat/                            // Chat participant system
│   ├── redshift-chat-participant-refactored.ts  // Main orchestrator (187 lines)
│   ├── session-manager.ts           // Session persistence (114 lines)
│   ├── command-parser.ts            // NLP command parsing (113 lines)
│   ├── command-handlers.ts          // Command implementations (416 lines)
│   └── interfaces.ts                // Type definitions
├── query/                           // Query management system
│   ├── query-executor.ts            // Advanced execution engine (398 lines)
│   ├── query-history.ts             // History management (200+ lines)
│   └── result-formatter.ts          // Multi-format export (200+ lines)
├── schema/                          // Schema intelligence
│   └── schema-explorer.ts           // Comprehensive metadata (891 lines)
├── connection/                      // Profile management
│   └── profile-manager.ts           // Enterprise profiles (439 lines)
├── ui/                             // VS Code integration
│   ├── schema-tree-provider.ts      // Sidebar tree view (377 lines)
│   └── status-bar-manager.ts       // Status indicators
├── ai/                             // AI assistance
│   └── sql-assistant.ts            // Query generation (387 lines)
├── security/                       // Compliance & audit
│   └── audit-logger.ts             // Enterprise logging (713 lines)
├── auth/                           // Authentication types
│   └── types.ts                    // OAuth interfaces
├── interfaces/                     // Type definitions
├── utils/                          // Utility modules (placeholder files)
├── test/                           // Test suites
└── jdbc/                           // Java integration
```

## Development Standards

### TypeScript Guidelines
- Use strict TypeScript with explicit return types for all functions
- Implement comprehensive error handling with actionable error messages
- Use interfaces for data structures and enforce type safety
- Follow async/await patterns instead of Promise.then() chains
- Apply proper JSDoc comments for all public methods and interfaces

### VS Code Extension Patterns
- Always use VS Code's SecretStorage API for credential persistence
- Implement proper activation events and extension lifecycle management
- Use VS Code's Configuration API for all settings management
- Follow VS Code's UI guidelines for custom views, panels, and tree providers
- Register all commands, views, and providers in the extension manifest

### Security Implementation
- Never log sensitive credentials, tokens, or query data in plaintext
- Implement robust token refresh mechanisms for OAuth flows
- Add comprehensive audit trails for all database operations
- Use secure OAuth flows compatible with enterprise identity providers
- Encrypt sensitive data before storage using VS Code's built-in mechanisms

### Performance Optimization
- Cache schema metadata to minimize database round trips
- Implement connection pooling for efficient resource utilization
- Use pagination for large result sets and schema browsing
- Add query timeout handling and user-initiated cancellation support
- Monitor and log performance metrics for optimization insights

### User Experience Principles
- Provide clear progress indicators for all long-running operations
- Offer meaningful follow-up suggestions in chat interactions
- Support both expert and beginner user workflows with adaptive interfaces
- Maintain session state and connection persistence across VS Code restarts
- Implement graceful degradation when services are unavailable

## Core Interface Definitions

Reference these production-ready interfaces when implementing new features:

### Connection Management
```typescript
// From src/connection/profile-manager.ts
interface ConnectionProfile {
    id: string;
    name: string;
    host: string;
    database: string;
    tenantId: string;
    clientId: string;
    region: string;
    description?: string;
    tags?: string[];
    createdAt: Date;
    lastUsed?: Date;
    isFavorite: boolean;
    isDefault: boolean;
}
```

### Query Operations
```typescript
// From src/query/query-executor.ts
interface QueryResult {
    data: any[][];
    columns: ColumnInfo[];
    executionTime: number;
    rowCount: number;
    queryId?: string;
    performance?: QueryPerformance;
    metadata?: QueryMetadata;
}
```

### Schema Intelligence
```typescript
// From src/schema/schema-explorer.ts
interface TableInfo {
    name: string;
    schema: string;
    type: 'table' | 'view' | 'materialized_view' | 'external_table';
    owner: string;
    columns: ColumnInfo[];
    indexes: IndexInfo[];
    constraints: ConstraintInfo[];
    statistics: TableStatistics;
    description?: string;
    tags?: string[];
    dependencies: TableDependency[];
    sampleData?: any[][];
    createdAt?: Date;
    lastModified?: Date;
}
```

### Audit and Compliance
```typescript
// From src/security/audit-logger.ts
interface AuditEvent {
    id: string;
    timestamp: Date;
    eventType: 'connection' | 'query' | 'authentication' | 'authorization' | 'configuration' | 'error';
    action: string;
    userId: string;
    sessionId?: string;
    connectionProfile?: string;
    resource?: string;
    details: any;
    severity: 'low' | 'medium' | 'high' | 'critical';
    outcome: 'success' | 'failure' | 'warning';
    clientInfo: {
        workspaceName?: string;
        workspacePath?: string;
        extensionVersion: string;
        vscodeVersion: string;
    };
}
```

## Extension Capabilities

### Chat Participant Integration (`@redshift`)
- **Natural Language Processing**: Intelligent command parsing with advanced NLP capabilities
- **Session Management**: Persistent connection state across VS Code sessions with automatic recovery
- **Parameter Extraction**: Support for both structured (key=value) and natural language input parsing
- **Error Analysis**: Comprehensive error reporting with intelligent troubleshooting suggestions
- **Interactive Help**: Context-aware help system with examples and guided workflows

### Language Model Tool Integration
- **AI Integration**: Seamlessly available in GitHub Copilot's "Select Tools" dropdown menu
- **Schema Context**: AI-powered assistance with full awareness of database structure and relationships
- **Query Generation**: Advanced natural language to SQL conversion with Redshift optimization
- **Performance Optimization**: Redshift-specific query optimization and performance suggestions

### Database Connectivity
- **OAuth Authentication**: Complete Azure AD SSO integration with full DBeaver compatibility
- **JDBC Connectivity**: Native Java JDBC driver integration with enterprise-grade connection pooling
- **Query Execution**: Advanced execution engine with real-time cancellation and performance monitoring
- **Schema Exploration**: Comprehensive metadata browsing with intelligent caching and relationship mapping
- **Result Export**: Multi-format export capabilities (CSV, JSON, Excel, Markdown, SQL)

### Enterprise Features
- **Audit Logging**: Comprehensive compliance-grade audit trails with configurable retention policies
- **Profile Management**: Enterprise connection profile management with role-based access controls
- **Performance Monitoring**: Advanced query performance analytics with optimization recommendations
- **Security Controls**: Token management, credential encryption, and enterprise access controls

## Component Architecture

### Core Component Initialization
Reference the production initialization flow from [`src/extension.ts`](../src/extension.ts):

```typescript
// Production initialization order:
1. AuditLogger - Security and compliance logging foundation
2. StatusBarManager & OutputPanelManager - User interface feedback systems
3. QueryHistoryManager & ResultFormatter - Query operation infrastructure
4. QueryExecutor with RedshiftJDBCOAuthTool - Database connectivity layer
5. SchemaExplorer - Metadata management and caching system
6. SQLAssistant - AI-powered database assistance
7. Tree Providers - VS Code UI integration components
```

### Chat Participant Workflow
Reference the modular architecture from [`src/chat/`](../src/chat/) directory:

```typescript
// Production chat flow:
1. CommandParser - Extract actions and parameters from natural language input
2. SessionManager - Manage persistent connection state and parameter storage
3. CommandHandlers - Execute specific database operations (test, query, describe, etc.)
4. ErrorAnalyzer - Provide intelligent error diagnosis and resolution suggestions
5. FollowupProvider - Generate contextual follow-up suggestions for user guidance
```

### Language Model Tool Workflow
Reference the AI integration from [`src/redshift-language-model-tool.ts`](../src/redshift-language-model-tool.ts):

```typescript
// Production tool flow:
1. Input Validation - Validate tool parameters against comprehensive JSON schema
2. Action Routing - Route requests to appropriate handlers (setup, test, query, describe)
3. Context Building - Build rich execution context with schema and session data
4. Result Formatting - Format results optimally for AI consumption and user presentation
```

## Implementation Status

### Production Complete (v1.2.0+)
- **Core Infrastructure**: Complete extension activation with 8 component initialization system
- **Dual Copilot Integration**: Both chat participant and language model tool fully operational
- **OAuth Authentication**: Complete Azure AD SSO flow with DBeaver compatibility and token refresh
- **JDBC Connectivity**: Native Java JDBC driver integration with OAuth token injection
- **Query System**: Advanced query executor with performance monitoring, caching, and cancellation
- **Schema Intelligence**: Comprehensive metadata explorer with 891-line production implementation
- **UI Integration**: Complete VS Code tree providers, status bar, and sidebar panel integration
- **Enterprise Security**: Full audit logging system with 713-line compliance implementation
- **AI Assistance**: SQL generation and optimization with full schema context awareness
- **Connection Management**: Enterprise-grade profile management with 439-line implementation

### Ready for Enhancement
- **Utility Modules**: [`src/utils/`](../src/utils/) contains placeholder files ready for additional utilities
- **Command Registry**: [`src/commands/`](../src/commands/) directory structure exists for command extensions
- **Test Coverage**: Basic test infrastructure in place, ready for comprehensive test implementation

### Production Metrics
- **Bundle Size**: Optimized webpack bundle at ~8.2 MB with 99% compression efficiency
- **Test Status**: 17 comprehensive tests passing with 100% success rate
- **VS Code Compatibility**: Full API compliance with VS Code Engine ^1.85.0+
- **Distribution**: Multiple VSIX releases available in [`/releases/`](../releases/) directory
- **Documentation**: Comprehensive implementation guides and API documentation
- **Error Handling**: Robust error analysis with user-friendly messaging and recovery suggestions

## Development Guidelines

### Adding New Components
When implementing new functionality, follow the established patterns:

1. **Architecture Integration**: Follow the component pattern established in [`src/extension.ts`](../src/extension.ts)
2. **Initialization**: Add proper initialization in the `initializeComponents()` function
3. **UI Registration**: Register UI providers in `registerUIProviders()` when adding visual components
4. **Audit Integration**: Include comprehensive audit logging using the established `AuditLogger` instance
5. **Chat Integration**: Update chat participant command handlers when exposing new conversational commands

### Code Quality Requirements
- **Documentation**: Include comprehensive JSDoc comments for all public methods and interfaces
- **Type Safety**: Implement proper TypeScript interfaces for all data structures and API boundaries
- **Error Handling**: Use established error handling patterns from the `ErrorAnalyzer` component
- **Session Management**: Follow existing session management patterns for state persistence
- **Performance**: Include performance monitoring and metrics collection where applicable

### Testing Standards
- **Unit Tests**: Add comprehensive unit tests for all new functionality with proper mocking
- **Integration Tests**: Include integration tests for database operations and VS Code API interactions
- **Dependency Mocking**: Mock external dependencies appropriately using established patterns
- **Coverage**: Ensure test coverage for both success scenarios and comprehensive failure cases

This extension transforms Redshift database operations into intuitive conversations while maintaining enterprise-grade security, performance, and compliance standards.
