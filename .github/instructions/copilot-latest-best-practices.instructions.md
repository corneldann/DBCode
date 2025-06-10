---
applyTo: "src/**/*.{ts,js}"
description: "Latest GitHub Copilot best practices and official guidelines from docs.github.com/en/copilot/using-github-copilot"
---

# Latest GitHub Copilot Best Practices (June 2025)

**Reference**: Based on [GitHub Copilot Official Documentation](https://docs.github.com/en/copilot/using-github-copilot) - June 2025 Update

## 🆕 **New Features to Consider**

### 1. AI Model Selection
The documentation mentions multiple AI models now available:
- **OpenAI GPT-4.1** - Enhanced reasoning capabilities
- **OpenAI o3** - Advanced reasoning model  
- **OpenAI o4-mini** - Efficient lightweight model
- **Claude in Copilot Chat** - Alternative model provider
- **Gemini in Copilot Chat** - Google's AI model

**Recommendation**: Update your language model selection to leverage newer models:

```typescript
// Enhanced model selection in chat participant
const models = await vscode.lm.selectChatModels({ 
    vendor: 'copilot', 
    family: 'gpt-4o' // Consider upgrading to newer models
});

// Add model preference configuration
const preferredModel = vscode.workspace.getConfiguration('redshift').get('preferredAIModel', 'gpt-4o');
```

### 2. Prompt Engineering Best Practices
The documentation emphasizes improved prompt engineering:

**Current vs. Recommended**:
```typescript
// CURRENT (Good)
const messages = [
    vscode.LanguageModelChatMessage.User(`You are a helpful assistant for Amazon Redshift database operations.`)
];

// ENHANCED (Better)
const messages = [
    vscode.LanguageModelChatMessage.User(`You are an expert Amazon Redshift database assistant with the following capabilities:

CONTEXT: User is working with enterprise Redshift cluster with OAuth authentication
TOOLS AVAILABLE: Connection testing, SQL execution, schema exploration, query optimization
SESSION STATE: ${JSON.stringify(this.connectionSession)}

RESPONSE GUIDELINES:
- Provide specific SQL examples for Redshift syntax
- Include performance optimization suggestions
- Reference AWS Redshift best practices
- Offer security-conscious recommendations

User Request: ${prompt}`)
];
```

### 3. Enhanced Tool Descriptions
The documentation suggests more detailed tool descriptions for better AI selection:

```typescript
// ENHANCED tool description
readonly description = `Advanced Amazon Redshift database tool providing:
• OAuth/SSO authentication with Azure AD integration
• SQL query execution with performance monitoring
• Schema exploration and metadata discovery
• Query optimization and explain plan analysis
• Connection health monitoring and diagnostics
• Enterprise security compliance features

Supports both direct SQL execution and natural language query generation for AWS Redshift clusters.`;

// More specific tags
readonly tags = [
    'database', 'sql', 'redshift', 'aws', 'query', 'oauth', 
    'azure-ad', 'enterprise', 'analytics', 'data-warehouse',
    'performance', 'optimization', 'schema', 'metadata'
] as const;
```

### 4. Copilot Spaces Integration
New feature for organizing context and sharing:

**Recommendation**: Add support for Copilot Spaces in your documentation:

```markdown
## Using with Copilot Spaces

Create a dedicated Redshift workspace for your team:
1. Open Copilot Spaces in GitHub
2. Create new space: "Redshift Database Operations"
3. Add your connection profiles and common queries
4. Share with team members for collaborative database work
```

### 5. Code Review Integration
The documentation shows new automated code review features:

**Implementation Suggestion**:
```typescript
// Add to your copilot commands
export class ReviewRedshiftQueryCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.reviewQuery',
        title: 'Review SQL Query with Copilot',
        description: 'Use Copilot to review and optimize SQL queries',
        category: 'copilot'
    };
    
    async execute(context?: CommandContext): Promise<CommandResult> {
        // Integrate with Copilot code review APIs
        const activeEditor = vscode.window.activeTextEditor;
        if (activeEditor && activeEditor.document.languageId === 'sql') {
            const query = activeEditor.document.getText();
            // Use Copilot to review the query
            const review = await this.requestQueryReview(query);
            // Show review results
        }
    }
}
```

## 🔧 **Technical Implementation Updates**

### 1. Enhanced Error Handling with Copilot
```typescript
// Enhanced error handling with AI assistance
private async handleErrorWithCopilot(error: Error, context: string): Promise<string> {
    try {
        const [model] = await vscode.lm.selectChatModels({ vendor: 'copilot' });
        const messages = [
            vscode.LanguageModelChatMessage.User(`
            Analyze this Redshift database error and provide solution:
            
            Context: ${context}
            Error: ${error.message}
            
            Provide:
            1. Root cause analysis
            2. Step-by-step solution
            3. Prevention strategies
            4. Redshift-specific best practices
            `)
        ];
        
        const request = await model.sendRequest(messages, {});
        let response = '';
        for await (const fragment of request.text) {
            response += fragment;
        }
        return response;
    } catch (aiError) {
        return `Error occurred: ${error.message}\n\nFor assistance, try: @redshift help`;
    }
}
```

### 2. Repository Indexing for Better Context
The documentation mentions repository indexing for better context:

**Recommendation**: Add indexing hints in your workspace settings:

```json
// .vscode/settings.json enhancement
{
    "github.copilot.chat.codeGeneration.instructions": [
        {
            "text": "This workspace contains a production Redshift extension with dual Copilot integration"
        },
        {
            "text": "Key files: src/extension.ts (main), src/chat/* (chat participant), src/redshift-language-model-tool.ts (tool)"
        },
        {
            "text": "Use existing patterns for OAuth authentication, JDBC connectivity, and session management"
        }
    ]
}
```

### 3. Multi-Tool Coordination
The documentation shows examples of tools working together:

```typescript
// Enhanced tool coordination
export class RedshiftToolCoordinator {
    static async coordiateWithOtherTools(action: string, context: any): Promise<any> {
        // Check if other database tools are available
        // Coordinate schema sharing between tools
        // Provide unified database context to Copilot
    }
}
```

## 📚 **Documentation Updates Needed**

Based on the official documentation, update these areas:

### 1. README.md Enhancements
Add sections for:
- **Choosing the Right AI Model** - Guide users on model selection
- **Prompt Engineering Tips** - Best practices for getting better results
- **Copilot Spaces Integration** - How to use with team collaboration
- **Code Review Workflow** - Using Copilot for SQL review

### 2. New Instruction Files
Create these additional instruction files:
- `copilot-model-selection.instructions.md`
- `prompt-engineering-patterns.instructions.md`
- `copilot-spaces-integration.instructions.md`

## 🎯 **Priority Implementation Order**

1. **High Priority**: Enhanced prompt engineering and tool descriptions
2. **Medium Priority**: AI model selection configuration
3. **Low Priority**: Copilot Spaces integration and code review features

## ⚠️ **Compatibility Notes**

- All current functionality remains compatible
- New features are additive and backward-compatible
- VS Code Engine requirement: Ensure `^1.85.0` or higher for latest features

---

**Implementation Status**: Ready for enhancement based on latest Copilot capabilities
**Next Steps**: Implement enhanced prompt engineering and tool descriptions first
