# GitHub Copilot Workspace Configuration

This document explains the GitHub Copilot customization setup for the VS Code Redshift extension workspace.

## Configuration Overview

The workspace is configured with the following Copilot customizations:

### 1. Custom Instructions (`.github/copilot-instructions.md`)
- **Purpose**: Main workspace-level instructions for Copilot
- **Content**: Project context, architecture overview, development patterns
- **Usage**: Automatically loaded by Copilot for all interactions

### 2. Specialized Instruction Files (`.github/instructions/`)
- **`typescript-patterns.instructions.md`**: TypeScript development guidelines
- **`vscode-commands.instructions.md`**: VS Code command implementation patterns
- **`security-patterns.instructions.md`**: Security and compliance guidelines

### 3. Prompt Templates (`.github/prompts/`)
- **`sql-generation.prompt.md`**: Template for Redshift SQL generation
- **`extension-debugging.prompt.md`**: Debugging assistance template
- **`command-implementation.prompt.md`**: New command implementation template

## Settings Configuration

The workspace settings (`.vscode/settings.json`) include:

```json
{
  "github.copilot.enable": {
    "*": true,
    "yaml": false,
    "plaintext": false
  },
  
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
    "contextFiles": [
      "README.md",
      "package.json",
      "src/**/*.ts",
      ".github/copilot-instructions.md"
    ]
  }
}
```

## Usage Patterns

### 1. @workspace Queries
Use `@workspace` to get context-aware responses about the extension:
- `@workspace What commands are available?`
- `@workspace How do I implement a new database connection?`
- `@workspace What are the security patterns for credential storage?`

### 2. Instruction File References
Copilot will automatically reference relevant instruction files:
- TypeScript questions → `typescript-patterns.instructions.md`
- Command implementation → `vscode-commands.instructions.md`
- Security concerns → `security-patterns.instructions.md`

### 3. Prompt Templates
Use prompt templates for common tasks:
- SQL generation: Reference `sql-generation.prompt.md`
- Debugging: Use `extension-debugging.prompt.md`
- New commands: Follow `command-implementation.prompt.md`

## Best Practices

1. **Consistent Context**: Always use `@workspace` for extension-specific questions
2. **Pattern Following**: Let Copilot reference instruction files for consistent patterns
3. **Template Usage**: Use prompt templates for repetitive tasks
4. **Security First**: Always ask about security implications for new features
5. **Test Coverage**: Request test implementations alongside new features

## Validation

To validate the setup:
1. Run the tests in `.github/copilot-test.md`
2. Verify Copilot references instruction files in responses
3. Check that generated code follows established patterns
4. Ensure security patterns are properly implemented
