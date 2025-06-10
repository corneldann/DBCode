---
applyTo: "src/**/*.ts"
description: "GitHub Copilot enhancements based on official docs.github.com best practices"
---

# GitHub Copilot Enhancement Recommendations

**Official Reference**: Based on [GitHub Copilot Documentation](https://docs.github.com/en/copilot/using-github-copilot)

## Model Selection Strategy

### Multi-Model Support Implementation
```typescript
// Implement model selection for different database tasks
const modelConfig = {
  schemaExploration: 'gpt-4-turbo',     // Complex analysis
  queryOptimization: 'claude-3-sonnet', // Performance focus  
  naturalLanguageSQL: 'gpt-4o',         // Language understanding
  auditAnalysis: 'o1-preview'           // Deep reasoning
};
```

### Context Optimization
- **Repository indexing**: Leverage GitHub's semantic search capabilities
- **Workspace context**: Optimize for `@workspace` queries with schema information
- **File targeting**: Use specific instruction files for database operations

## Copilot Spaces Integration

### Team Collaboration Features
```typescript
// Add Copilot Spaces support for database teams
interface RedshiftSpaceConfig {
  sharedSchemas: string[];
  teamQueries: QueryTemplate[];
  collaborativeInsights: AnalysisResult[];
}
```

### Shared Context Management
- **Schema snapshots** for team consistency
- **Query libraries** for common operations
- **Best practices sharing** across team members

## Enhanced Prompt Engineering

### Database-Specific Prompts
```typescript
// Specialized prompts for different database operations
const databasePrompts = {
  schemaAnalysis: "Analyze Redshift table structure and relationships...",
  performanceTuning: "Optimize this query for Redshift columnar storage...",
  securityReview: "Review this query for potential security vulnerabilities..."
};
```

### Context-Aware Suggestions
- **Table metadata** in prompt context
- **Query history** for pattern recognition
- **Performance metrics** for optimization suggestions

## Coding Agent Integration

### Multi-Step Database Operations
```typescript
// Leverage coding agent for complex database workflows
interface DatabaseWorkflow {
  steps: DatabaseOperation[];
  dependencies: string[];
  rollbackStrategy: RollbackPlan;
}
```

### File Management Automation
- **Schema file generation** across multiple files
- **Test case creation** for database operations
- **Documentation updates** for schema changes

## Best Practices Implementation

### Code Quality Enhancement
- **Consistent error handling** patterns
- **TypeScript optimization** for better AI suggestions
- **Documentation completeness** for context

### Performance Optimization
- **Caching strategies** for AI responses
- **Request batching** for multiple queries
- **Response streaming** for large results

## Implementation Priority

### Phase 1: Enhanced Model Selection
1. Implement model configuration system
2. Add task-specific model routing
3. Optimize prompts for each model type

### Phase 2: Copilot Spaces Integration
1. Add team collaboration features
2. Implement shared context management
3. Create collaborative query libraries

### Phase 3: Advanced Agent Features
1. Multi-step workflow automation
2. Complex schema operations
3. Advanced error recovery patterns

## Measurement & Analytics

### Success Metrics
- **Query optimization** improvement rates
- **Error reduction** in generated SQL
- **User satisfaction** with AI suggestions
- **Team collaboration** effectiveness

### Continuous Improvement
- **Feedback loops** for AI suggestions
- **Model performance** monitoring
- **User behavior** analysis
- **Feature adoption** tracking
