---
mode: 'edit'
description: 'Code review and quality assurance for the production Redshift extension'
---

# Code Review & Quality Assurance

**📖 Prompt Guidelines**: Follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for structured code review workflows.

Perform comprehensive code review and quality assurance for the **production-ready VS Code Redshift extension** (v1.2.0+). This prompt ensures all code changes meet enterprise-grade standards for security, performance, and maintainability.

**🔗 Apply Standards From**:
- [Development Guidelines](../instructions/redshift-extension-dev.instructions.md)
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [Security Patterns](../instructions/security-patterns.instructions.md)
- [Copilot Best Practices](../instructions/copilot-best-practices.instructions.md)

## Code Review Checklist

### 1. Architecture & Design Review
- [ ] **Component Integration**: Follows established patterns from [`src/extension.ts`](../src/extension.ts)
- [ ] **Interface Design**: Uses proper TypeScript interfaces with comprehensive typing
- [ ] **Dependency Management**: Minimal and appropriate dependencies
- [ ] **Separation of Concerns**: Clear responsibility boundaries between components
- [ ] **Extension Points**: Design allows for future extensibility

### 2. Security Review
- [ ] **Credential Handling**: Never logs sensitive data (tokens, passwords, connection strings)
- [ ] **Storage Security**: Uses VS Code's SecretStorage API for sensitive data
- [ ] **OAuth Implementation**: Follows secure OAuth flows with proper token refresh
- [ ] **Input Validation**: All user inputs are properly validated and sanitized
- [ ] **Audit Logging**: Comprehensive audit trails using [`AuditLogger`](../src/security/audit-logger.ts)
- [ ] **Error Messages**: No sensitive information exposed in error messages

### 3. Performance Review
- [ ] **Query Performance**: Efficient database operations with proper caching
- [ ] **Memory Management**: No memory leaks, proper cleanup of resources
- [ ] **Async Operations**: Proper use of async/await patterns
- [ ] **Caching Strategy**: Effective use of schema and metadata caching
- [ ] **Bundle Impact**: Minimal impact on extension bundle size
- [ ] **Connection Pooling**: Efficient database connection management

### 4. TypeScript Quality Review
- [ ] **Strict Typing**: Explicit return types for all functions
- [ ] **Interface Definitions**: Comprehensive interfaces for all data structures
- [ ] **Type Safety**: No use of `any` type without justification
- [ ] **Generic Usage**: Appropriate use of generics for reusable components
- [ ] **Null Safety**: Proper handling of nullable values
- [ ] **Import/Export**: Clean module structure with explicit imports

### 5. Error Handling Review
- [ ] **Comprehensive Coverage**: All potential error scenarios handled
- [ ] **User-Friendly Messages**: Clear, actionable error messages
- [ ] **Recovery Mechanisms**: Graceful degradation and recovery options
- [ ] **Error Logging**: Proper integration with [`ErrorAnalyzer`](../src/chat/command-handlers.ts)
- [ ] **Exception Propagation**: Appropriate error propagation up the call stack
- [ ] **Timeout Handling**: Proper handling of operation timeouts

### 6. VS Code API Compliance Review
- [ ] **API Usage**: Correct use of VS Code extension APIs
- [ ] **Activation Events**: Proper activation event registration
- [ ] **Command Registration**: All commands properly registered in package.json
- [ ] **Configuration API**: Proper use of VS Code configuration system
- [ ] **UI Integration**: Follows VS Code UI guidelines and patterns
- [ ] **Lifecycle Management**: Proper extension lifecycle handling

### 7. Testing Review
- [ ] **Unit Test Coverage**: Comprehensive unit tests for new functionality
- [ ] **Integration Tests**: Tests for component interactions
- [ ] **Mock Usage**: Proper mocking of external dependencies
- [ ] **Edge Case Testing**: Tests for boundary conditions and edge cases
- [ ] **Error Scenario Testing**: Tests for error handling paths
- [ ] **Performance Testing**: Tests for performance requirements

### 8. Documentation Review
- [ ] **JSDoc Comments**: Comprehensive documentation for all public methods
- [ ] **Interface Documentation**: Clear documentation for all interfaces
- [ ] **Code Comments**: Inline comments for complex logic
- [ ] **README Updates**: Updated documentation for new features
- [ ] **Changelog Updates**: Proper changelog entries for user-facing changes

## Component-Specific Review Guidelines

### Chat Participant Code Review
When reviewing chat participant enhancements:

```typescript
// Review checklist for chat/ directory components
1. Natural Language Processing: Robust command parsing
2. Session Management: Proper state persistence
3. Error Analysis: Intelligent error diagnosis and suggestions
4. Follow-up Generation: Meaningful follow-up suggestions
5. Help System: Comprehensive and contextual help
```

### Language Model Tool Review
When reviewing language model tool changes:

```typescript
// Review checklist for language model tool
1. JSON Schema Validation: Proper parameter validation
2. Context Building: Rich execution context with schema data
3. Result Formatting: Optimal formatting for AI consumption
4. Error Handling: Graceful handling of tool execution errors
5. Performance: Efficient tool execution and response times
```

### Database Operation Review
When reviewing database-related code:

```typescript
// Review checklist for query/, schema/, connection/ components
1. Query Optimization: Efficient SQL generation and execution
2. Connection Management: Proper connection pooling and cleanup
3. Schema Caching: Effective metadata caching strategies
4. Performance Monitoring: Comprehensive performance tracking
5. Transaction Handling: Proper transaction management
```

### Security Component Review
When reviewing security-related code:

```typescript
// Review checklist for security/ components
1. Audit Event Generation: Comprehensive audit trail creation
2. Sensitive Data Handling: No plaintext storage of credentials
3. Compliance Standards: Meets enterprise compliance requirements
4. Access Controls: Proper authorization and authentication
5. Data Encryption: Appropriate encryption for sensitive data
```

## Quality Metrics

### Code Quality Standards
- **Cyclomatic Complexity**: Maximum 10 per function
- **Function Length**: Maximum 50 lines per function
- **Class Length**: Maximum 500 lines per class
- **Test Coverage**: Minimum 80% for new code
- **Documentation Coverage**: 100% for public APIs

### Performance Standards
- **Query Response Time**: < 100ms for cached operations
- **UI Responsiveness**: < 50ms for user interactions
- **Memory Usage**: No memory leaks, efficient resource usage
- **Bundle Size Impact**: < 1MB increase per major feature
- **Startup Time**: No significant impact on extension activation

### Security Standards
- **Credential Exposure**: Zero tolerance for credential logging
- **Input Validation**: 100% validation of external inputs
- **Audit Coverage**: All user actions logged to audit trail
- **Error Information**: No sensitive data in error messages
- **Token Management**: Secure token storage and refresh

## Review Process

### 1. Automated Checks
Run these automated checks before manual review:
```bash
# Code quality checks
npm run lint
npm run type-check
npm run test
npm run build
```

### 2. Manual Review Process
1. **Architecture Review**: Verify component design and integration
2. **Security Review**: Check for security vulnerabilities and best practices
3. **Performance Review**: Analyze performance implications
4. **Code Quality Review**: Review TypeScript quality and patterns
5. **Testing Review**: Verify test coverage and quality
6. **Documentation Review**: Ensure comprehensive documentation

### 3. Integration Testing
- Test with existing components
- Verify VS Code API compatibility
- Test across different VS Code versions
- Validate performance under load
- Test error scenarios and recovery

## Common Issues & Fixes

### Security Issues
```typescript
// ❌ BAD: Logging sensitive information
console.log(`Connection string: ${connectionString}`);

// ✅ GOOD: Logging without sensitive data
auditLogger.logEvent({
    eventType: 'connection',
    action: 'connection_attempt',
    details: { host: connection.host, database: connection.database }
});
```

### Performance Issues
```typescript
// ❌ BAD: Synchronous database operations
const result = database.executeQuerySync(query);

// ✅ GOOD: Asynchronous with proper error handling
try {
    const result = await queryExecutor.executeQuery(query, {
        timeout: 30000,
        enableCaching: true
    });
} catch (error) {
    // Handle error appropriately
}
```

### Error Handling Issues
```typescript
// ❌ BAD: Generic error handling
catch (error) {
    throw error;
}

// ✅ GOOD: Comprehensive error handling
catch (error) {
    auditLogger.logError({
        action: 'query_execution',
        error: error.message,
        context: { query: query.substring(0, 100) }
    });
    
    return {
        success: false,
        error: this.errorAnalyzer.analyzeError(error),
        suggestions: this.generateRecoverySuggestions(error)
    };
}
```

## Review Sign-off Criteria

### Code Ready for Merge
- [ ] All automated checks pass
- [ ] Manual review completed and approved
- [ ] Security review passed
- [ ] Performance benchmarks met
- [ ] Test coverage requirements met
- [ ] Documentation updated
- [ ] Integration testing completed
- [ ] No outstanding security or performance concerns

### Post-Merge Monitoring
- Monitor performance metrics
- Watch for error rate increases
- Verify audit log completeness
- Monitor user feedback and issues
- Track feature adoption and usage

This review process ensures that the Redshift extension maintains its enterprise-grade quality while supporting continuous development and enhancement.
