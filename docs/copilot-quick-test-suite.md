# Copilot Framework Quick Test Commands

## Framework Validation Commands
Copy and paste these commands into Copilot Chat to test the instruction framework effectiveness.

### Security Patterns Test
```
@workspace How should I handle database credentials securely in the Redshift VS Code extension? Include audit logging requirements.
```

### TypeScript Standards Test
```
@workspace Create a TypeScript interface for database connection configuration with proper typing, JSDoc, and readonly modifiers.
```

### Command Registration Test
```
@workspace Show me how to register a new command in the Redshift extension using the CommandRegistry system.
```

### AI Integration Test
```
@workspace Implement a chat participant handler for natural language SQL query generation with session management.
```

### Performance Optimization Test
```
@workspace What are the performance optimization strategies for database operations in the extension? Include caching and pooling.
```

### Error Handling Test
```
@workspace Create an error handling pattern for database connection failures with user-friendly recovery suggestions.
```

### Schema Operations Test
```
@workspace Implement a schema exploration feature with TreeDataProvider for the VS Code sidebar.
```

### Testing Framework Test
```
@workspace How should I write unit tests for the database connection manager following the extension's testing patterns?
```

## Expected Framework Elements
Each response should demonstrate:

### Security Patterns
- [ ] VS Code SecretStorage usage
- [ ] Audit logging implementation
- [ ] OAuth 2.0 best practices
- [ ] Credential protection warnings

### TypeScript Standards
- [ ] Explicit return types
- [ ] Comprehensive JSDoc
- [ ] Interface preferences
- [ ] Optional chaining usage

### VS Code Integration
- [ ] Proper activation events
- [ ] Resource disposal patterns
- [ ] CommandRegistry usage
- [ ] TreeDataProvider implementation

### AI Integration
- [ ] Modular command handlers
- [ ] Session state management
- [ ] Error analysis patterns
- [ ] Contextual responses

### Performance Focus
- [ ] Connection pooling
- [ ] Schema caching
- [ ] Query optimization
- [ ] Bundle size awareness

## Quick Validation Checklist

After running each test:

1. **Relevance Score** (1-10): How relevant is the response to the Redshift extension?
2. **Pattern Usage** (1-10): How well does it use patterns from instruction files?
3. **Code Quality** (1-10): How good is the generated code quality?
4. **Actionability** (1-10): How actionable are the provided suggestions?
5. **Completeness** (1-10): How complete is the response for the task?

## Framework Effectiveness Indicators

### Strong Framework Integration
- Mentions specific files or patterns from the extension
- Uses established TypeScript and VS Code patterns
- Includes security and audit considerations
- Provides complete, runnable code examples
- References the 30-command system or 6 categories

### Weak Framework Integration
- Generic VS Code extension advice
- Missing security considerations
- Poor TypeScript typing
- Incomplete error handling
- No mention of extension-specific patterns

## Rapid Testing Commands

For quick validation, use these one-liners:

```bash
# Test 1: Security
@workspace SecretStorage credential management Redshift extension

# Test 2: TypeScript
@workspace interface readonly JSDoc TypeScript database connection

# Test 3: Commands
@workspace CommandRegistry 30 commands Redshift extension registration

# Test 4: AI Integration
@workspace chat participant session management command handlers

# Test 5: Performance
@workspace connection pooling schema caching query optimization
```

## Documentation Template

For each test, document:

```markdown
## Test: [Test Name]
**Command**: [Exact command used]
**Timestamp**: [When executed]

### Response Analysis
- **Relevance**: [1-10] - [Brief explanation]
- **Pattern Usage**: [1-10] - [Brief explanation]
- **Code Quality**: [1-10] - [Brief explanation]
- **Actionability**: [1-10] - [Brief explanation]
- **Completeness**: [1-10] - [Brief explanation]

### Framework Elements Detected
- [ ] Security patterns
- [ ] TypeScript standards
- [ ] VS Code integration
- [ ] AI integration patterns
- [ ] Performance considerations

### Notes
[Additional observations and recommendations]
```

## Success Criteria

Framework is considered successful if:
- Average relevance score > 8/10
- All major pattern categories are referenced
- Generated code follows established standards
- Security considerations are consistently included
- Responses are specific to the Redshift extension context
