---
mode: 'agent'
tools: ['read_file', 'insert_edit_into_file', 'replace_string_in_file', 'semantic_search', 'list_code_usages']
description: 'Implement a new connection profile manager for the Redshift extension'
---

Create a comprehensive connection profile manager for the Redshift extension that includes:

## Requirements:
1. **Profile Storage**: Store connection profiles in VS Code settings
2. **Profile Management**: Add, edit, delete, and list connection profiles
3. **Recent Connections**: Track and display recently used connections
4. **Favorite Connections**: Allow users to mark connections as favorites
5. **Validation**: Validate connection parameters before saving
6. **Security**: Use SecretStorage for sensitive credentials

## Implementation Details:
- Create `src/connection/profile-manager.ts`
- Add proper TypeScript interfaces for ConnectionProfile and RedshiftSettings
- Integrate with VS Code's configuration API
- Add commands for profile management in package.json
- Include proper error handling and user feedback
- Add unit tests for profile operations

## Integration Points:
- Update the chat participant to use profiles for quick connections
- Add profile selection UI components
- Integrate with the language model tool for connection context

Focus on creating a user-friendly experience that makes connecting to Redshift databases as simple as selecting from a list.
