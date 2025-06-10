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

## VS Code Task Automation for Testing

### VS Code Task Execution Pattern for Testing
**ALWAYS use this standardized pattern for all test-related VS Code task execution**:

```typescript
// 1. Execute test-related VS Code task
run_vs_code_task("shell: npm: test", "workspace-folder")

// 2. Monitor completion and verify success
get_terminal_last_command()

// 3. Look for success indicators: "17/17 passing", "All tests passed", or completion messages
// Note: Some commands do not end with success or completion messages, 
// but you must always wait for the terminal to reflect that the command finished
// and that will always be when the terminal is available again to input a new command 
// i.e. displays PS C:\Users\ct300299\DBCode>

if (output.includes("tests failed") || output.includes("error in test") || output.includes("assertion failed")) {
    throw new Error(`Test execution failed: ${output}`)
}
```

### Test-Specific Task Integration
Apply this pattern to:
- Unit test execution (`npm run test`)
- Integration test runs (`npm run test:integration`)
- JDBC connection tests (`npm run test:jdbc`)
- OAuth authentication tests (`npm run test:oauth`)
- Extension activation tests
- Performance benchmarking tests
- Coverage report generation

### Testing Best Practices with Task Automation
- Always verify test completion before proceeding with git operations
- Use task automation for consistent test execution across environments
- Monitor test output for specific success indicators (17/17 passing)
- Apply proper error handling for failed test scenarios

**Testing Goal**: Maintain 17/17 tests passing with efficient task execution monitoring.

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
