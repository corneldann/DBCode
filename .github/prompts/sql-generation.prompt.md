---
mode: 'ask'
description: 'Generate optimized SQL queries for Amazon Redshift database operations'
---

# SQL Query Generation Template

**📖 Guidelines**: Follows [VS Code Copilot Customization Best Practices](https://code.visualstudio.com/docs/copilot/copilot-customization#_prompt-files-experimental) for AI-assisted SQL generation.

**🔗 Apply Patterns From**:
- [Database Patterns](../instructions/database-patterns.instructions.md)
- [Security Patterns](../instructions/security-patterns.instructions.md)

Generate a SQL query for Amazon Redshift based on the following requirements:

## Context
- Database: Amazon Redshift
- Extension: VS Code Redshift Copilot Tool
- Target Schema: ${input:schema:public}
- Query Type: ${input:queryType:SELECT}

## Requirements
${input:requirements:Describe what the query should accomplish}

## Guidelines
- Use Redshift-specific SQL syntax and functions
- Optimize for Redshift columnar storage
- Include appropriate indexes and distribution keys hints
- Follow enterprise SQL best practices
- Add comments explaining complex logic

## Schema Context
Please reference the current schema information available through the @redshift chat participant or use #schema-explorer.ts for schema details.

## Output Format
Provide:
1. The optimized SQL query
2. Brief explanation of the query logic
3. Performance considerations for Redshift
4. Suggested indexes or optimizations if applicable

## Example Usage
Use this template when you need to generate SQL queries that are optimized for Amazon Redshift's columnar architecture and distributed processing.
