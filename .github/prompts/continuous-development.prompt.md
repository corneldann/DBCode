---
mode: 'agent'
tools: ['codebase', 'githubRepo']
description: 'Continuous development workflow for the production-ready VS Code Redshift extension'
applyTo: "**/*.{ts,js,json,md}"
---

# Continuous Development Workflow

You are working on a **production-ready VS Code extension** (v2.0.0+) for Amazon Redshift with dual GitHub Copilot integration. This prompt guides continuous development, enhancement, and maintenance of the enterprise-grade extension using modern VS Code Copilot customization best practices.

## Current Project Context

### Extension Status: ✅ PRODUCTION COMPLETE v2.0.0
- **Dual Copilot Integration**: Chat Participant (`@redshift`) + Language Model Tool (`redshift-team-database-tool`)
- **Enterprise Features**: OAuth/JDBC connectivity, audit logging, schema intelligence, command registry
- **Codebase**: 8,000+ lines across 40+ TypeScript files with 30 registered commands
- **Test Coverage**: 17/17 tests passing (100% success rate)
- **Distribution**: Multiple VSIX releases available with comprehensive VS Code integration

## VS Code Copilot Customization Best Practices

### Custom Instructions Implementation
Follow the latest VS Code Copilot customization guidelines:

#### 1. Instruction Files Structure
- **Workspace Instructions**: Use `.github/copilot-instructions.md` for workspace-specific coding practices
- **Component Instructions**: Use multiple `.instructions.md` files for specialized guidance
- **User Instructions**: Store in VS Code profile for cross-workspace consistency

#### 2. Prompt Files Architecture
- **Workspace Prompts**: Store in `.github/prompts/` for team collaboration
- **User Prompts**: Store in user profile for personal productivity templates
- **Domain Expertise**: Create reusable patterns for database operations, security practices

#### 3. Settings Configuration
Configure custom instructions in `settings.json`:
```json
{
  "github.copilot.chat.codeGeneration.instructions": [
    { "file": "redshift-coding.instructions.md" },
    { "file": "typescript-patterns.instructions.md" },
    { "file": "vscode-extension-dev.instructions.md" }
  ],
  "chat.promptFiles": true,
  "chat.instructionsFilesLocations": {
    ".github/instructions": true,
    ".prompts": true
  }
}
```

## Development Standards

Apply the [development guidelines](../instructions/redshift-extension-dev.instructions.md) for all code changes.

### Key Requirements
- **TypeScript Standards**: Strict typing with explicit return types and comprehensive JSDoc
- **VS Code API Compliance**: Use SecretStorage, Configuration API, proper activation events
- **Security First**: Never log credentials, implement audit trails, use secure OAuth flows
- **Performance Optimization**: Schema caching, connection pooling, query cancellation
- **Enterprise Ready**: Error handling, session persistence, graceful degradation
- **Copilot Integration**: Custom instructions, prompt files, and workspace context optimization

### Workspace Context Optimization
- **Remote Index**: Build GitHub code search index for large codebase navigation
- **Local Index**: Maintain semantic index for fast workspace queries
- **Custom Instructions**: Apply domain-specific coding practices automatically
- **Prompt Templates**: Reusable patterns for common development tasks

## Enhancement Areas

### Ready for Development
When working on enhancements, focus on these areas:

#### 1. Command Registry Enhancement
- **Location**: [`src/commands/`](../src/commands/)
- **Status**: ✅ COMPLETE - 30 commands registered across 6 categories
- **Opportunities**: Context menu actions, keyboard shortcuts, additional utilities

#### 2. Custom Instructions Framework
- **Location**: [`.github/instructions/`](../.github/instructions/)
- **Status**: Ready for implementation
- **Opportunities**: TypeScript patterns, database best practices, security guidelines

#### 3. Prompt Files Library
- **Location**: [`.github/prompts/`](../.github/prompts/)
- **Status**: Ready for implementation
- **Opportunities**: SQL generation templates, debugging workflows, testing patterns

#### 4. Workspace Context Enhancement
- **Focus Areas**: Remote indexing, semantic search, context optimization
- **Tools**: GitHub code search integration, local index building
- **Benefits**: Faster @workspace queries, better code understanding

#### 3. Test Coverage Improvement
- **Location**: [`src/test/`](../src/test/)
- **Status**: ✅ 17/17 tests passing (100% success rate)
- **Opportunities**: Performance tests, E2E workflows, mock improvements

#### 4. Performance Optimization
- **Focus Areas**: Query execution, schema caching, connection management
- **Metrics**: Bundle size optimization (currently ~8.2 MB), memory usage
- **Monitoring**: Performance analytics, query optimization suggestions

#### 5. AI-Enhanced Development
- **Instruction Files**: Domain-specific coding guidelines and patterns
- **Prompt Templates**: Reusable workflows for common development tasks
- **Context Optimization**: Improved @workspace queries and code understanding
- **Agent Mode Integration**: Leverage VS Code's agentic coding capabilities

## Development Workflow

### 1. Architecture Integration
When adding new components:
```typescript
// Follow the established pattern in src/extension.ts
1. Add component initialization in initializeComponents()
2. Register UI providers in registerUIProviders() if needed
3. Include audit logging using AuditLogger instance
4. Update chat participant handlers for new conversational commands
5. Register commands in CommandRegistry for VS Code integration
```

### 2. Copilot Customization Workflow
```markdown
// Create custom instructions for new features
1. Define coding patterns in .instructions.md files
2. Create prompt templates in .prompt.md files for common tasks
3. Configure workspace-specific instructions in .github/copilot-instructions.md
4. Update workspace settings for Copilot integration
5. Test instruction files with @workspace queries
6. Validate prompt templates with actual development tasks
```

### 3. Validation and Testing
```markdown
// Validate Copilot customization setup
1. Run tests in .github/copilot-test.md
2. Verify instruction files are referenced by Copilot
3. Test @workspace queries for accurate context
4. Validate prompt templates generate correct code
5. Check security patterns are properly followed
```

### 4. Configuration Management
```json
// Workspace settings for Copilot (.vscode/settings.json)
{
  "github.copilot.advanced": {
    "enableCustomInstructions": true,
    "instructionsPath": ".github/copilot-instructions.md",
    "enablePromptFiles": true,
    "promptsPath": ".github/prompts/"
  },
  "github.copilot.workspace": {
    "includeInstructions": true,
    "instructionsDirectory": ".github/instructions/",
    "promptTemplates": ".github/prompts/",
    "contextFiles": ["README.md", "package.json", "src/**/*.ts"]
  }
}
4. Test with @workspace queries for context accuracy
5. Share templates with team via version control
```

### 3. Code Quality Checklist
- [ ] Comprehensive JSDoc comments for all public methods
- [ ] Proper TypeScript interfaces for data structures
- [ ] Error handling using established ErrorAnalyzer patterns
- [ ] Session management following existing patterns
- [ ] Performance monitoring where applicable
- [ ] Unit and integration tests included
- [ ] Custom instructions defined for new patterns
- [ ] Prompt templates created for repetitive tasks

### 3. Component Integration
Reference these production components when extending functionality:

#### Core Infrastructure
- **Main Entry**: [`src/extension.ts`](../src/extension.ts) (493 lines) - Command registry integration
- **Chat Participant**: [`src/chat/redshift-chat-participant-refactored.ts`](../src/chat/redshift-chat-participant-refactored.ts) (187 lines)
- **Language Model Tool**: [`src/redshift-language-model-tool.ts`](../src/redshift-language-model-tool.ts) (387 lines)
- **Command Registry**: [`src/commands/command-registry.ts`](../src/commands/command-registry.ts) - 30 registered commands

#### Database Operations
- **Query Executor**: [`src/query/query-executor.ts`](../src/query/query-executor.ts) (398 lines)
- **Schema Explorer**: [`src/schema/schema-explorer.ts`](../src/schema/schema-explorer.ts) (891 lines)
- **Profile Manager**: [`src/connection/profile-manager.ts`](../src/connection/profile-manager.ts) (439 lines)

#### Enterprise Features
- **Audit Logger**: [`src/security/audit-logger.ts`](../src/security/audit-logger.ts) (713 lines)
- **Tree Provider**: [`src/ui/schema-tree-provider.ts`](../src/ui/schema-tree-provider.ts) (377 lines)

## Feature Development Patterns

### Adding New Database Operations
```typescript
// Pattern for new query operations
1. Extend QueryExecutor with new method
2. Add corresponding chat command in CommandHandlers
3. Include audit logging for compliance
4. Add performance monitoring
5. Update Language Model Tool schema if applicable
6. Create custom instructions for the operation pattern
7. Add prompt template for common use cases
```

### Adding New UI Components
```typescript
// Pattern for new VS Code UI elements
1. Create provider class extending VS Code base classes
2. Register in extension.ts registerUIProviders()
3. Add corresponding commands and context menu items
4. Include proper error handling and loading states
5. Add comprehensive tests
6. Document in workspace instructions for team consistency
```

### Adding New Chat Commands
```typescript
// Pattern for new conversational features
1. Add command parsing in CommandParser
2. Implement handler in CommandHandlers
3. Add help documentation in help system
4. Include error analysis and follow-up suggestions
5. Test with both structured and natural language inputs
6. Create prompt templates for common conversation flows
```

### AI-Enhanced Development Patterns
```markdown
// Leverage Copilot customization for development
1. Create instruction files for new coding patterns
2. Build prompt templates for repetitive tasks
3. Use @workspace queries to understand existing patterns
4. Enable agent mode for complex multi-file changes
5. Optimize workspace context with semantic indexing
```

## Testing Strategy

### Comprehensive Testing Approach
- **Unit Tests**: Mock external dependencies, test individual components
- **Integration Tests**: Test VS Code API interactions, database operations
- **End-to-End Tests**: Full workflow testing with chat participant and language model tool
- **Performance Tests**: Query execution timing, memory usage, bundle size impact

### Test Implementation
```typescript
// Follow existing test patterns in src/test/
1. Use proper mocking for external dependencies
2. Test both success and failure scenarios
3. Include edge cases and error conditions
4. Validate audit logging and performance metrics
5. Test across different VS Code versions
```

## Maintenance Tasks

### Regular Maintenance
- **Dependency Updates**: Keep packages current with security patches
- **VS Code API Updates**: Stay current with latest VS Code engine versions
- **Performance Monitoring**: Regular bundle size and performance analysis
- **Security Audits**: Regular review of credential handling and OAuth flows
- **Documentation Updates**: Keep inline docs and README files current
- **Copilot Context**: Maintain workspace index and custom instructions
- **Prompt Library**: Update and expand reusable prompt templates

### Quality Assurance
- **Code Reviews**: Follow established patterns and standards
- **Security Reviews**: Regular audit of credential handling and data flow
- **Performance Reviews**: Monitor query execution times and resource usage
- **User Experience Reviews**: Gather feedback and improve conversational flows
- **AI Assistance Quality**: Validate custom instructions and prompt effectiveness
- **Workspace Context**: Ensure @workspace queries return accurate results

## Success Metrics

### Development Quality
- **Code Coverage**: Maintain high test coverage across all components
- **Performance**: Sub-100ms query execution for cached operations
- **Bundle Size**: Keep optimized bundle under 10MB
- **Error Rates**: Minimize user-facing errors through robust error handling

### User Experience
- **Chat Responsiveness**: Quick response times for conversational interactions
- **Error Recovery**: Clear error messages with actionable resolution steps
- **Session Persistence**: Reliable state management across VS Code restarts
- **Feature Discoverability**: Intuitive help system and follow-up suggestions

## Next Steps Guidance

### Immediate Opportunities
1. **Create Custom Instructions**: Define TypeScript patterns and database best practices in `.instructions.md` files
2. **Build Prompt Library**: Create reusable templates in `.github/prompts/` for common development tasks
3. **Optimize Workspace Context**: Build remote/local index for better @workspace queries
4. **Enhance Command System**: Add context menu actions and keyboard shortcuts
5. **Agent Mode Integration**: Leverage VS Code's agentic coding for complex workflows

### Long-term Enhancements
1. **Advanced AI Features**: Natural language query generation with domain-specific patterns
2. **Team Collaboration**: Shared prompt libraries and instruction templates
3. **Performance Analytics**: AI-powered query optimization and performance insights
4. **Extended Database Support**: Additional AWS database services with consistent patterns
5. **Enterprise AI Governance**: Custom instruction policies and compliance templates

Remember: This extension transforms Redshift database operations into intuitive conversations while maintaining enterprise-grade security, performance, and compliance standards. Every enhancement should reinforce this core value proposition.
