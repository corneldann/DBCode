---
applyTo: "**/*.{prompt.md,instructions.md}"
description: "Advanced prompt engineering patterns and techniques for optimal GitHub Copilot interactions"
---

# Prompt Engineering Patterns for Redshift Extension

**Reference**: Based on [GitHub Copilot Best Practices](https://docs.github.com/en/copilot/using-github-copilot) - Prompt Engineering Guidelines

## Core Prompt Engineering Principles

### Context-First Pattern
Always provide database context before requesting specific operations:

```markdown
**Context**: Working with Redshift cluster "prod-analytics" containing:
- 150 tables with customer, transaction, and analytics data
- Primary performance concerns: large table joins and aggregation queries
- Security requirement: PII data encryption and audit logging

**Request**: Generate an optimized query for monthly customer transaction analysis
```

### Structured Request Pattern
Use consistent formatting for complex requests:

```markdown
**Objective**: [What you want to accomplish]
**Context**: [Database schema, business rules, constraints]
**Requirements**: [Technical specifications, performance needs]
**Output Format**: [Expected code structure, documentation level]
```

### Progressive Complexity Pattern
Start simple and build complexity incrementally:

```markdown
1. **Basic Query**: Start with simple SELECT statement
2. **Add Joins**: Incorporate necessary table relationships
3. **Optimize Performance**: Add indexes, partition filters
4. **Security Layer**: Include audit logging and access controls
```

## Database-Specific Patterns

### Schema-Aware SQL Generation
```typescript
// Enhanced schema context in prompts
interface SchemaPromptContext {
  tables: TableMetadata[];
  relationships: RelationshipInfo[];
  performanceConstraints: PerformanceRules[];
  securityRequirements: SecurityPolicy[];
}

const sqlGenerationPrompt = `
**Schema Context**:
- Tables: ${tables.map(t => `${t.name} (${t.columns.length} cols)`).join(', ')}
- Key Relationships: ${relationships.map(r => `${r.from} → ${r.to}`).join(', ')}
- Performance Notes: ${performanceConstraints.join(', ')}

**Generate**: Optimized query for ${businessRequirement}
**Requirements**: Include proper indexing hints and audit fields
`;
```

### Performance-Optimized Prompts
```markdown
**Performance Context**:
- Data Volume: 10M+ rows in transactions table
- Query Frequency: Real-time dashboard (< 2 second response)
- Resource Constraints: Limited compute during peak hours (9 AM - 5 PM)

**Request**: Create query with appropriate:
- Partition pruning strategies
- Index utilization hints  
- Result set size limitations
- Caching considerations
```

### Security-Enhanced Prompts
```markdown
**Security Context**:
- Data Classification: PII (customers), Financial (transactions), Public (products)
- Compliance: GDPR, SOX, internal audit requirements
- Access Control: Role-based with field-level encryption

**Request**: Implement query with:
- Proper data masking for PII fields
- Audit trail generation
- Access control validation
- Compliance-ready logging
```

## Advanced Prompt Techniques

### Multi-Step Workflow Prompts
```markdown
**Workflow**: Implement new customer analytics feature

**Step 1 - Schema Analysis**:
@workspace Analyze customer and transaction tables for analytics requirements

**Step 2 - Query Development**:
Generate optimized queries following [database-patterns.instructions.md](../instructions/database-patterns.instructions.md)

**Step 3 - Integration**:
Implement VS Code command following [vscode-commands.instructions.md](../instructions/vscode-commands.instructions.md)

**Step 4 - Testing**:
Create comprehensive tests using [test-patterns.instructions.md](../instructions/test-patterns.instructions.md)
```

### Context-Chaining Pattern
```markdown
**Previous Context**: Successfully implemented basic customer query
**Current Request**: Enhance with transaction history join
**Carry Forward**: 
- Table aliases from previous query
- Performance optimizations already applied
- Security patterns established

**Next Enhancement**: Add aggregation with proper grouping
```

### Error-Driven Refinement
```markdown
**Previous Attempt**: Query timeout on large dataset
**Error Analysis**: Full table scan on transactions (10M rows)
**Refinement Request**: 
- Add partition filters for date range
- Implement proper indexing strategy
- Consider materialized view approach
- Include query execution plan analysis
```

## VS Code Integration Patterns

### Command Development Prompts
```markdown
**Command Context**: Implementing new "Analyze Table Performance" command
**Architecture**: Follow 30-command structure across 6 categories
**Integration Points**:
- CommandRegistry registration
- TreeDataProvider updates
- StatusBar integration
- Audit logging compliance

**Generate**: Complete command implementation with error handling
```

### UI Component Prompts
```markdown
**UI Context**: Creating schema explorer tree view
**VS Code Patterns**: TreeDataProvider with refresh capability
**User Experience**: 
- Expandable table/column hierarchy
- Context menu actions
- Icon customization
- Progress indication

**Output**: TypeScript class with proper VS Code API integration
```

### Testing Prompts
```markdown
**Test Context**: Command testing with mock database connections
**Framework**: Jest with VS Code testing utilities
**Coverage Requirements**:
- Success scenarios with various input types
- Error handling for connection failures
- Edge cases for empty/large datasets
- Integration with existing test suite (17/17 passing)

**Generate**: Comprehensive test suite following established patterns
```

## Quality Enhancement Patterns

### Validation-Driven Prompts
```markdown
**Validation Context**: Ensure generated code meets quality standards
**Quality Criteria**:
- TypeScript strict mode compliance
- Comprehensive JSDoc documentation
- Error handling with user-friendly messages
- Performance benchmarks within requirements

**Request**: Review and enhance code for production readiness
```

### Documentation-Integrated Prompts
```markdown
**Documentation Context**: Generate self-documenting code
**Standards**: 
- JSDoc for all public methods
- Inline comments for complex logic
- README updates for new features
- API documentation for commands

**Output**: Well-documented implementation with examples
```

### Performance-Aware Prompts
```markdown
**Performance Context**: Optimize for VS Code extension requirements
**Benchmarks**:
- Command execution < 100ms
- Memory usage < 50MB
- Bundle size impact < 1MB
- Network requests optimized

**Generate**: Performance-optimized implementation with monitoring
```

## Prompt Template Library

### SQL Generation Template
```markdown
**Database**: Redshift cluster with ${tableCount} tables
**Business Requirement**: ${requirement}
**Performance Needs**: ${performanceConstraints}
**Security Level**: ${securityRequirements}

Generate optimized SQL with:
- Proper joins and filtering
- Index utilization hints
- Security compliance
- Audit field inclusion
```

### Command Implementation Template
```markdown
**Command Type**: ${commandCategory} (Connection/Query/Schema/Security/Utility/Copilot)
**Functionality**: ${commandDescription}
**Integration**: CommandRegistry + ${additionalIntegrations}
**Error Handling**: Comprehensive with user guidance

Implement following:
- [TypeScript Patterns](../instructions/typescript-patterns.instructions.md)
- [VS Code Commands](../instructions/vscode-commands.instructions.md)
- [Security Patterns](../instructions/security-patterns.instructions.md)
```

### Debugging Template
```markdown
**Issue**: ${problemDescription}
**Environment**: ${environmentDetails}
**Error Context**: ${errorLogs}
**Attempted Solutions**: ${previousAttempts}

Analyze using:
- [Debugging Workflow](../prompts/debugging-workflow.prompt.md)
- [Extension Debugging](../prompts/extension-debugging.prompt.md)

Provide systematic troubleshooting approach
```

## Best Practices Summary

### Do's
✅ Always provide relevant context before making requests
✅ Use structured formats for complex operations
✅ Reference existing instruction files for patterns
✅ Include performance and security requirements
✅ Build complexity incrementally
✅ Validate outputs against quality standards

### Don'ts
❌ Make requests without sufficient context
❌ Ignore existing patterns and architectures
❌ Skip security and compliance considerations
❌ Request changes without error handling
❌ Generate code without proper documentation
❌ Overlook testing requirements

### Optimization Tips
💡 Use @workspace queries for project-specific context
💡 Reference instruction files for consistent patterns
💡 Include business context for better AI understanding
💡 Provide examples of expected output format
💡 Chain related requests for complex workflows
💡 Always validate generated code before implementation

---

**Usage**: Apply these patterns in all prompt files and direct Copilot interactions
**Maintenance**: Review and update patterns based on latest GitHub Copilot features
