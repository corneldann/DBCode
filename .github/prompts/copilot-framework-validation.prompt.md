---
mode: 'agent'
tools: ['codebase', 'editor']
description: 'Validate VS Code Copilot customization framework implementation and test instruction/prompt file integration'
---

# Copilot Framework Validation & Testing

Test the VS Code Copilot customization framework for the Redshift extension to ensure all instruction and prompt files are properly integrated and accessible.

## Validation Checklist

### Framework Structure
- [ ] Master framework map file exists and is comprehensive
- [ ] All 7 instruction files are properly formatted with front matter
- [ ] All 18 prompt files include proper metadata headers
- [ ] VS Code settings are configured according to official documentation

### Instruction File Validation
Check each instruction file for:
- [ ] Proper front matter with `applyTo` patterns
- [ ] Clear description field
- [ ] Comprehensive content following VS Code best practices
- [ ] Correct Markdown formatting and links

### Prompt File Validation
Check each prompt file for:
- [ ] Front matter with mode, tools, and description
- [ ] Structured content with clear sections
- [ ] Variable references using `${variableName}` syntax
- [ ] Links to related instruction files

### VS Code Settings Validation
Verify settings.json includes:
- [ ] `github.copilot.chat.codeGeneration.useInstructionFiles: true`
- [ ] `chat.promptFiles: true`
- [ ] Correct file location configurations
- [ ] PowerShell environment settings

## Test Commands

### Framework Discovery Test
```
@redshift Tell me about the extension architecture and available commands
```

### Instruction File Integration Test
```
Can you explain the TypeScript patterns used in this project? Reference the specific instruction files.
```

### Prompt File Usage Test
```
/feature-implementation: Create a new command for exporting query results to CSV
```

### Workspace Context Test
```
#workspace What are the main components of the Redshift extension and how do they interact?
```

### PowerShell Environment Test
```
Show me how to build and test this extension using the correct command syntax for Windows PowerShell
```

## Expected Behaviors

### When Working with Code
- Copilot should automatically apply PowerShell syntax (`;` instead of `&&`)
- TypeScript strict mode patterns should be followed
- Comprehensive JSDoc documentation should be included
- Audit logging should be added to database operations

### When Creating Tests
- Should follow the 17/17 test pattern established
- Include both success and failure scenarios
- Validate VS Code API integration
- Check security and compliance requirements

### When Debugging Issues
- Should provide systematic troubleshooting approaches
- Include error analysis and recovery suggestions
- Reference appropriate instruction files
- Suggest specific debugging commands

## Framework Files Reference

### Core Instructions
- `redshift-extension-dev.instructions.md` - Main architecture
- `typescript-patterns.instructions.md` - Coding standards
- `database-patterns.instructions.md` - Connection patterns
- `security-patterns.instructions.md` - Compliance requirements

### Development Workflows
- `feature-implementation.prompt.md` - New feature template
- `debugging-workflow.prompt.md` - Troubleshooting guide
- `testing-workflow.prompt.md` - Test creation patterns
- `performance-optimization.prompt.md` - Optimization strategies

### Specialized Tools
- `agent-workflow.prompt.md` - Multi-step development processes
- `command-implementation.prompt.md` - Command registry patterns
- `sql-generation.prompt.md` - AI-powered SQL assistance

## Success Criteria

✅ **Framework Integration**: All instruction and prompt files are discoverable and usable
✅ **Context Awareness**: Copilot understands the project structure and patterns
✅ **Environment Compliance**: PowerShell syntax is correctly applied
✅ **Security Standards**: Audit logging and compliance patterns are followed
✅ **Development Efficiency**: Templates accelerate common development tasks

## Troubleshooting

### If Instructions Not Applied
1. Check `chat.instructionsFilesLocations` setting
2. Verify file paths and glob patterns
3. Ensure front matter syntax is correct
4. Restart VS Code to reload settings

### If Prompts Not Accessible
1. Verify `chat.promptFiles` is enabled
2. Check `chat.promptFilesLocations` configuration
3. Ensure `.prompt.md` file extension is used
4. Validate front matter structure

### If PowerShell Syntax Not Applied
1. Check workspace-specific instructions in settings
2. Verify copilot-instructions.md includes environment reminders
3. Ensure terminal.integrated.defaultProfile.windows is set to PowerShell

---

*Run this validation to ensure the Copilot customization framework is properly configured and functional.*
