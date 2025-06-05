---
applyTo: "**/*.ts"
description: "TypeScript development patterns and best practices for VS Code Redshift extension"
---

# TypeScript Development Patterns for Redshift Extension

**📖 Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for TypeScript-specific instruction patterns.

## Development Environment Requirements

### Windows PowerShell Command Patterns
**CRITICAL**: Always use PowerShell syntax for command chaining and execution.

#### Command Chaining Syntax
- ✅ **USE**: `;` for sequential command execution
- ❌ **NEVER USE**: `&&` (bash syntax) - causes PowerShell errors
- ✅ **USE**: PowerShell conditional operators

#### Examples for Development Workflows
```powershell
# ✅ Correct TypeScript build chain
npm run compile; npm run lint; npm test

# ✅ Correct testing workflow  
npm run build; npm run test:unit; npm run test:integration

# ✅ Correct development setup
npm install; npm run watch

# ❌ WRONG - Will fail in PowerShell
npm run compile && npm run lint && npm test
```

## Interface Design
- Use interfaces for all data structures and configuration objects
- Prefer readonly properties for immutable data
- Define strict typing for database schema objects
- Use union types for connection states and status enums

## Class Structure
- Implement proper disposal patterns for all resource-managing classes
- Use dependency injection for better testability
- Follow singleton pattern for extension-wide services (AuditLogger, CommandRegistry)
- Implement async/await patterns for all database operations

## Error Handling
- Use custom error classes that extend Error
- Implement ErrorAnalyzer pattern for consistent error processing
- Always provide actionable error messages
- Include error codes for programmatic handling

## Performance Patterns
- Implement lazy loading for expensive operations
- Use caching with TTL for database schema information
- Prefer connection pooling over individual connections
- Implement query cancellation for long-running operations

## Documentation Standards
- Use comprehensive JSDoc comments for all public methods
- Include parameter descriptions with types and constraints
- Document return values and possible exceptions
- Provide usage examples for complex interfaces

## Example TypeScript Patterns

### Interface Design
```typescript
/**
 * Configuration for database connection with OAuth2 authentication
 */
interface ConnectionConfig {
  readonly host: string;
  readonly port: number;
  readonly database: string;
  readonly credentials: OAuth2Credentials;
  readonly options?: ConnectionOptions;
}

/**
 * OAuth2 credentials for Redshift authentication
 */
interface OAuth2Credentials {
  readonly clientId: string;
  readonly scope: string[];
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: Date;
}
```

### Class Implementation
```typescript
/**
 * Manages database connections with connection pooling and OAuth2 authentication
 */
export class ConnectionManager implements vscode.Disposable {
  private readonly connections = new Map<string, Connection>();
  private readonly secretStorage: vscode.SecretStorage;
  private readonly auditLogger: AuditLogger;

  constructor(
    secretStorage: vscode.SecretStorage,
    auditLogger: AuditLogger
  ) {
    this.secretStorage = secretStorage;
    this.auditLogger = auditLogger;
  }

  /**
   * Establishes a new database connection with OAuth2 authentication
   * @param config Connection configuration
   * @returns Promise resolving to connection instance
   * @throws ConnectionError if authentication fails
   */
  public async connect(config: ConnectionConfig): Promise<Connection> {
    try {
      this.auditLogger.logConnectionAttempt(config.host, config.database);
      
      const credentials = await this.getCredentials(config.credentials);
      const connection = await this.createConnection(config, credentials);
      
      this.connections.set(this.getConnectionId(config), connection);
      this.auditLogger.logConnectionSuccess(config.host, config.database);
      
      return connection;
    } catch (error) {
      this.auditLogger.logConnectionFailure(config.host, error);
      throw new ConnectionError('Failed to establish connection', error);
    }
  }

  public dispose(): void {
    for (const connection of this.connections.values()) {
      connection.close();
    }
    this.connections.clear();
  }
}
```

### Error Handling Pattern
```typescript
/**
 * Custom error class for database connection failures
 */
export class ConnectionError extends Error {
  public readonly code: string;
  public readonly originalError?: Error;

  constructor(message: string, originalError?: Error, code = 'CONNECTION_FAILED') {
    super(message);
    this.name = 'ConnectionError';
    this.code = code;
    this.originalError = originalError;
  }
}

/**
 * Analyzes errors and provides actionable recovery suggestions
 */
export class ErrorAnalyzer {
  public analyzeConnectionError(error: Error): ErrorAnalysis {
    if (error.message.includes('OAuth')) {
      return {
        type: 'Authentication Error',
        message: 'OAuth token expired or invalid',
        suggestions: [
          'Refresh your OAuth token',
          'Check your client credentials',
          'Verify network connectivity'
        ],
        helpCommand: 'redshift.refreshToken'
      };
    }
    
    // ...additional error analysis
  }
}
```