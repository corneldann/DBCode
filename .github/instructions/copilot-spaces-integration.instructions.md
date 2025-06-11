---
applyTo: "src/**/*.ts"
description: "GitHub Copilot Spaces integration patterns for collaborative development workflows"
---

# Copilot Spaces Integration for Database Development

**Reference**: Based on [GitHub Copilot Spaces Documentation](https://docs.github.com/en/copilot/using-github-copilot) - Team Collaboration Features

## Copilot Spaces Overview

### Collaborative Database Development
Copilot Spaces enables team collaboration for database development workflows:

- **Shared Context**: Team members can share database schemas, query patterns, and optimization strategies
- **Knowledge Sharing**: Distribute database expertise across team members
- **Consistent Patterns**: Ensure all team members follow established database practices
- **Code Review**: Collaborate on SQL optimization and security review

### Integration Architecture
```typescript
interface CopilotSpacesIntegration {
  sharedSchemas: SchemaMetadata[];
  teamPatterns: DatabasePattern[];
  collaborativeQueries: QueryWorkspace[];
  sharedOptimizations: PerformanceOptimization[];
}

class DatabaseSpacesManager {
  // Share database schemas across team
  async shareSchema(schema: SchemaMetadata, spaceId: string): Promise<void> {
    // Implementation for schema sharing
  }
  
  // Collaborate on query optimization
  async collaborateOnQuery(query: string, spaceId: string): Promise<QueryOptimization[]> {
    // Implementation for collaborative optimization
  }
  
  // Share security patterns
  async shareSecurityPatterns(patterns: SecurityPattern[], spaceId: string): Promise<void> {
    // Implementation for security pattern sharing
  }
}
```

## Team Collaboration Patterns

### Database Schema Collaboration
```typescript
// Shared schema management across team
interface TeamSchemaManagement {
  // Share schema documentation
  shareSchemaDocumentation(schema: SchemaMetadata): Promise<SpaceContent>;
  
  // Collaborative schema evolution
  proposeSchemaChanges(changes: SchemaChange[]): Promise<TeamReview>;
  
  // Share optimization strategies
  shareOptimizationStrategies(optimizations: QueryOptimization[]): Promise<void>;
  
  // Distribute security best practices
  shareSecurityPatterns(patterns: SecurityPattern[]): Promise<void>;
}

class CollaborativeSchemaManager implements TeamSchemaManagement {
  async shareSchemaDocumentation(schema: SchemaMetadata): Promise<SpaceContent> {
    return {
      title: `${schema.name} Database Schema`,
      content: this.generateSchemaDocumentation(schema),
      tags: ['database', 'schema', 'documentation'],
      collaborators: schema.teamMembers
    };
  }
  
  private generateSchemaDocumentation(schema: SchemaMetadata): string {
    return `
    # ${schema.name} Database Schema
    
    ## Tables (${schema.tables.length})
    ${schema.tables.map(t => `- **${t.name}**: ${t.description}`).join('\n')}
    
    ## Key Relationships
    ${schema.relationships.map(r => `- ${r.from} → ${r.to}`).join('\n')}
    
    ## Performance Considerations
    ${schema.performanceNotes.join('\n- ')}
    
    ## Security Requirements
    ${schema.securityRequirements.join('\n- ')}
    `;
  }
}
```

### Query Development Collaboration
```typescript
// Collaborative query development workflows
interface QueryCollaboration {
  // Share complex queries for team review
  shareQueryForReview(query: QueryWorkspace): Promise<TeamFeedback>;
  
  // Collaborative optimization sessions
  startOptimizationSession(query: string): Promise<CollaborationSession>;
  
  // Share query libraries
  contributeToQueryLibrary(query: ReusableQuery): Promise<void>;
  
  // Team knowledge sharing
  shareQueryPatterns(patterns: QueryPattern[]): Promise<void>;
}

class CollaborativeQueryDevelopment implements QueryCollaboration {
  async shareQueryForReview(query: QueryWorkspace): Promise<TeamFeedback> {
    const spaceContent = {
      title: `Query Review: ${query.name}`,
      query: query.sql,
      context: query.businessContext,
      performanceMetrics: query.executionStats,
      securityConsiderations: query.securityAnalysis
    };
    
    return await this.submitForTeamReview(spaceContent);
  }
  
  async startOptimizationSession(query: string): Promise<CollaborationSession> {
    return {
      sessionId: crypto.randomUUID(),
      originalQuery: query,
      optimizationGoals: ['performance', 'readability', 'maintainability'],
      participants: await this.getAvailableExperts(),
      sharedContext: await this.gatherQueryContext(query)
    };
  }
}
```

### Knowledge Sharing Implementation
```typescript
// Database expertise sharing across team
interface DatabaseKnowledgeSharing {
  // Share optimization techniques
  shareOptimizationTechniques(techniques: OptimizationTechnique[]): Promise<void>;
  
  // Distribute security best practices
  shareSecurityBestPractices(practices: SecurityBestPractice[]): Promise<void>;
  
  // Share troubleshooting guides
  shareTroubleshootingGuides(guides: TroubleshootingGuide[]): Promise<void>;
  
  // Create collaborative documentation
  createCollaborativeDocumentation(topic: string): Promise<CollaborativeDoc>;
}

class DatabaseKnowledgeManager implements DatabaseKnowledgeSharing {
  async shareOptimizationTechniques(techniques: OptimizationTechnique[]): Promise<void> {
    for (const technique of techniques) {
      await this.createSpaceContent({
        title: `Optimization: ${technique.name}`,
        content: `
        ## Technique Overview
        ${technique.description}
        
        ## Use Cases
        ${technique.useCases.join('\n- ')}
        
        ## Implementation
        \`\`\`sql
        ${technique.example}
        \`\`\`
        
        ## Performance Impact
        ${technique.performanceImpact}
        
        ## Best Practices
        ${technique.bestPractices.join('\n- ')}
        `,
        tags: ['optimization', 'performance', technique.category],
        expertiseLevel: technique.complexity
      });
    }
  }
  
  async shareSecurityBestPractices(practices: SecurityBestPractice[]): Promise<void> {
    const securityGuide = {
      title: 'Database Security Best Practices',
      sections: practices.map(practice => ({
        title: practice.name,
        content: practice.description,
        implementation: practice.implementation,
        complianceNotes: practice.complianceRequirements
      }))
    };
    
    await this.createCollaborativeDocument(securityGuide);
  }
}
```

## Team Workflow Integration

### VS Code Extension Integration
```typescript
// Integrate Copilot Spaces with VS Code extension
class RedshiftSpacesIntegration {
  private spacesClient: CopilotSpacesClient;
  
  async shareCurrentSchema(): Promise<void> {
    const schema = await this.schemaManager.getCurrentSchema();
    const spaceContent = await this.createSchemaSpaceContent(schema);
    await this.spacesClient.share(spaceContent);
    
    vscode.window.showInformationMessage('Schema shared with team in Copilot Spaces');
  }
  
  async shareOptimizedQuery(query: string, optimization: QueryOptimization): Promise<void> {
    const queryContent = {
      title: `Optimized Query: ${optimization.name}`,
      originalQuery: query,
      optimizedQuery: optimization.optimizedQuery,
      improvements: optimization.improvements,
      performanceGains: optimization.performanceMetrics
    };
    
    await this.spacesClient.share(queryContent);
  }
  
  async collaborateOnTroubleshooting(issue: DatabaseIssue): Promise<CollaborativeSession> {
    return await this.spacesClient.startCollaboration({
      type: 'troubleshooting',
      issue: issue,
      expertiseNeeded: this.determineRequiredExpertise(issue),
      context: await this.gatherTroubleshootingContext(issue)
    });
  }
}
```

### Command Integration
```typescript
// VS Code commands for Spaces integration
export class ShareSchemaCommand extends BaseCommand {
  readonly metadata: CommandMetadata = {
    id: 'redshift.shareSchema',
    title: 'Share Schema with Team',
    description: 'Share current database schema in Copilot Spaces',
    category: 'copilot'
  };
  
  async execute(context?: CommandContext): Promise<CommandResult> {
    try {
      const schema = await this.connectionManager.getCurrentSchema();
      await this.spacesIntegration.shareCurrentSchema();
      
      return {
        success: true,
        message: 'Schema successfully shared with team',
        data: { sharedAt: new Date().toISOString() }
      };
    } catch (error) {
      return this.handleError(error, 'Failed to share schema');
    }
  }
}

export class CollaborateOnQueryCommand extends BaseCommand {
  readonly metadata: CommandMetadata = {
    id: 'redshift.collaborateQuery',
    title: 'Collaborate on Query',
    description: 'Start collaborative query optimization session',
    category: 'copilot'
  };
  
  async execute(context?: CommandContext): Promise<CommandResult> {
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor || activeEditor.document.languageId !== 'sql') {
      return {
        success: false,
        message: 'Please open a SQL file to collaborate on'
      };
    }
    
    const query = activeEditor.document.getText();
    const session = await this.spacesIntegration.collaborateOnQuery(query);
    
    return {
      success: true,
      message: `Collaboration session started: ${session.sessionId}`,
      data: { sessionUrl: session.url }
    };
  }
}
```

## Best Practices for Team Collaboration

### Content Sharing Guidelines
1. **Schema Documentation**: Always include business context and performance notes
2. **Query Sharing**: Provide execution context and optimization goals
3. **Security Patterns**: Include compliance requirements and implementation details
4. **Troubleshooting**: Share complete error context and attempted solutions

### Collaboration Etiquette
1. **Clear Titles**: Use descriptive titles for shared content
2. **Proper Tagging**: Tag content appropriately for easy discovery
3. **Context Rich**: Always provide sufficient context for team understanding
4. **Timely Response**: Respond to collaboration requests promptly
5. **Knowledge Attribution**: Credit team members for contributions

### Quality Standards
1. **Code Review**: All shared queries should be reviewed before production use
2. **Security Review**: Security-related content requires expert validation
3. **Performance Testing**: Optimization claims should be backed by metrics
4. **Documentation**: All shared patterns should include proper documentation

## Implementation Roadmap

### Phase 1: Basic Integration
- [ ] Set up Copilot Spaces client integration
- [ ] Implement schema sharing functionality
- [ ] Create basic query collaboration features
- [ ] Add VS Code commands for Spaces interaction

### Phase 2: Enhanced Collaboration
- [ ] Implement collaborative optimization sessions
- [ ] Add real-time query review capabilities
- [ ] Create knowledge sharing workflows
- [ ] Integrate with existing audit logging

### Phase 3: Advanced Features
- [ ] AI-powered expertise matching
- [ ] Automated security pattern validation
- [ ] Performance benchmarking collaboration
- [ ] Integration with external tools

### Phase 4: Analytics & Optimization
- [ ] Collaboration analytics and insights
- [ ] Knowledge base optimization
- [ ] Team productivity metrics
- [ ] Automated best practice suggestions

## Security Considerations

### Data Protection
- **Schema Masking**: Sensitive schema details should be masked when sharing
- **Access Controls**: Implement proper access controls for different content types
- **Audit Logging**: Log all collaboration activities for compliance
- **Data Retention**: Follow data retention policies for shared content

### Compliance Requirements
- **GDPR Compliance**: Ensure personal data handling follows GDPR requirements
- **SOX Compliance**: Financial data sharing must meet SOX requirements
- **Internal Policies**: Follow organizational data sharing policies
- **External Sharing**: Restrict external sharing based on content sensitivity

---

**Implementation Status**: Framework ready for Copilot Spaces integration
**Next Steps**: Begin with Phase 1 implementation focusing on basic schema and query sharing
