---
applyTo: "src/{chat,ai,tools}/**/*.ts"
description: "AI integration patterns for GitHub Copilot chat participants and language model tools"
---

# AI Integration Patterns

**Reference**: Follows [VS Code Copilot Customization Guidelines](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for AI-specific development patterns.

## Copilot Chat Participant Design
- Use modular command handlers for maintainable conversation flows
- Implement intelligent parameter extraction from natural language
- Provide contextual followup suggestions for enhanced user experience
- Maintain session state across conversation turns

## Language Model Tool Implementation
- Define clear input schemas with comprehensive type definitions
- Implement robust error handling with user-friendly messages
- Use structured output formats for consistent AI responses
- Support both simple commands and complex multi-step operations

## Natural Language Processing
- Parse user intent from conversational inputs
- Extract database parameters from unstructured text
- Provide intelligent query suggestions based on context
- Handle ambiguous requests with clarifying questions

## Context Management
- Maintain conversation history for better understanding
- Cache schema information for intelligent suggestions
- Track user preferences and common patterns
- Implement session persistence across VS Code restarts

## Example AI Integration Implementation
```typescript
export class RedshiftChatParticipant {
  private sessionManager: SessionManager;
  private commandParser: CommandParser;
  private commandHandlers: CommandHandlers;
  private errorAnalyzer: ErrorAnalyzer;

  constructor() {
    this.sessionManager = new SessionManager();
    this.commandParser = new CommandParser();
    this.commandHandlers = new CommandHandlers(redshiftTool, this.sessionManager);
    this.errorAnalyzer = new ErrorAnalyzer();
  }

  /**
   * Handles chat requests with intelligent parameter extraction
   */
  public async handleChatRequest(
    request: vscode.ChatRequest,
    context: vscode.ChatContext,
    stream: vscode.ChatResponseStream,
    token: vscode.CancellationToken
  ): Promise<void> {
    try {
      // Parse command and extract parameters from natural language
      const parsedCommand = this.commandParser.parseCommand(request.prompt);
      
      // Merge with session state for intelligent defaults
      const mergedParams = this.sessionManager.mergeWithSession(parsedCommand.params);
      
      // Execute command with enhanced error handling
      const result = await this.commandHandlers.handleCommand(
        parsedCommand.command, 
        mergedParams
      );
      
      // Stream response with markdown formatting
      stream.markdown(this.formatResponse(result));
      
      // Provide intelligent followup suggestions
      const followups = this.generateFollowups(parsedCommand.command, result);
      followups.forEach(followup => stream.button(followup));
      
    } catch (error) {
      // Use error analyzer for intelligent error recovery
      const analysis = this.errorAnalyzer.analyzeError(error);
      stream.markdown(this.formatErrorResponse(analysis));
    }
  }

  /**
   * Generates contextual followup suggestions
   */
  private generateFollowups(command: string, result: any): vscode.ChatFollowup[] {
    const followups: vscode.ChatFollowup[] = [];
    
    switch (command) {
      case 'test':        if (result.success) {
          followups.push({
            prompt: '@redshift query SELECT current_user, version();',
            label: 'Run test query',
            tooltip: 'Execute a simple query to verify connection'
          });
          followups.push({
            prompt: '@redshift describe schema=public',
            label: 'Explore schema',
            tooltip: 'View available tables and schemas'
          });
        } else {
          followups.push({
            prompt: '@redshift help',
            label: 'Get help',
            tooltip: 'View available commands and troubleshooting'
          });
        }
        break;
        
      case 'query':
        followups.push({
          prompt: '@redshift describe table=' + this.extractTableName(result.query),
          label: 'Describe table',
          tooltip: 'View table structure and metadata'
        });
        followups.push({
          prompt: '@redshift optimize query',
          label: 'Optimize query',
          tooltip: 'Get performance optimization suggestions'
        });
        break;
        
      case 'describe':
        followups.push({
          prompt: '@redshift query SELECT * FROM ' + result.tableName + ' LIMIT 10;',
          label: 'Preview data',
          tooltip: 'View sample data from this table'
        });
        break;
    }
    
    return followups;
  }

  /**
   * Formats successful responses with rich markdown
   */
  private formatResponse(result: any): string {
    if (result.type === 'query_result') {
      return this.formatQueryResult(result);
    } else if (result.type === 'schema_info') {
      return this.formatSchemaInfo(result);
    } else if (result.type === 'connection_test') {
      return this.formatConnectionResult(result);
    }
      return `**Operation completed successfully**\n\n${JSON.stringify(result, null, 2)}`;
  }

  /**
   * Formats query results as markdown tables
   */
  private formatQueryResult(result: any): string {
    if (!result.data || result.data.length === 0) {
      return '**Query executed successfully** - No rows returned.';
    }

    const headers = result.columns.map((col: any) => col.name).join(' | ');
    const separator = result.columns.map(() => '---').join(' | ');
    const rows = result.data
      .slice(0, 10) // Limit to first 10 rows
      .map((row: any[]) => row.map(cell => cell?.toString() || 'NULL').join(' | '))
      .join('\n');

    let markdown = `**Query Results** (${result.data.length} rows)\n\n`;
    markdown += `| ${headers} |\n`;
    markdown += `| ${separator} |\n`;
    markdown += `${rows}\n`;

    if (result.data.length > 10) {
      markdown += `\n*Showing first 10 of ${result.data.length} rows*`;
    }

    return markdown;
  }

  /**
   * Formats error responses with actionable guidance
   */
  private formatErrorResponse(analysis: ErrorAnalysis): string {
    let response = `**${analysis.type}**: ${analysis.message}\n\n`;
    
    if (analysis.suggestions.length > 0) {
      response += '**Suggestions:**\n';
      analysis.suggestions.forEach((suggestion, index) => {
        response += `${index + 1}. ${suggestion}\n`;
      });
    }
    
    if (analysis.helpCommand) {
      response += `\nFor more help: \`@redshift ${analysis.helpCommand}\``;
    }
    
    return response;
  }
}
```

## VS Code Task Automation Integration

### Enhanced Task Monitoring Pattern
When integrating AI operations with VS Code tasks, always use the standardized 5-second interval monitoring:

```typescript
// 1. Execute VS Code task for AI-related operations
const taskResult = run_vs_code_task("task-id", "workspace-folder")

// 2. Monitor completion with 5-second intervals (MAX 30 seconds)
let completed = false
let attempts = 0
const maxAttempts = 6 // 30 seconds total (6 × 5 seconds)

while (!completed && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000)) // Wait 5 seconds
    const output = get_terminal_last_command()
    
    if (output.includes("=== SUCCESS ===") || output.includes("completed successfully")) {
        completed = true
        console.log(`AI task completed successfully after ${(attempts + 1) * 5} seconds`)
    } else if (output.includes("error") || output.includes("failed")) {
        throw new Error(`AI task failed after ${(attempts + 1) * 5} seconds: ${output}`)
    }
    attempts++
}

// 3. Final verification for AI operations
if (!completed) {
    const finalOutput = get_terminal_last_command()
    console.log(`AI task may still be running after 30 seconds. Final status: ${finalOutput}`)
}
```

### AI-Specific Task Integration
Apply this pattern to:
- Chat participant testing workflows
- Language model tool validation
- AI response generation testing
- Natural language processing verification

## AI-Enhanced Features
- Schema-aware SQL generation with intelligent suggestions
- Automatic query optimization based on Redshift best practices
- Context-aware error analysis with recovery recommendations
- Intelligent parameter extraction from conversational input
- Multi-turn conversation support with session persistence

## Command Parser Implementation
```typescript
export class CommandParser {
  private static readonly COMMAND_PATTERNS = {
    connect: /(?:connect|connection)\s+(?:to\s+)?(.+)/i,
    query: /(?:run|execute|query)\s+(.+)/i,
    describe: /(?:describe|show|explain)\s+(?:table\s+)?(.+)/i,
    test: /(?:test|check)\s+(?:connection)?/i,
    help: /(?:help|commands|\?)/i
  };

  /**
   * Parses natural language commands into structured format
   */
  public parseCommand(prompt: string): ParsedCommand {
    const cleanPrompt = prompt.trim().replace(/^@redshift\s+/i, '');
    
    for (const [command, pattern] of Object.entries(this.COMMAND_PATTERNS)) {
      const match = cleanPrompt.match(pattern);
      if (match) {
        return {
          command,
          params: this.extractParameters(command, match[1] || ''),
          originalPrompt: prompt
        };
      }
    }
    
    // Fallback: treat as query if it looks like SQL
    if (this.looksLikeSQL(cleanPrompt)) {
      return {
        command: 'query',
        params: { sql: cleanPrompt },
        originalPrompt: prompt
      };
    }
    
    return {
      command: 'help',
      params: { topic: cleanPrompt },
      originalPrompt: prompt
    };
  }

  /**
   * Extracts parameters based on command type
   */
  private extractParameters(command: string, text: string): any {
    switch (command) {
      case 'connect':
        return this.parseConnectionParams(text);
      case 'query':
        return { sql: text };
      case 'describe':
        return this.parseDescribeParams(text);
      default:
        return {};
    }
  }

  /**
   * Parses connection parameters from natural language
   */
  private parseConnectionParams(text: string): any {
    const params: any = {};
    
    // Extract host
    const hostMatch = text.match(/(?:host|server|endpoint)[:=]\s*([^\s,]+)/i);
    if (hostMatch) params.host = hostMatch[1];
    
    // Extract database
    const dbMatch = text.match(/(?:database|db)[:=]\s*([^\s,]+)/i);
    if (dbMatch) params.database = dbMatch[1];
    
    // Extract port
    const portMatch = text.match(/(?:port)[:=]\s*(\d+)/i);
    if (portMatch) params.port = parseInt(portMatch[1]);
    
    // Extract user
    const userMatch = text.match(/(?:user|username)[:=]\s*([^\s,]+)/i);
    if (userMatch) params.user = userMatch[1];
    
    return params;
  }

  /**
   * Detects SQL-like content
   */
  private looksLikeSQL(text: string): boolean {
    const sqlKeywords = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER', 'DROP'];
    const upperText = text.toUpperCase();
    return sqlKeywords.some(keyword => upperText.includes(keyword));
  }
}
```

## Session Management
```typescript
export class SessionManager {
  private sessionData: Map<string, any> = new Map();
  private connectionCache: ConnectionInfo | null = null;
  private schemaCache: SchemaInfo | null = null;

  /**
   * Merges parsed parameters with session state
   */
  public mergeWithSession(params: any): any {
    const merged = { ...params };
    
    // Add cached connection info if missing
    if (this.connectionCache && !merged.connection) {
      merged.connection = this.connectionCache;
    }
    
    // Add schema context for table operations
    if (this.schemaCache && (merged.table || merged.schema)) {
      merged.schemaContext = this.schemaCache;
    }
    
    return merged;
  }

  /**
   * Updates session with successful operation results
   */
  public updateSession(command: string, params: any, result: any): void {
    if (command === 'connect' && result.success) {
      this.connectionCache = result.connectionInfo;
    }
    
    if (command === 'describe' && result.schema) {
      this.schemaCache = result.schema;
    }
    
    // Store user preferences
    this.sessionData.set('lastCommand', command);
    this.sessionData.set('lastParams', params);
  }
}
```

## Testing AI Integration
- Test natural language command parsing accuracy
- Validate session state persistence across conversations
- Verify contextual followup suggestion relevance
- Test error recovery and user guidance effectiveness
- Validate markdown formatting and table display
- Context-aware error messages with recovery suggestions
- Intelligent parameter completion from conversation history

## Performance Considerations
- Cache AI model responses for common queries
- Implement efficient context window management
- Use streaming responses for better user experience
- Optimize token usage for cost-effective operations

## Quality Standards
- Test conversational flows with various input patterns
- Validate AI responses for accuracy and helpfulness
- Implement fallback mechanisms for AI service failures
- Monitor and improve AI response quality over time
