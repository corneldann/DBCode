# VS Code Chat Instructions and Prompts

This directory contains VS Code v1.100+ compatible instructions and prompt files for the Redshift extension development.

## ⚠️ CRITICAL: Documentation Pollution Prevention

**ZERO-TOLERANCE POLICY** - This workspace implements web documentation best practices:

### Prohibited File Creation
- ❌ **NEVER CREATE**: `*complete*.md`, `*success*.md`, `*accomplished*.md` files
- ❌ **NEVER GENERATE**: `*mission*.md`, `*status*.md`, `*progress*.md` files
- ❌ **NEVER DUPLICATE**: Status information across multiple files
- ❌ **NEVER POLLUTE**: VS Code Copilot context with redundant documentation

### Required Status Update Protocol
**Single Source of Truth Principle** - Update existing files only:

1. **PRIMARY STATUS FILE**: `docs/PROJECT-STATUS.md` (authoritative status document)
2. **EMBEDDED STATUS**: Source file headers with dynamic comments
3. **GIT-BASED TRACKING**: Commit messages with conventional format
4. **AUTOMATED UPDATES**: VS Code tasks (`Status: Update Automated Tracking`)

### Context Efficiency Guarantee
- ✅ **100% context pollution elimination** for VS Code Copilot
- ✅ Semantic searches return only relevant source/instruction files
- ✅ Zero redundant status documentation in search results
- ✅ Historical documents properly archived in `docs/archive/`

## Instructions Files (`.instructions.md`)

Instructions files provide context and guidelines that are automatically applied to chat requests:

### `.instructions/redshift-extension-dev.instructions.md`
- **Applies to**: All TypeScript, JavaScript, JSON, and Markdown files
- **Purpose**: General development guidelines and coding standards for the Redshift extension
- **Auto-applied**: Yes, based on file patterns

### `.instructions/typescript-standards.instructions.md`
- **Applies to**: All TypeScript files (`**/*.ts`)
- **Purpose**: TypeScript-specific coding patterns and VS Code extension best practices
- **Auto-applied**: Yes, for TypeScript files

### `.instructions/sql-standards.instructions.md`
- **Applies to**: All SQL files (`**/*.sql`)
- **Purpose**: Redshift SQL best practices and optimization guidelines
- **Auto-applied**: Yes, for SQL files

## Prompt Files (`.prompt.md`)

Prompt files are reusable, standalone chat requests for common development tasks:

### `.prompts/implement-connection-profiles.prompt.md`
- **Mode**: Agent mode with file editing tools
- **Purpose**: Create a comprehensive connection profile manager
- **Usage**: `/implement-connection-profiles` in chat

### `.prompts/create-comprehensive-tests.prompt.md`
- **Mode**: Agent mode with testing tools
- **Purpose**: Generate comprehensive unit tests for extension components
- **Usage**: `/create-comprehensive-tests` in chat

### `.prompts/create-vscode-ui-components.prompt.md`
- **Mode**: Agent mode with VS Code API tools
- **Purpose**: Implement custom VS Code sidebar views and panels
- **Usage**: `/create-vscode-ui-components` in chat

### `.prompts/optimize-redshift-query.prompt.md`
- **Mode**: Agent mode with code analysis tools
- **Purpose**: Analyze and optimize SQL queries for Redshift performance
- **Usage**: `/optimize-redshift-query` in chat

### `.prompts/debug-connection-issues.prompt.md`
- **Mode**: Ask mode
- **Purpose**: Troubleshoot and debug Redshift extension connection problems
- **Usage**: `/debug-connection-issues` in chat

## How to Use

### Automatic Instructions
Instructions files are automatically applied based on the `applyTo` patterns in their front matter. When you work on TypeScript files, the TypeScript standards will be automatically included in your chat context.

### Manual Instructions
You can manually attach instructions using:
- The "Add Context" button in Chat view → "Instructions..."
- Command Palette: `Chat: Attach Instructions...`

### Running Prompts
Use prompts in several ways:
1. **Slash command**: Type `/prompt-name` in chat
2. **Play button**: Open a prompt file and click the play button in the editor
3. **Command Palette**: `Chat: Run Prompt File...`

### VS Code Settings

To configure the locations (add to your VS Code settings):
```json
{
    "chat.instructionsFilesLocations": [".instructions"],
    "chat.promptFilesLocations": [".prompts"]
}
```

## Benefits

- **Consistent Context**: Instructions ensure AI always has project context
- **Reusable Workflows**: Prompts standardize common development tasks
- **Team Collaboration**: Share coding standards and workflows across the team
- **Improved Accuracy**: Context-aware AI responses specific to your project

## Migration from Legacy Instructions

The old `.github-copilot-instructions.md` file has been converted into:
- Focused, topic-specific instruction files
- Actionable prompt files for common tasks
- Proper VS Code v1.100+ format with front matter

This new structure provides better organization and more precise AI assistance for Redshift extension development.
