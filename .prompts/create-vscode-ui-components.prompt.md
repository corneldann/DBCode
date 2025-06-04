---
mode: 'agent'
tools: ['read_file', 'insert_edit_into_file', 'get_vscode_api', 'semantic_search']
description: 'Create VS Code sidebar views and panels for enhanced Redshift extension UI'
---

Implement custom VS Code UI components for the Redshift extension:

## Required Components:

### 1. Connection Tree View
- Display active connections in the sidebar
- Show database schemas, tables, and columns in a hierarchical tree
- Add context menus for common operations (refresh, disconnect, etc.)
- Include connection status indicators

### 2. Query History Panel
- Show recent query history with timestamps
- Allow filtering and searching through past queries
- Add favorites functionality for frequently used queries
- Enable export of query history

### 3. Query Results Panel
- Display query results in a formatted table
- Support pagination for large result sets
- Add export functionality (CSV, JSON, Excel)
- Include query execution metadata (time, rows affected, etc.)

### 4. Status Bar Integration
- Show current connection status
- Display query execution progress
- Add quick actions for connection management

## Implementation Requirements:
- Use VS Code's TreeDataProvider for sidebar views
- Implement proper webview panels for complex UI
- Add appropriate VS Code commands and keybindings
- Include proper error handling and user feedback
- Follow VS Code's design guidelines and accessibility standards

## File Structure:
```
src/ui/
├── tree-provider.ts        # Sidebar tree view
├── query-history-panel.ts  # Query history webview
├── results-panel.ts        # Query results display
├── status-bar.ts           # Status bar integration
└── panels/
    ├── connection-panel.ts
    └── schema-explorer.ts
```

Create a professional, user-friendly interface that enhances the database development experience.
