/**
 * Error Analysis Utilities for Redshift Chat Participant
 * Provides contextual guidance for common database errors
 */

export class ErrorAnalyzer {

    /**
     * Analyze error messages and provide contextual guidance
     */
    analyzeErrorAndProvideGuidance(errorMessage: string): string {
        const lowercaseError = errorMessage.toLowerCase();
        
        if (lowercaseError.includes('relation') && lowercaseError.includes('does not exist')) {
            return `• **Table/view not found** - Check if the table exists: \`@redshift describe\`
• Try with schema prefix: \`schema_name.table_name\`
• Verify you're connected to the correct database`;
        }
        
        if (lowercaseError.includes('column') && lowercaseError.includes('does not exist')) {
            return `• **Column not found** - List columns: \`@redshift describe table=your_table\`
• Check column name spelling and case
• Verify the column exists in this table`;
        }
        
        if (lowercaseError.includes('permission') || lowercaseError.includes('access')) {
            return `• **Permission denied** - Contact your database administrator
• Verify your user has SELECT permissions
• Check if you're in the correct database/schema`;
        }
        
        if (lowercaseError.includes('syntax') || lowercaseError.includes('parse')) {
            return `• **SQL syntax error** - Check SQL keywords and punctuation
• Try a simpler query first: \`SELECT 1;\`
• Validate parentheses and quotes are balanced`;
        }
        
        if (lowercaseError.includes('timeout') || lowercaseError.includes('connection')) {
            return `• **Connection issue** - Test connection: \`@redshift test\`
• Check network connectivity to Redshift cluster
• Verify cluster is running and accessible`;
        }
        
        if (lowercaseError.includes('authentication') || lowercaseError.includes('oauth')) {
            return `• **Authentication failed** - Refresh OAuth token
• Check Azure AD tenant and client IDs
• Verify OAuth app permissions in Azure portal`;
        }
        
        return `• Review the error message above for specific details
• Try breaking down complex queries into simpler parts
• Check Redshift documentation for SQL syntax`;
    }

    /**
     * Format error response for chat stream
     */
    formatErrorResponse(
        error: unknown, 
        context: string = 'Operation',
        quickFixes: string[] = []
    ): string {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const guidance = this.analyzeErrorAndProvideGuidance(errorMessage);
        
        const defaultQuickFixes = [
            'Check your SQL syntax with a simple query: `SELECT current_user, current_database();`',
            'Verify table/column names exist: `@redshift describe schema=public`',
            'Test connection: `@redshift test`',
            'Get help: `@redshift help`'
        ];
        
        const allQuickFixes = [...quickFixes, ...defaultQuickFixes];
        
        return `❌ **${context} Failed**

**Error:** ${errorMessage}

**💡 Suggested Solutions:**
${guidance}

**🔧 Quick Fixes:**
${allQuickFixes.map(fix => `- ${fix}`).join('\n')}

**📚 Common Issues:**
- **Missing semicolon** - Try adding \`;\" at the end
- **Case sensitivity** - Use lowercase for table/column names  
- **Permissions** - Ensure you have SELECT access to the table
- **Schema** - Try specifying schema: \`schema.table_name\``;
    }
}
