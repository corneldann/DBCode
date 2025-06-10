---
applyTo: "src/chat/*.ts"
description: "Implementation guidelines for GitHub Copilot enhanced chat participant features"
---

# Copilot Chat Participant Enhancement Implementation

**Official Reference**: [GitHub Copilot Chat Documentation](https://docs.github.com/en/copilot/using-github-copilot/asking-github-copilot-questions-in-your-ide)

## Enhanced Chat Participant Features

### Multi-Model Request Routing
```typescript
interface ModelSelectionConfig {
  taskType: 'schema' | 'query' | 'security' | 'performance';
  preferredModel: 'gpt-4-turbo' | 'claude-3-sonnet' | 'gpt-4o' | 'o1-preview';
  contextSize: 'small' | 'medium' | 'large';
  responseFormat: 'code' | 'explanation' | 'analysis';
}

class EnhancedChatParticipant implements vscode.ChatParticipant {
  async handleRequest(
    request: vscode.ChatRequest,
    context: vscode.ChatContext,
    stream: vscode.ChatResponseStream,
    token: vscode.CancellationToken
  ): Promise<vscode.ChatResult> {
    // Route to appropriate model based on request type
    const modelConfig = this.selectOptimalModel(request.prompt);
    
    // Enhanced context with database metadata
    const enhancedContext = await this.buildDatabaseContext(context);
    
    // Process with selected model
    return this.processWithModel(request, enhancedContext, stream, modelConfig);
  }
}
```

### Database-Aware Context Building
```typescript
async buildDatabaseContext(context: vscode.ChatContext): Promise<EnhancedContext> {
  return {
    ...context,
    schemaMetadata: await this.schemaService.getActiveSchemas(),
    queryHistory: await this.queryService.getRecentQueries(10),
    performanceMetrics: await this.analyticsService.getCurrentMetrics(),
    securityContext: await this.securityService.getCurrentUserPermissions()
  };
}
```

### Intelligent Response Streaming
```typescript
async streamEnhancedResponse(
  stream: vscode.ChatResponseStream,
  response: DatabaseResponse
): Promise<void> {
  // Stream with structured formatting
  if (response.type === 'schema') {
    stream.markdown('## Schema Analysis\n\n');
    await this.streamSchemaVisualization(stream, response.data);
  } else if (response.type === 'query') {
    stream.markdown('## Query Results\n\n');
    await this.streamQueryResults(stream, response.data);
  }
  
  // Add interactive elements
  stream.button({
    command: 'redshift.executeQuery',
    title: 'Execute Query',
    arguments: [response.suggestedQuery]
  });
}
```

## Copilot Spaces Integration

### Shared Team Context
```typescript
interface TeamDatabaseContext {
  sharedSchemas: SchemaDefinition[];
  teamQueries: SavedQuery[];
  collaborativeInsights: AnalysisResult[];
  bestPractices: DatabaseGuideline[];
}

class CopilotSpacesIntegration {
  async getTeamContext(): Promise<TeamDatabaseContext> {
    return {
      sharedSchemas: await this.spacesAPI.getSharedSchemas(),
      teamQueries: await this.spacesAPI.getTeamQueryLibrary(),
      collaborativeInsights: await this.spacesAPI.getSharedInsights(),
      bestPractices: await this.spacesAPI.getTeamGuidelines()
    };
  }
}
```

### Collaborative Query Development
```typescript
async handleCollaborativeQuery(
  request: vscode.ChatRequest,
  teamContext: TeamDatabaseContext
): Promise<CollaborativeResponse> {
  // Analyze against team patterns
  const similarQueries = this.findSimilarTeamQueries(request.prompt, teamContext.teamQueries);
  
  // Apply team best practices
  const guidelines = this.getRelevantGuidelines(request.prompt, teamContext.bestPractices);
  
  return {
    suggestedQuery: await this.generateOptimizedQuery(request.prompt, guidelines),
    teamInsights: similarQueries,
    bestPractices: guidelines,
    collaborationSuggestions: await this.getCollaborationOpportunities(request)
  };
}
```

## Advanced Tool Integration

### Enhanced Tool Descriptions
```typescript
const enhancedTools: vscode.LanguageModelToolDescription[] = [
  {
    name: 'redshift-schema-analyzer',
    description: 'Analyzes Redshift table structures, relationships, and optimization opportunities. Provides detailed schema insights including column types, constraints, distribution keys, and sort keys. Best for understanding database structure and planning schema changes.',
    parametersSchema: {
      type: 'object',
      properties: {
        schemaName: { type: 'string', description: 'Target schema to analyze' },
        analysisDepth: { type: 'string', enum: ['basic', 'detailed', 'comprehensive'] },
        includePerformanceMetrics: { type: 'boolean', description: 'Include query performance data' }
      }
    }
  },
  {
    name: 'redshift-query-optimizer',
    description: 'Optimizes SQL queries for Redshift columnar storage and parallel processing. Analyzes query plans, suggests distribution key improvements, and identifies performance bottlenecks. Ideal for improving query execution times and reducing resource usage.',
    parametersSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'SQL query to optimize' },
        optimizationLevel: { type: 'string', enum: ['basic', 'aggressive', 'experimental'] },
        includeExplainPlan: { type: 'boolean', description: 'Include detailed execution plan analysis' }
      }
    }
  }
];
```

### Context-Aware Tool Selection
```typescript
class IntelligentToolSelector {
  selectOptimalTool(request: string, context: DatabaseContext): string {
    const intent = this.analyzeUserIntent(request);
    
    if (intent.includes('schema') || intent.includes('table structure')) {
      return 'redshift-schema-analyzer';
    } else if (intent.includes('optimize') || intent.includes('performance')) {
      return 'redshift-query-optimizer';
    } else if (intent.includes('security') || intent.includes('audit')) {
      return 'redshift-security-analyzer';
    }
    
    return 'redshift-general-assistant';
  }
}
```

## Performance & Quality Improvements

### Response Caching Strategy
```typescript
class ResponseCacheManager {
  private cache = new Map<string, CachedResponse>();
  
  async getCachedResponse(request: string, context: string): Promise<CachedResponse | null> {
    const cacheKey = this.generateCacheKey(request, context);
    const cached = this.cache.get(cacheKey);
    
    if (cached && !this.isExpired(cached)) {
      return cached;
    }
    
    return null;
  }
  
  async cacheResponse(request: string, context: string, response: any): Promise<void> {
    const cacheKey = this.generateCacheKey(request, context);
    this.cache.set(cacheKey, {
      response,
      timestamp: Date.now(),
      expiryTime: Date.now() + (30 * 60 * 1000) // 30 minutes
    });
  }
}
```

### Quality Assurance Patterns
```typescript
class ResponseQualityValidator {
  async validateDatabaseResponse(response: DatabaseResponse): Promise<ValidationResult> {
    return {
      sqlSyntaxValid: await this.validateSQLSyntax(response.query),
      securityCompliant: await this.checkSecurityCompliance(response.query),
      performanceOptimal: await this.analyzePerformanceImpact(response.query),
      bestPracticesFollowed: await this.checkBestPractices(response.query)
    };
  }
}
