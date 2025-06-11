---
applyTo: "unified-redshift-workflow.prompt.md"
description: "Simplified workflow patterns for unified Copilot entry point"
---

# Unified Workflow Patterns

## Workflow Branching Logic

### Development Workflows
**When user selects DEVELOPMENT**:
1. Apply TypeScript strict patterns
2. Include audit logging requirements  
3. Use established command patterns
4. Generate comprehensive tests
5. Update documentation

**Context Variables**:
- `#file:src/commands/` - Command implementations
- `#file:src/interfaces/` - Type definitions
- `@workspace src/` - Full source context

### Testing Workflows  
**When user selects TESTING**:
1. Run existing test suite first
2. Identify test gaps or failures
3. Generate new tests for untested code
4. Validate performance benchmarks
5. Ensure 100% test coverage

**Context Variables**:
- `#file:src/test/` - Test implementations
- `@terminal npm test` - Test execution
- `#workspace package.json` - Test configuration

### Database Workflows
**When user selects DATABASE**:
1. Apply security patterns first
2. Use connection pooling patterns
3. Include query optimization
4. Add audit logging
5. Validate OAuth/JDBC integration

**Context Variables**:
- `#file:src/connection/` - Database connectivity
- `#file:src/query/` - Query operations
- `#file:src/security/` - Authentication

### Progressive Complexity Pattern

#### Level 1: Simple Operations
```
Single file changes, basic implementations, straightforward fixes
Use: GPT-4, focused context, minimal dependencies
```

#### Level 2: Component Integration  
```
Multi-file changes, component interactions, feature additions
Use: GPT-4 Turbo, expanded context, related file analysis
```

#### Level 3: Architecture Changes
```
System-wide changes, new patterns, complex refactoring
Use: Claude-3 Sonnet + GPT-4 Turbo, full workspace context
```

## Smart Context Loading

### Automatic File Detection
```typescript
// Development workflows automatically include:
- src/commands/*.ts (30 command implementations)
- src/interfaces/*.ts (Type definitions)
- src/test/*.ts (Test files)
- .vscode/tasks.json (VS Code tasks)

// Database workflows automatically include:
- src/connection/*.ts (Database connectivity)
- src/security/*.ts (OAuth/JDBC patterns)
- src/query/*.ts (SQL operations)
```

### Context Efficiency Rules
1. **Never load more than 10 files** in initial context
2. **Use progressive loading** - start with overview, drill down
3. **Apply instruction targeting** - only relevant patterns
4. **Minimize redundancy** - single source of truth principle

## Task Execution Patterns

### Standard Task Sequence
```typescript
// 1. Validate current state
get_errors(["target-files"]) 

// 2. Make changes
insert_edit_into_file() or replace_string_in_file()

// 3. Compile and validate
run_vs_code_task("shell: TypeScript: Compile", workspace)

// 4. Run tests
run_vs_code_task("shell: Test: Run All Tests", workspace)

// 5. Commit changes (if all tests pass)
run_vs_code_task("shell: Git: Add, Commit & Push", workspace)
```

### Error Recovery Patterns
```typescript
// If compilation fails:
1. get_errors() to understand issues
2. Fix TypeScript/ESLint errors
3. Re-run compilation
4. Maximum 3 attempts before requesting user input

// If tests fail:
1. Run specific failing test
2. Analyze test output  
3. Fix implementation or test
4. Re-run full test suite
```

## Model Selection Logic

### Task-Based Model Selection
```typescript
const modelSelection = {
  development: "gpt-4",           // Reliable code generation
  testing: "gpt-4",              // Comprehensive test creation
  database: "claude-3-sonnet",   // Performance optimization
  security: "o1-preview",        // Deep security analysis
  architecture: "gpt-4-turbo",   // Complex system design
  documentation: "gpt-4o",       // Natural language processing
  deployment: "gpt-4"            // Production reliability
}
```

### Complexity-Based Escalation
```typescript
// Simple tasks: Use base models
// Complex tasks: Escalate to premium models
// Critical tasks: Use o1-preview for reasoning
```

## Workflow State Management

### Session Context
```typescript
interface WorkflowSession {
  type: 'development' | 'testing' | 'database' | 'security' | 'architecture' | 'documentation' | 'deployment';
  files: string[];
  progress: TaskStep[];
  model: string;
  context: ContextScope;
}
```

### Progress Tracking
```typescript
enum TaskStep {
  ANALYZE = "analyze",
  PLAN = "plan", 
  IMPLEMENT = "implement",
  TEST = "test",
  VALIDATE = "validate",
  DOCUMENT = "document",
  COMMIT = "commit"
}
```

## Integration with Existing Framework

### Backward Compatibility
- Existing 20 instruction files remain available
- Specific prompts can still be accessed directly
- Framework gradually migrates to unified approach

### Migration Strategy
1. **Phase 1**: Use unified prompt for new workflows
2. **Phase 2**: Gradually consolidate related prompts
3. **Phase 3**: Archive redundant prompts
4. **Phase 4**: Full migration to unified system

### Legacy Prompt Access
```
// Access specific legacy prompts when needed:
// For complex feature implementation:
#file:.github/prompts/feature-implementation.prompt.md

// For debugging workflows:  
#file:.github/prompts/debugging-workflow.prompt.md
```

## Performance Optimization

### Context Loading Efficiency
- **60-80% reduction** in initial context size
- **Progressive disclosure** based on workflow selection
- **Smart caching** of frequently used patterns
- **Lazy loading** of specialized instructions

### Response Time Improvements
- **Faster initial responses** due to focused context
- **Reduced hallucination** from overwhelming prompts
- **Better model utilization** through task-specific selection
- **Streamlined workflows** following GitHub's best practices
