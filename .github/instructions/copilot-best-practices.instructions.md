---
applyTo: "**/*.{instructions.md,prompt.md}"
description: "VS Code Copilot customization best practices and official guidelines compliance with documentation pollution prevention"
---

# VS Code Copilot Customization Best Practices

**Official Reference**: Always consult [VS Code Copilot Customization Documentation](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for the latest guidelines and best practices.

## ⚠️ CRITICAL: Context Pollution Prevention

### Web Documentation Best Practices Implementation
This project implements **zero-tolerance documentation pollution** policy:

#### Absolute Prohibitions for Copilot Context
- ❌ **NEVER CREATE**: `*complete*.md`, `*success*.md`, `*accomplished*.md` files
- ❌ **NEVER GENERATE**: `*mission*.md`, `*status*.md`, `*progress*.md` files
- ❌ **NEVER DUPLICATE**: Status information across multiple files
- ❌ **NEVER POLLUTE**: VS Code Copilot context with redundant documentation

#### Required Context Efficiency Standards
This extension maintains **100% context pollution elimination**:
- Semantic searches return only relevant source/instruction files
- Zero redundant status documentation in search results
- Optimized instruction file targeting with specific `applyTo` patterns
- Historical documents properly archived in `docs/archive/`

#### Mandatory Status Update Protocol
**Single Source of Truth Principle** - Update existing files only:

1. **PRIMARY STATUS FILE**: `docs/PROJECT-STATUS.md` 
   - Only authoritative status document
   - Automated badge updates
   - Milestone tracking integration

2. **EMBEDDED STATUS**: Source file headers
   ```typescript
   // CURRENT STATUS: Production Ready v2.0.0
   // LAST UPDATED: 2025-06-08  
   // FRAMEWORK: Optimized for VS Code Copilot
   ```

3. **GIT-BASED TRACKING**: Commit messages with status keywords
   ```powershell
   git commit -m "feat(copilot): implement feature MILESTONE"
   git commit -m "fix(auth): resolve issue COMPLETE"
   ```

4. **AUTOMATED UPDATES**: VS Code tasks and scripts
   - `Status: Update Automated Tracking` task
   - `scripts/status-automation.ps1` for maintenance
   
   Example proper VS Code task execution:
   ```typescript
   // 1. Execute VS Code task
   run_vs_code_task("shell: Status: Update Automated Tracking", "c:\\Users\\ct300299\\DBCode")
   
   // 2. Monitor completion and verify success
   get_terminal_last_command()
   
   // 3. Look for success indicators or terminal availability
   // Note: Some commands do not end with success or completion messages, 
   // but you must always wait for the terminal to reflect that the command finished
   // and that will always be when the terminal is available again to input a new command 
   // i.e. displays PS C:\Users\ct300299\DBCode>
   ```

## Instruction File Standards

### Front Matter Requirements
All `.instructions.md` files must include proper Front Matter with:
- **`applyTo`**: Glob pattern specifying which files the instructions apply to
- **`description`**: Clear description of the instruction's purpose

### Best Practices for Instructions
1. **Keep instructions short and self-contained** - Each instruction should be a single, simple statement
2. **Avoid external references** - Don't refer to specific coding standards or external documentation
3. **Split into multiple files** - Organize instructions by topic or task type
4. **Use descriptive metadata** - Include clear descriptions in Front Matter
5. **Reference other instruction files** - Use Markdown links to create instruction hierarchies

### Example Front Matter
```yaml
---
applyTo: "**/*.ts"
description: "TypeScript development patterns for VS Code extensions"
---
```

## Prompt File Standards

### Front Matter Requirements
All `.prompt.md` files must include:
- **`mode`**: Chat mode (`ask`, `edit`, or `agent`)
- **`tools`**: Array of tool names available in agent mode
- **`description`**: Short description of the prompt's purpose

### Best Practices for Prompts
1. **Structure prompts clearly** - Use headings, lists, and code blocks
2. **Reference instruction files** - Link to relevant `.instructions.md` files
3. **Include variable support** - Use `${variableName}` syntax for dynamic content
4. **Organize by workspace scope** - Store workspace prompts in `.github/prompts`
5. **Test prompt effectiveness** - Validate prompts produce desired results

### Example Front Matter
```yaml
---
mode: 'agent'
tools: ['codebase', 'terminal']
description: 'Complete development workflow for VS Code extensions'
---
```

## Settings Configuration

### Required VS Code Settings
Ensure these settings are enabled in workspace `.vscode/settings.json`:

```json
{
  "github.copilot.chat.codeGeneration.useInstructionFiles": true,
  "chat.promptFiles": true,
  "chat.instructionsFilesLocations": [".github/instructions"],
  "chat.promptFilesLocations": [".github/prompts"]
}
```

### Custom Instructions Integration
- **Workspace Instructions**: Store in `.github/instructions/` for project-specific guidance
- **Global Instructions**: Use `.github/copilot-instructions.md` for universal project rules
- **Settings-based Instructions**: Configure in `github.copilot.chat.codeGeneration.instructions`

## File Organization

### Directory Structure
```
.github/
├── copilot-instructions.md          # Global workspace instructions
├── instructions/                    # Specific instruction files
│   ├── general-coding.instructions.md
│   ├── typescript-patterns.instructions.md
│   └── security-patterns.instructions.md
└── prompts/                        # Reusable prompt templates
    ├── feature-development.prompt.md
    ├── testing-workflow.prompt.md
    └── code-review.prompt.md
```

### Naming Conventions
- **Instructions**: `[topic].instructions.md` (e.g., `typescript-patterns.instructions.md`)
- **Prompts**: `[workflow-name].prompt.md` (e.g., `feature-development.prompt.md`)
- **Global**: `copilot-instructions.md` (fixed name for VS Code detection)

## Cross-File References

### Linking Between Files
- **Instruction Dependencies**: Reference other instructions using relative paths
- **Prompt References**: Link to relevant instruction files from prompts
- **Documentation Links**: Include references to official VS Code documentation

### Example References
```markdown
<!-- In prompt files -->
**Apply patterns from**:
- [TypeScript Guidelines](../instructions/typescript-patterns.instructions.md)
- [Security Patterns](../instructions/security-patterns.instructions.md)

<!-- In instruction files -->
Apply the [general coding guidelines](./general-coding.instructions.md) to all code.
```

## Continuous Improvement

### Documentation Updates
When updating instructions or prompts:
1. **Check official documentation** for latest VS Code guidelines
2. **Validate Front Matter syntax** ensures proper metadata
3. **Test with Copilot** to verify effectiveness
4. **Update cross-references** when file structure changes
5. **Maintain consistency** across all instruction and prompt files

### Review Process
- **Regular Reviews**: Check VS Code documentation for updates
- **Effectiveness Testing**: Validate prompts produce expected results
- **Team Feedback**: Gather input on instruction clarity and usefulness
- **Version Control**: Track changes to instruction and prompt files

---

**Note**: This file follows its own guidelines with proper Front Matter, clear structure, and official documentation references.
