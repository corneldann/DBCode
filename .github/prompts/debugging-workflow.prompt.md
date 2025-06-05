---
mode: 'agent'
tools: ['codebase', 'terminal', 'debugging']
description: 'Comprehensive debugging workflow for VS Code Redshift extension issues'
---

# Debugging Workflow for VS Code Redshift Extension

**📖 Best Practices**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for debugging prompt structure.

**🔗 Reference Instructions**:
- [Development Guidelines](../instructions/redshift-extension-dev.instructions.md)
- [VS Code Commands](../instructions/vscode-commands.instructions.md)
- [Security Patterns](../instructions/security-patterns.instructions.md)

## Debugging Approach

### 1. Error Analysis
- Check VS Code Developer Console for extension errors
- Review audit logs for security and compliance issues
- Validate TypeScript compilation and linting results
- Test command registration and execution paths

### 2. Connection Debugging
- Verify OAuth token validity and refresh mechanisms
- Test JDBC connection pooling and resource management
- Validate database connectivity and query execution
- Check schema caching and metadata synchronization

### 3. Performance Monitoring
- Monitor query execution times and resource usage
- Profile extension activation and command response times
- Analyze memory usage and potential memory leaks
- Validate connection pool efficiency

### 4. Security Validation
- Ensure credentials are never logged or exposed
- Verify SecretStorage integration for sensitive data
- Test token rotation and expiration handling
- Validate audit trail completeness

### 5. Resolution Steps
- Apply fixes following established TypeScript patterns
- Update tests to cover resolved issues
- Document debugging findings for future reference
- Verify fixes with comprehensive testing workflow