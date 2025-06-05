---
mode: 'agent'
tools: ['codebase', 'terminalLastCommand']
description: 'Troubleshooting and debugging workflow for the Redshift extension'
---

# Troubleshooting & Debugging Guide

Comprehensive troubleshooting and debugging workflow for the **production-ready VS Code Redshift extension** (v1.2.0+). This prompt guides systematic problem resolution while maintaining enterprise security and audit compliance.

## Debugging Approach

Follow the [development guidelines](../instructions/redshift-extension-dev.instructions.md) and utilize the production audit logging system for all debugging activities.

## Problem Classification

### 1. Connection Issues
**Symptoms**: Cannot connect to Redshift, OAuth failures, timeout errors
**Debug Components**:
- [`src/redshift-jdbc-oauth-tool.ts`](../src/redshift-jdbc-oauth-tool.ts) - OAuth/JDBC bridge (373 lines)
- [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) - Connection management (439 lines)
- [`src/security/audit-logger.ts`](../src/security/audit-logger.ts) - Check audit logs for connection events

**Debugging Steps**:
```typescript
// Check connection profile configuration
1. Verify profile parameters (host, database, tenantId, clientId)
2. Check OAuth token validity and refresh status
3. Validate JDBC driver availability and compatibility
4. Review network connectivity and firewall settings
5. Examine audit logs for authentication events
```

### 2. Query Execution Issues
**Symptoms**: Query failures, timeouts, performance problems
**Debug Components**:
- [`src/query/query-executor.ts`](../src/query/query-executor.ts) - Query execution engine (398 lines)
- [`src/query/query-history.ts`](../src/query/query-history.ts) - Query history and caching
- [`src/ai/sql-assistant.ts`](../src/ai/sql-assistant.ts) - AI-powered query assistance

**Debugging Steps**:
```typescript
// Analyze query execution pipeline
1. Check query syntax and Redshift compatibility
2. Verify connection state and pool availability
3. Review query execution logs and performance metrics
4. Check for schema/table existence and permissions
5. Analyze query plan and optimization suggestions
```

### 3. Chat Participant Issues
**Symptoms**: Commands not recognized, parsing failures, incorrect responses
**Debug Components**:
- [`src/chat/redshift-chat-participant-refactored.ts`](../src/chat/redshift-chat-participant-refactored.ts) - Main orchestrator (187 lines)
- [`src/chat/command-parser.ts`](../src/chat/command-parser.ts) - Command parsing (113 lines)
- [`src/chat/command-handlers.ts`](../src/chat/command-handlers.ts) - Command implementations (416 lines)

**Debugging Steps**:
```typescript
// Debug conversational workflow
1. Verify command parsing logic and NLP processing
2. Check session state and parameter persistence
3. Review command handler execution and error handling
4. Validate follow-up suggestion generation
5. Test with both structured and natural language inputs
```

### 4. Language Model Tool Issues
**Symptoms**: Tool not available, parameter validation failures, execution errors
**Debug Components**:
- [`src/redshift-language-model-tool.ts`](../src/redshift-language-model-tool.ts) - Tool integration (387 lines)
- Tool registration in [`src/extension.ts`](../src/extension.ts)

**Debugging Steps**:
```typescript
// Debug language model tool integration
1. Verify tool registration in VS Code
2. Check JSON schema validation for parameters
3. Review action routing and handler execution
4. Validate context building and schema data
5. Check result formatting for AI consumption
```

### 5. Schema and Metadata Issues
**Symptoms**: Schema not loading, metadata cache issues, tree view problems
**Debug Components**:
- [`src/schema/schema-explorer.ts`](../src/schema/schema-explorer.ts) - Schema intelligence (891 lines)
- [`src/ui/schema-tree-provider.ts`](../src/ui/schema-tree-provider.ts) - Tree view integration (377 lines)

**Debugging Steps**:
```typescript
// Debug schema intelligence system
1. Check database connection and permissions
2. Verify metadata query execution and caching
3. Review tree provider data and refresh logic
4. Check schema filtering and search functionality
5. Validate dependency mapping and relationships
```

## Debugging Tools & Techniques

### 1. Audit Log Analysis
```typescript
// Use the production audit logging system
const auditLogger = container.get<AuditLogger>('AuditLogger');

// Enable debug-level audit logging
auditLogger.logEvent({
    eventType: 'debugging',
    action: 'debug_session_start',
    details: { 
        component: 'ComponentName',
        issue: 'Description of issue',
        timestamp: new Date()
    }
});
```

### 2. VS Code Developer Tools
```typescript
// Enable VS Code extension host debugging
1. Open Command Palette (Ctrl+Shift+P)
2. Run "Developer: Reload Window with Extensions Disabled"
3. Run "Developer: Show Running Extensions"
4. Check extension activation and error logs
5. Use "Developer: Open Webview Developer Tools" for UI debugging
```

### 3. Performance Profiling
```typescript
// Monitor performance metrics
const performanceStart = performance.now();
try {
    // Operation being debugged
    const result = await problematicOperation();
    
    const executionTime = performance.now() - performanceStart;
    auditLogger.logEvent({
        eventType: 'performance',
        action: 'operation_timing',
        details: { executionTime, operation: 'operation_name' }
    });
} catch (error) {
    // Error analysis and logging
}
```

### 4. Connection Debugging
```typescript
// Debug OAuth and JDBC connectivity
class ConnectionDebugger {
    async debugConnection(profile: ConnectionProfile): Promise<DebugResult> {
        // Test OAuth token retrieval
        const tokenResult = await this.testOAuthToken(profile);
        
        // Test JDBC connection
        const jdbcResult = await this.testJDBCConnection(profile);
        
        // Test query execution
        const queryResult = await this.testBasicQuery(profile);
        
        return {
            oauth: tokenResult,
            jdbc: jdbcResult,
            query: queryResult,
            recommendations: this.generateRecommendations([tokenResult, jdbcResult, queryResult])
        };
    }
}
```

## Common Issues & Solutions

### Connection Problems

#### OAuth Token Issues
```typescript
// Problem: Token refresh failures
// Solution: Check token expiration and refresh mechanism
const tokenInfo = await secretStorage.get(`oauth_token_${profileId}`);
if (this.isTokenExpired(tokenInfo)) {
    try {
        const newToken = await this.refreshOAuthToken(profile);
        await this.storeToken(profileId, newToken);
    } catch (error) {
        // Handle refresh failure and re-authentication
    }
}
```

#### JDBC Driver Issues
```typescript
// Problem: JDBC driver not found or incompatible
// Solution: Verify driver installation and compatibility
const jdbcStatus = await this.verifyJDBCDriver();
if (!jdbcStatus.available) {
    throw new Error(`JDBC driver not available: ${jdbcStatus.reason}`);
}
```

### Performance Problems

#### Query Timeout Issues
```typescript
// Problem: Queries timing out
// Solution: Implement proper timeout handling and cancellation
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000);

try {
    const result = await this.executeQueryWithCancellation(query, controller.signal);
    clearTimeout(timeoutId);
    return result;
} catch (error) {
    if (error.name === 'AbortError') {
        throw new Error('Query execution timed out after 30 seconds');
    }
    throw error;
}
```

#### Memory Leaks
```typescript
// Problem: Memory usage increasing over time
// Solution: Proper resource cleanup and disposal
class ResourceManager {
    private disposables: vscode.Disposable[] = [];
    
    register(disposable: vscode.Disposable): void {
        this.disposables.push(disposable);
    }
    
    dispose(): void {
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
```

### Chat Integration Problems

#### Command Parsing Issues
```typescript
// Problem: Commands not being parsed correctly
// Solution: Enhanced command parsing with debugging
class CommandParser {
    parseCommand(input: string): ParsedCommand {
        auditLogger.logEvent({
            eventType: 'debugging',
            action: 'command_parsing',
            details: { input: input.substring(0, 100) }
        });
        
        try {
            const parsed = this.parseCommandInternal(input);
            return parsed;
        } catch (error) {
            // Log parsing failure and provide suggestions
            return this.handleParsingError(input, error);
        }
    }
}
```

## Debugging Workflow

### 1. Issue Identification
```typescript
// Systematic issue identification
1. Gather user-reported symptoms and error messages
2. Check recent audit logs for relevant events
3. Identify affected components and workflows
4. Determine impact scope (single user vs. widespread)
5. Classify issue severity and priority
```

### 2. Reproduction
```typescript
// Reliable issue reproduction
1. Create minimal reproduction case
2. Test with different connection profiles
3. Verify across different VS Code versions
4. Test with various query types and sizes
5. Document reproduction steps clearly
```

### 3. Root Cause Analysis
```typescript
// Systematic root cause analysis
1. Review audit logs for error patterns
2. Analyze code paths and component interactions
3. Check for recent changes or dependencies
4. Verify configuration and environment settings
5. Test with isolated components
```

### 4. Solution Implementation
```typescript
// Implement robust solutions
1. Develop fix following established patterns
2. Include comprehensive error handling
3. Add audit logging for debugging future issues
4. Update documentation and comments
5. Include regression tests
```

### 5. Verification
```typescript
// Thorough solution verification
1. Test fix with original reproduction case
2. Verify no regression in other functionality
3. Test across different environments
4. Review audit logs for successful operations
5. Monitor for 24-48 hours post-deployment
```

## Monitoring & Prevention

### Proactive Monitoring
```typescript
// Implement monitoring for early issue detection
class HealthMonitor {
    async performHealthCheck(): Promise<HealthStatus> {
        const checks = await Promise.all([
            this.checkConnectionHealth(),
            this.checkQueryPerformance(),
            this.checkMemoryUsage(),
            this.checkErrorRates(),
            this.checkAuditLogIntegrity()
        ]);
        
        return this.aggregateHealthStatus(checks);
    }
}
```

### Error Prevention
```typescript
// Implement preventive measures
1. Input validation and sanitization
2. Circuit breaker patterns for external services
3. Comprehensive error handling with recovery
4. Resource limits and timeout enforcement
5. Regular health checks and monitoring
```

## Emergency Response

### Critical Issue Response
```typescript
// Emergency response protocol
1. Immediate Impact Assessment
   - Identify affected users and functionality
   - Determine if issue affects core functionality
   - Check for data integrity implications

2. Containment
   - Disable affected features if necessary
   - Implement temporary workarounds
   - Communicate with affected users

3. Resolution
   - Implement emergency fix following minimal viable change principle
   - Deploy with accelerated testing process
   - Monitor closely for additional issues

4. Post-Incident Review
   - Analyze root cause and contributing factors
   - Update monitoring and prevention measures
   - Document lessons learned and process improvements
```

Remember: All debugging activities should maintain enterprise security standards, comprehensive audit logging, and minimal impact on production users. Every issue resolution should strengthen the overall system reliability and user experience.
