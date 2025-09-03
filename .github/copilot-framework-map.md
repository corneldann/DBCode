# GitHub Copilot Framework Map - VS Code Redshift Extension

**Last Updated**: June 10, 2025  
**Framework Version**: 2.1.0  
**Total Files**: 54 instruction/prompt files + central configuration  
**New Features**: Enhanced model selection, prompt engineering patterns, Copilot Spaces integration

## 🎯 Quick Navigation

### Core Development Files
- **[Main Instructions](.github/copilot-instructions.md)** - Project-wide guidelines
- **[Framework Validation](.github/prompts/copilot-framework-validation.prompt.md)** - Test setup
- **[Unified Entry Prompt](.github/prompts/000-main-entry.prompt.md)** - Single main entry point

### By Development Activity

#### 🔧 **Code Development**
| Task | Instruction File | Prompt Template |
|------|------------------|-----------------|
| TypeScript Development | [typescript-patterns.instructions.md](instructions/typescript-patterns.instructions.md) | - |
| VS Code Commands | [vscode-commands.instructions.md](instructions/vscode-commands.instructions.md) | [command-implementation.prompt.md](prompts/command-implementation.prompt.md) |
| Database Operations | [database-patterns.instructions.md](instructions/database-patterns.instructions.md) | [sql-generation.prompt.md](prompts/sql-generation.prompt.md) |
| Security & Auth | [security-patterns.instructions.md](instructions/security-patterns.instructions.md) | - |

#### 🤖 **Enhanced AI Integration**
| Feature | Instruction File | Prompt Template |
|---------|------------------|-----------------|
| Copilot Chat Participant | [ai-integration-patterns.instructions.md](instructions/ai-integration-patterns.instructions.md) | - |
| Chat Enhancements | [copilot-chat-enhancements.instructions.md](instructions/copilot-chat-enhancements.instructions.md) | - |
| Latest Copilot Features | [copilot-latest-best-practices.instructions.md](instructions/copilot-latest-best-practices.instructions.md) | - |
| **🆕 Model Selection** | [copilot-model-selection.instructions.md](instructions/copilot-model-selection.instructions.md) | - |
| **🆕 Prompt Engineering** | [prompt-engineering-patterns.instructions.md](instructions/prompt-engineering-patterns.instructions.md) | [enhanced-framework-validation.prompt.md](prompts/enhanced-framework-validation.prompt.md) |
| **🆕 Team Collaboration** | [copilot-spaces-integration.instructions.md](instructions/copilot-spaces-integration.instructions.md) | - |

#### ⚡ **Workflow Management**
| Process | Instruction File | Prompt Template |
|---------|------------------|-----------------|
| Git Operations | [git-workflow.instructions.md](instructions/git-workflow.instructions.md) | - |
| Task Timing | [task-timing-patterns.instructions.md](instructions/task-timing-patterns.instructions.md) | - |
| Testing | [test-patterns.instructions.md](instructions/test-patterns.instructions.md) | [testing-workflow.prompt.md](prompts/testing-workflow.prompt.md) |

#### 🐛 **Debugging & Troubleshooting**
| Need | Instruction File | Prompt Template |
|------|------------------|-----------------|
| Extension Issues | - | [extension-debugging.prompt.md](prompts/extension-debugging.prompt.md) |
| Connection Problems | - | [debug-connection-issues.prompt.md](prompts/debug-connection-issues.prompt.md) |
| General Debugging | - | [debugging-workflow.prompt.md](prompts/debugging-workflow.prompt.md) |

## 📁 Complete File Index

### 📋 Instruction Files (20 files)
```
.github/instructions/
├── ai-integration-patterns.instructions.md      # Copilot chat & tools
├── copilot-best-practices.instructions.md       # Framework standards  
├── copilot-chat-enhancements.instructions.md    # Enhanced chat features
├── copilot-latest-best-practices.instructions.md # 2025 best practices
├── copilot-model-selection.instructions.md      # 🆕 AI model selection strategies
├── copilot-spaces-integration.instructions.md   # 🆕 Team collaboration features
├── database-patterns.instructions.md            # DB operations
├── git-workflow.instructions.md                 # Git automation
├── github-copilot-enhancements.instructions.md  # GitHub features
├── powershell-environment.instructions.md       # PowerShell patterns
├── prompt-engineering-patterns.instructions.md  # 🆕 Advanced prompt techniques
├── redshift-extension-dev.instructions.md       # Main development guide
├── security-patterns.instructions.md            # Security & compliance
├── task-timing-patterns.instructions.md         # VS Code task management
├── test-breakthrough-summary.instructions.md    # Testing insights
├── test-patterns.instructions.md                # Testing guidelines
├── typescript-patterns.instructions.md          # TypeScript standards
├── vscode-commands.instructions.md              # Command patterns
├── vscode-configuration.instructions.md         # VS Code setup
└── workspace-context.instructions.md            # Project context
```

### 🚀 Prompt Templates (23 files)
```
.github/prompts/
├── 000-main-entry.prompt.md                     # Unified main entry point
├── agent-workflow.prompt.md                     # Multi-step workflows
├── code-review.prompt.md                        # Code quality review
├── command-implementation.prompt.md             # New command creation
├── continuous-development.prompt.md             # Development workflow
├── copilot-framework-validation.prompt.md       # Framework testing
├── create-comprehensive-tests.prompt.md         # Test suite creation
├── create-vscode-ui-components.prompt.md        # UI development
├── debug-connection-issues.prompt.md            # Connection debugging
├── debugging-workflow.prompt.md                 # General debugging
├── enhanced-framework-validation.prompt.md      # 🆕 Enhanced testing suite
├── extension-debugging.prompt.md                # Extension troubleshooting
├── feature-development.prompt.md                # New feature workflow
├── feature-implementation.prompt.md             # Implementation template
├── implement-connection-profiles.prompt.md      # Connection management
// removed main-copilot-workflow.prompt.md
├── oauth-odbc-driver-activation.prompt.md       # OAuth setup
├── optimize-redshift-query.prompt.md            # Query optimization
├── performance-optimization.prompt.md           # Performance tuning
├── powershell-environment-test.prompt.md        # PowerShell validation
├── sql-generation.prompt.md                     # SQL query creation
├── test-debugging-patterns.prompt.md            # Test debugging
├── testing-workflow.prompt.md                   # Test execution
└── troubleshooting-debug.prompt.md              # System troubleshooting
```

## ⚙️ Configuration Files

### VS Code Settings
- **[.vscode/settings.json](.vscode/settings.json)** - Copilot configuration
- **[.vscode/tasks.json](.vscode/tasks.json)** - Task definitions

### Documentation
- **[copilot-configuration.md](.github/copilot-configuration.md)** - Setup guide
- **[copilot-test.md](.github/copilot-test.md)** - Validation tests

## 🎮 Usage Patterns

### Quick Commands
```
# Use the main workflow hub
/main-copilot-workflow

# Test framework integration
@workspace Run framework validation tests

# Generate SQL with context
/sql-generation: Create query for performance analysis

# Debug connection issues
/debug-connection-issues: OAuth authentication failing

# Implement new features
/feature-implementation: Add query export functionality
```

### Context Queries
```
# Project understanding
@workspace What commands are available in this Redshift extension?

# Pattern discovery
@workspace How should I handle database credentials securely?

# Architecture exploration
@workspace What is the dual Copilot integration architecture?
```

### Enhanced Usage Examples
```
# New model selection features
@workspace Which AI model should I use for complex schema analysis?
@workspace How do I optimize query performance with the right model?

# Advanced prompt engineering
/enhanced-framework-validation: Test all new Copilot features

# Team collaboration
@workspace How can I share database schemas with my team using Copilot Spaces?
@workspace What's the collaborative query optimization workflow?

# Quality optimization
@workspace Apply prompt engineering best practices for SQL generation
@workspace Use context-first patterns for database command implementation
```

## 🔧 Maintenance

### Monthly Review Checklist
- [ ] Update [copilot-latest-best-practices.instructions.md](instructions/copilot-latest-best-practices.instructions.md) with new GitHub features
- [ ] Validate all applyTo patterns are optimized
- [ ] Test framework with [copilot-framework-validation.prompt.md](prompts/copilot-framework-validation.prompt.md)
- [ ] Update cross-references between files
- [ ] Archive outdated patterns

### Enhancement Process
1. **Identify Need** - Gap in current instruction coverage
2. **Create/Enhance** - Add new instructions or enhance existing
3. **Validate** - Test with Copilot framework validation
4. **Document** - Update this framework map
5. **Share** - Commit to version control

---

**Framework Philosophy**: This comprehensive instruction/prompt framework follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization) and implements zero-tolerance documentation pollution while providing maximum development efficiency through AI-powered assistance.
