---
mode: 'agent'
tools: ['read_file', 'insert_edit_into_file', 'semantic_search', 'run_tests']
description: 'Create comprehensive unit tests for the Redshift extension components'
---

# Comprehensive Test Creation Workflow

**📖 Testing Guidelines**: Follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for test-focused agent workflows.

**🔗 Reference Patterns**:
- [Development Guidelines](../instructions/redshift-extension-dev.instructions.md)
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [Testing Workflow](./testing-workflow.prompt.md)

Generate comprehensive unit tests for the Redshift extension with the following requirements:

## Test Coverage Areas:
1. **Connection Management**: OAuth flow, JDBC connectivity, connection pooling
2. **Chat Participant**: Command parsing, session management, response formatting
3. **Language Model Tool**: Tool registration, parameter validation, result handling
4. **Query Execution**: SQL parsing, result formatting, error handling
5. **Security**: Credential management, token refresh, audit logging

## Testing Framework:
- Use Jest or Mocha for unit testing
- Mock VS Code APIs using appropriate testing utilities
- Create test fixtures for database responses
- Include integration tests for end-to-end workflows

## Test Structure:
```typescript
describe('RedshiftConnectionManager', () => {
    beforeEach(() => {
        // Setup test environment
    });

    it('should establish OAuth connection successfully', async () => {
        // Test implementation
    });

    it('should handle connection failures gracefully', async () => {
        // Test error scenarios
    });
});
```

## Requirements:
- Achieve >90% code coverage
- Test both success and failure scenarios
- Include performance tests for query execution
- Add mocks for external dependencies (AWS, JDBC drivers)
- Create test data that doesn't expose real credentials

Generate tests that ensure the extension is production-ready and reliable.
