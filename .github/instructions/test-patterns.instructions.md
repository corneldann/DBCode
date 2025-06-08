---
applyTo: "src/test/**/*.ts"
description: "Test development patterns and best practices for VS Code Redshift extension testing"
---

# Test Development Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for test-specific instruction patterns.

## Test Framework Standards

### Jest Configuration
- Use Jest framework with VS Code testing utilities
- Maintain 100% test coverage for critical paths
- Follow established test patterns with 17/17 tests passing

### Test Structure
```typescript
describe('ComponentName', () => {
    beforeEach(() => {
        // Setup test environment
    });

    afterEach(() => {
        // Cleanup resources
    });

    it('should handle success scenarios', async () => {
        // Test implementation
    });

    it('should handle error scenarios', async () => {
        // Error handling tests
    });
});
```

### Mock Patterns
- Mock VS Code API calls using `@vscode/test-electron`
- Mock database connections for isolated testing
- Use dependency injection for testable code

### Security Testing
- Test credential handling without exposing actual credentials
- Validate audit logging functionality
- Test OAuth token rotation and expiration

### Performance Testing
- Query execution time validation (< 100ms for cached operations)
- Connection pooling efficiency tests
- Bundle size optimization validation

### Integration Testing
- Test VS Code extension activation
- Validate command registration (30 commands across 6 categories)
- Test dual Copilot integration (Chat Participant + Language Model Tool)

## Best Practices

### Test Isolation
- Each test should be independent
- Clean up resources after each test
- Use fresh mock instances

### Error Scenarios
- Test both success and failure paths
- Validate error messages and recovery suggestions
- Test graceful degradation for network failures

### Async Testing
```typescript
it('should handle async operations', async () => {
    const result = await asyncOperation();
    expect(result).toBeDefined();
});
```

### VS Code API Testing
- Test command execution and registration
- Validate TreeDataProvider implementations
- Test SecretStorage operations (mock sensitive data)

---

**Testing Goal**: Maintain production-quality standards with comprehensive test coverage across all extension components.
