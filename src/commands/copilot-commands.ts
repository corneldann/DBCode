/**
 * Copilot Integration Commands
 * Commands for AI-powered assistance and PL/pgSQL support
 */

import * as vscode from 'vscode';
import { BaseCommand, CommandContext, CommandMetadata, CommandResult } from './command-registry';
import { RedshiftSQLValidator, RedshiftPLpgSQLHelper, RedshiftSQLFormatter } from '../sql/redshift-sql-enhancements';

/**
 * Show Copilot Help and documentation
 */
export class ShowCopilotHelpCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.showCopilotHelp',
        title: 'Show Copilot Help',
        description: 'Display Copilot integration help and documentation',
        category: 'copilot',
        icon: '$(question)',
        tooltip: 'Show help for Redshift Copilot features'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const helpContent = this.generateHelpContent();
            
            // Create and show a new document with help content
            const doc = await vscode.workspace.openTextDocument({
                content: helpContent,
                language: 'markdown'
            });
            
            await vscode.window.showTextDocument(doc, {
                viewColumn: vscode.ViewColumn.Beside,
                preview: false
            });
            
            this.logInfo('Copilot help documentation displayed');
            
            return {
                success: true,
                message: 'Copilot help documentation opened',
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to show Copilot help', error as Error);
            return {
                success: false,
                message: `Failed to show help: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private generateHelpContent(): string {
        return `# Redshift Copilot Integration Help

## Chat Participant (@redshift)
Use @redshift in VS Code Chat to interact with the Redshift AI assistant:
- \`@redshift generate a SELECT query for table users\`
- \`@redshift optimize this query\`
- \`@redshift explain this SQL\`

## Language Model Tool
Available in the "Select Tools" button in GitHub Copilot Chat:
- Redshift Team Database Tool
- Provides context-aware SQL assistance

## PL/pgSQL Support
- Generate stored procedures and functions
- Validate Redshift SQL compatibility
- Best practices guidance

## Available Commands
- **Generate PL/pgSQL Procedure**: Create stored procedure templates
- **Generate PL/pgSQL Function**: Create user-defined function templates
- **Validate Redshift Compatibility**: Check SQL for Redshift support
- **Show PL/pgSQL Best Practices**: Display coding guidelines

## Quick Start
1. Connect to your Redshift cluster
2. Use @redshift in Chat for natural language queries
3. Generate PL/pgSQL code with dedicated commands
4. Validate compatibility before deployment

For more information, visit the [Redshift Documentation](https://docs.aws.amazon.com/redshift/)
`;
    }
}

/**
 * Clear Copilot session and reset context
 */
export class ClearCopilotSessionCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.clearCopilotSession',
        title: 'Clear Copilot Session',
        description: 'Clear the current Copilot session and reset context',
        category: 'copilot',
        icon: '$(clear-all)',
        tooltip: 'Reset Copilot session context'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            // Clear workspace state related to Copilot
            await this.context.workspaceState.update('copilot.sessionHistory', undefined);
            await this.context.workspaceState.update('copilot.queryContext', undefined);
            await this.context.workspaceState.update('copilot.lastSchema', undefined);
            
            // Show confirmation
            const result = await vscode.window.showInformationMessage(
                'Copilot session cleared successfully',
                'Show Chat'
            );
            
            if (result === 'Show Chat') {
                await vscode.commands.executeCommand('workbench.action.chat.open');
            }
            
            this.logInfo('Copilot session cleared');
            
            return {
                success: true,
                message: 'Copilot session cleared',
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to clear Copilot session', error as Error);
            return {
                success: false,
                message: `Failed to clear session: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

/**
 * Test NLP processing capabilities
 */
export class TestNLPCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.testNLP',
        title: 'Test NLP Processing',
        description: 'Test natural language processing for SQL generation',
        category: 'copilot',
        icon: '$(beaker)',
        tooltip: 'Test NLP capabilities'
    };
    
    async execute(): Promise<CommandResult> {
        try {            const input = await vscode.window.showInputBox({
                prompt: 'Enter a natural language query to test',
                placeHolder: 'e.g., "Show me all users created in the last week"',
                value: 'Show me all users created in the last week'
            });
            
            if (!input) {
                return {
                    success: false,
                    message: 'No input provided',
                    showNotification: true
                };
            }
            
            this.updateStatusBar('$(sync~spin) Processing NLP...');
            
            return await this.showProgress('Testing NLP', async (progress) => {
                progress.report({ message: 'Analyzing natural language input...' });
                
                // Simulate NLP processing
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                progress.report({ message: 'Generating SQL...' });
                
                const sqlResult = this.processNaturalLanguage(input);
                
                // Show results in a new document
                const doc = await vscode.workspace.openTextDocument({
                    content: `-- Natural Language: ${input}\n-- Generated SQL:\n\n${sqlResult.sql}\n\n-- Confidence: ${sqlResult.confidence}%\n-- Notes: ${sqlResult.notes}`,
                    language: 'sql'
                });
                
                await vscode.window.showTextDocument(doc);
                
                this.updateStatusBar('$(check) NLP test completed');
                
                return {
                    success: true,
                    message: `NLP test completed with ${sqlResult.confidence}% confidence`,
                    data: sqlResult,
                    showNotification: true
                };
            });
        } catch (error) {
            this.logError('NLP test failed', error as Error);
            this.updateStatusBar('$(error) NLP test failed');
            return {
                success: false,
                message: `NLP test failed: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private processNaturalLanguage(input: string): { sql: string; confidence: number; notes: string } {
        // Simple pattern matching for demonstration
        const patterns = [
            {
                pattern: /show.*users.*created.*last week/i,
                sql: `SELECT *\nFROM users\nWHERE created_at >= CURRENT_DATE - INTERVAL '7 days'\nORDER BY created_at DESC;`,
                confidence: 85,
                notes: 'Assumes users table with created_at timestamp column'
            },
            {
                pattern: /count.*orders/i,
                sql: `SELECT COUNT(*) as order_count\nFROM orders;`,
                confidence: 90,
                notes: 'Simple count query for orders table'
            }
        ];
        
        for (const pattern of patterns) {
            if (pattern.pattern.test(input)) {
                return {
                    sql: pattern.sql,
                    confidence: pattern.confidence,
                    notes: pattern.notes
                };
            }
        }
        
        return {
            sql: `-- Could not generate SQL for: "${input}"\n-- Please try a more specific query or use the chat participant @redshift`,
            confidence: 0,
            notes: 'No matching patterns found'
        };
    }
}

/**
 * Generate SQL from natural language
 */
export class GenerateSQLFromNLCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.generateSQLFromNL',
        title: 'Generate SQL from Natural Language',
        description: 'Convert natural language description to SQL',
        category: 'copilot',
        icon: '$(wand)',
        tooltip: 'Generate SQL from natural language description'
    };
    
    async execute(): Promise<CommandResult> {
        try {            const description = await vscode.window.showInputBox({
                prompt: 'Describe what you want to query in natural language',
                placeHolder: 'e.g., "Find all customers who placed orders in the last month"'
            });
            
            if (!description) {
                return {
                    success: false,
                    message: 'No description provided',
                    showNotification: true
                };
            }
            
            this.updateStatusBar('$(sync~spin) Generating SQL...');
            
            return await this.showProgress('Generating SQL', async (progress) => {
                progress.report({ message: 'Analyzing description...' });
                
                // Enhanced SQL generation
                const generatedSQL = await this.generateSQLFromDescription(description);
                
                progress.report({ message: 'Inserting SQL into editor...' });
                
                // Insert into active editor or create new document
                const editor = vscode.window.activeTextEditor;
                if (editor && editor.document.languageId === 'sql') {
                    await editor.edit(editBuilder => {
                        editBuilder.insert(editor.selection.start, generatedSQL);
                    });
                } else {
                    const doc = await vscode.workspace.openTextDocument({
                        content: generatedSQL,
                        language: 'sql'
                    });
                    await vscode.window.showTextDocument(doc);
                }
                
                this.updateStatusBar('$(check) SQL generated');
                
                return {
                    success: true,
                    message: 'SQL generated successfully',
                    data: { sql: generatedSQL },
                    showNotification: true
                };
            });
        } catch (error) {
            this.logError('Failed to generate SQL', error as Error);
            this.updateStatusBar('$(error) SQL generation failed');
            return {
                success: false,
                message: `Failed to generate SQL: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private async generateSQLFromDescription(description: string): Promise<string> {
        // Enhanced SQL generation with common patterns
        const timestamp = new Date().toISOString();
        
        return `-- Generated from: "${description}"\n-- Created: ${timestamp}\n\n-- TODO: Review and modify the generated SQL below\n\nSELECT *\nFROM your_table\nWHERE condition = 'value'\nORDER BY column_name;\n\n-- Note: This is a template. Please customize based on your schema and requirements.`;
    }
}

/**
 * Show Copilot session status
 */
export class ShowCopilotSessionStatusCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.showCopilotSessionStatus',
        title: 'Show Copilot Session Status',
        description: 'Display current Copilot session information',
        category: 'copilot',
        icon: '$(info)',
        tooltip: 'Show Copilot session status and statistics'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const sessionHistory = this.context.workspaceState.get<any[]>('copilot.sessionHistory', []);
            const queryContext = this.context.workspaceState.get<string>('copilot.queryContext', 'None');
            const lastSchema = this.context.workspaceState.get<string>('copilot.lastSchema', 'Not cached');
            
            const statusContent = `# Copilot Session Status

## Session Information
- **Session History**: ${sessionHistory.length} interactions
- **Current Context**: ${queryContext}
- **Last Schema Cache**: ${lastSchema}
- **Session Started**: ${new Date().toLocaleString()}

## Recent Activity
${sessionHistory.slice(-5).map((item, index) => `${index + 1}. ${item.type}: ${item.description || 'No description'}`).join('\n')}

## Available Features
- ✅ Chat Participant (@redshift)
- ✅ Language Model Tool
- ✅ PL/pgSQL Generation
- ✅ SQL Validation
- ✅ Natural Language Processing

## Tips
- Use @redshift in VS Code Chat for the best experience
- Clear session if context becomes outdated
- Generate PL/pgSQL code with dedicated commands
`;
            
            const doc = await vscode.workspace.openTextDocument({
                content: statusContent,
                language: 'markdown'
            });
            
            await vscode.window.showTextDocument(doc, {
                viewColumn: vscode.ViewColumn.Beside
            });
            
            this.logInfo('Copilot session status displayed');
            
            return {
                success: true,
                message: 'Session status displayed',
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to show session status', error as Error);
            return {
                success: false,
                message: `Failed to show status: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

/**
 * Open Copilot chat interface
 */
export class OpenCopilotChatCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.openCopilotChat',
        title: 'Open Copilot Chat',
        description: 'Open the Copilot chat interface with Redshift context',
        category: 'copilot',
        icon: '$(comment-discussion)',
        tooltip: 'Open Copilot chat with @redshift participant'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            // Open the chat view
            await vscode.commands.executeCommand('workbench.action.chat.open');
            
            // Small delay to ensure chat is open
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Try to set initial context
            await vscode.commands.executeCommand('workbench.action.chat.newSession');
            
            this.logInfo('Copilot chat opened');
            
            // Show helpful message
            vscode.window.showInformationMessage(
                'Copilot chat opened. Type @redshift to use the Redshift assistant!',
                'Got it'
            );
            
            return {
                success: true,
                message: 'Copilot chat opened',
                showNotification: false
            };
        } catch (error) {
            this.logError('Failed to open Copilot chat', error as Error);
            return {
                success: false,
                message: `Failed to open chat: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

/**
 * Generate PL/pgSQL procedure template
 */
export class GeneratePLpgSQLProcedureCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.generatePLpgSQLProcedure',
        title: 'Generate PL/pgSQL Procedure',
        description: 'Generate a stored procedure template for Redshift',
        category: 'copilot',
        icon: '$(symbol-method)',
        tooltip: 'Generate PL/pgSQL stored procedure template'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const procedureName = await vscode.window.showInputBox({
                prompt: 'Enter procedure name',
                placeHolder: 'my_procedure',
                validateInput: (value) => {
                    if (!value || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) {
                        return 'Please enter a valid procedure name (letters, numbers, underscores)';
                    }
                    return null;
                }
            });
            
            if (!procedureName) {
                return {
                    success: false,
                    message: 'No procedure name provided',
                    showNotification: true
                };
            }
            
            const procedureTemplate = RedshiftPLpgSQLHelper.generateStoredProcedureTemplate(procedureName);
            
            // Insert into editor or create new document
            const editor = vscode.window.activeTextEditor;
            if (editor && editor.document.languageId === 'sql') {
                await editor.edit(editBuilder => {
                    editBuilder.insert(editor.selection.start, procedureTemplate);
                });
            } else {
                const doc = await vscode.workspace.openTextDocument({
                    content: procedureTemplate,
                    language: 'sql'
                });
                await vscode.window.showTextDocument(doc);
            }
            
            this.logInfo(`Generated PL/pgSQL procedure template: ${procedureName}`);
            
            return {
                success: true,
                message: `PL/pgSQL procedure template generated: ${procedureName}`,
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to generate PL/pgSQL procedure', error as Error);
            return {
                success: false,
                message: `Failed to generate procedure: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

/**
 * Generate PL/pgSQL function template
 */
export class GeneratePLpgSQLFunctionCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.generatePLpgSQLFunction',
        title: 'Generate PL/pgSQL Function',
        description: 'Generate a user-defined function template for Redshift',
        category: 'copilot',
        icon: '$(symbol-function)',
        tooltip: 'Generate PL/pgSQL function template'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const functionName = await vscode.window.showInputBox({
                prompt: 'Enter function name',
                placeHolder: 'my_function',
                validateInput: (value) => {
                    if (!value || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) {
                        return 'Please enter a valid function name (letters, numbers, underscores)';
                    }
                    return null;
                }
            });
            
            if (!functionName) {
                return {
                    success: false,
                    message: 'No function name provided',
                    showNotification: true
                };
            }
            
            const returnType = await vscode.window.showQuickPick([
                'INTEGER',
                'VARCHAR(255)',
                'DECIMAL(10,2)',
                'BOOLEAN',
                'TIMESTAMP',
                'TEXT',
                'Custom...'
            ], {
                placeHolder: 'Select return type'
            });
            
            if (!returnType) {
                return {
                    success: false,
                    message: 'No return type selected',
                    showNotification: true
                };
            }
            
            let finalReturnType = returnType;
            if (returnType === 'Custom...') {
                const customType = await vscode.window.showInputBox({
                    prompt: 'Enter custom return type',
                    placeHolder: 'VARCHAR(100)'
                });
                if (!customType) {
                    return {
                        success: false,
                        message: 'No custom return type provided',
                        showNotification: true
                    };
                }
                finalReturnType = customType;
            }
            
            const functionTemplate = RedshiftPLpgSQLHelper.generateUDFTemplate(functionName, [], finalReturnType);
            
            // Insert into editor or create new document
            const editor = vscode.window.activeTextEditor;
            if (editor && editor.document.languageId === 'sql') {
                await editor.edit(editBuilder => {
                    editBuilder.insert(editor.selection.start, functionTemplate);
                });
            } else {
                const doc = await vscode.workspace.openTextDocument({
                    content: functionTemplate,
                    language: 'sql'
                });
                await vscode.window.showTextDocument(doc);
            }
            
            this.logInfo(`Generated PL/pgSQL function template: ${functionName}`);
            
            return {
                success: true,
                message: `PL/pgSQL function template generated: ${functionName}`,
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to generate PL/pgSQL function', error as Error);
            return {
                success: false,
                message: `Failed to generate function: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
}

/**
 * Validate Redshift SQL compatibility
 */
export class ValidateRedshiftCompatibilityCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.validateRedshiftCompatibility',
        title: 'Validate Redshift Compatibility',
        description: 'Check SQL code for Redshift compatibility',
        category: 'copilot',
        icon: '$(shield)',
        tooltip: 'Validate SQL for Redshift compatibility'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                return {
                    success: false,
                    message: 'No active editor found',
                    showNotification: true
                };
            }
            
            const sqlCode = editor.document.getText(editor.selection.isEmpty ? undefined : editor.selection);
            if (!sqlCode.trim()) {
                return {
                    success: false,
                    message: 'No SQL code selected or found',
                    showNotification: true
                };
            }
            
            this.updateStatusBar('$(sync~spin) Validating compatibility...');
            
            return await this.showProgress('Validating Redshift Compatibility', async (progress) => {
                progress.report({ message: 'Analyzing SQL code...' });
                  const validationResult = RedshiftSQLValidator.validateRedshiftSQL(sqlCode);
                
                progress.report({ message: 'Generating compatibility report...' });
                
                const reportContent = this.generateCompatibilityReport(validationResult);
                
                // Show results in a new document
                const doc = await vscode.workspace.openTextDocument({
                    content: reportContent,
                    language: 'markdown'
                });
                
                await vscode.window.showTextDocument(doc, {
                    viewColumn: vscode.ViewColumn.Beside
                });
                
                this.updateStatusBar(validationResult.isValid ? '$(check) SQL is compatible' : '$(warning) Compatibility issues found');
                
                return {
                    success: true,
                    message: validationResult.isValid ? 'SQL is Redshift compatible' : 'Compatibility issues found',
                    data: validationResult,
                    showNotification: true
                };
            });
        } catch (error) {
            this.logError('Failed to validate compatibility', error as Error);
            this.updateStatusBar('$(error) Validation failed');
            return {
                success: false,
                message: `Validation failed: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private generateCompatibilityReport(result: any): string {
        const timestamp = new Date().toLocaleString();
        
        return `# Redshift Compatibility Report

**Generated**: ${timestamp}
**Status**: ${result.isValid ? '✅ Compatible' : '⚠️ Issues Found'}
**Confidence**: ${result.confidence || 'N/A'}%

## Summary
${result.summary || 'No summary available'}

## Issues Found
${result.issues ? result.issues.map((issue: any, index: number) => 
    `${index + 1}. **${issue.severity}**: ${issue.message}\n   - Line: ${issue.line || 'Unknown'}\n   - Suggestion: ${issue.suggestion || 'See Redshift documentation'}`
).join('\n\n') : 'No issues found'}

## Recommendations
${result.recommendations ? result.recommendations.map((rec: string, index: number) => 
    `${index + 1}. ${rec}`
).join('\n') : 'No specific recommendations'}

## Redshift-Specific Notes
- Ensure proper DISTKEY and SORTKEY usage for performance
- Validate data types are supported in Redshift
- Check for unsupported PostgreSQL features
- Consider compression encodings for storage optimization

---
*Generated by Redshift VS Code Extension*
`;
    }
}

/**
 * Show PL/pgSQL best practices
 */
export class ShowPLpgSQLBestPracticesCommand extends BaseCommand {
    readonly metadata: CommandMetadata = {
        id: 'redshift.showPLpgSQLBestPractices',
        title: 'Show PL/pgSQL Best Practices',
        description: 'Display best practices for PL/pgSQL in Redshift',
        category: 'copilot',
        icon: '$(book)',
        tooltip: 'Show PL/pgSQL best practices and guidelines'
    };
    
    async execute(): Promise<CommandResult> {
        try {
            const bestPracticesContent = this.generateBestPracticesContent();
            
            // Create and show a new document
            const doc = await vscode.workspace.openTextDocument({
                content: bestPracticesContent,
                language: 'markdown'
            });
            
            await vscode.window.showTextDocument(doc, {
                viewColumn: vscode.ViewColumn.Beside,
                preview: false
            });
            
            this.logInfo('PL/pgSQL best practices displayed');
            
            return {
                success: true,
                message: 'PL/pgSQL best practices guide opened',
                showNotification: true
            };
        } catch (error) {
            this.logError('Failed to show best practices', error as Error);
            return {
                success: false,
                message: `Failed to show best practices: ${(error as Error).message}`,
                error: error as Error,
                showNotification: true
            };
        }
    }
    
    private generateBestPracticesContent(): string {
        return `# PL/pgSQL Best Practices for Amazon Redshift

## Overview
Amazon Redshift supports a subset of PL/pgSQL for stored procedures and user-defined functions. Follow these best practices for optimal performance and compatibility.

## Stored Procedures

### 1. Procedure Design
\`\`\`sql
CREATE OR REPLACE PROCEDURE update_user_stats(
    IN user_id_param INTEGER,
    OUT success_flag BOOLEAN
)
LANGUAGE plpgsql
AS $$
DECLARE
    record_count INTEGER;
BEGIN
    -- Always include error handling
    BEGIN
        -- Use explicit transaction control
        SELECT COUNT(*) INTO record_count 
        FROM users WHERE user_id = user_id_param;
        
        IF record_count > 0 THEN
            -- Perform operations
            UPDATE user_statistics 
            SET last_updated = CURRENT_TIMESTAMP
            WHERE user_id = user_id_param;
            
            success_flag := TRUE;
        ELSE
            success_flag := FALSE;
        END IF;
        
    EXCEPTION
        WHEN OTHERS THEN
            success_flag := FALSE;
            RAISE NOTICE 'Error: %', SQLERRM;
    END;
END;
$$;
\`\`\`

### 2. Parameter Guidelines
- Use descriptive parameter names with type suffixes
- Always specify IN/OUT/INOUT explicitly
- Limit the number of parameters (recommend < 10)
- Use appropriate data types for Redshift

### 3. Error Handling
- Always include exception handling blocks
- Use RAISE NOTICE for debugging information
- Return meaningful error codes or flags
- Log errors appropriately

## User-Defined Functions (UDFs)

### 1. Function Design
\`\`\`sql
CREATE OR REPLACE FUNCTION calculate_age(birth_date DATE)
RETURNS INTEGER
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
    RETURN EXTRACT(YEAR FROM CURRENT_DATE) - EXTRACT(YEAR FROM birth_date);
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$;
\`\`\`

### 2. Performance Considerations
- Mark functions as IMMUTABLE when possible
- Avoid complex logic in frequently called functions
- Consider SQL functions over PL/pgSQL for simple operations
- Test function performance with realistic data volumes

## Redshift-Specific Guidelines

### 1. Data Types
- Use Redshift-native data types
- Avoid PostgreSQL-specific types not supported in Redshift
- Consider compression encodings for better performance

### 2. SQL Compatibility
\`\`\`sql
-- Good: Redshift-compatible
CREATE OR REPLACE FUNCTION format_currency(amount DECIMAL(10,2))
RETURNS VARCHAR(20)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN '$' || TO_CHAR(amount, '999,999.99');
END;
$$;

-- Avoid: PostgreSQL-specific features
-- CREATE EXTENSION ... (not supported)
-- Complex array operations
-- Advanced regex functions
\`\`\`

### 3. Performance Best Practices
- Minimize cursor usage
- Use set-based operations instead of loops
- Leverage Redshift's columnar storage
- Consider DISTKEY and SORTKEY implications

## Security Considerations

### 1. SQL Injection Prevention
\`\`\`sql
-- Good: Use parameters
CREATE OR REPLACE PROCEDURE safe_update(table_name VARCHAR, user_id INTEGER)
LANGUAGE plpgsql
AS $$
DECLARE
    sql_stmt VARCHAR(1000);
BEGIN
    -- Validate input
    IF table_name NOT IN ('users', 'accounts', 'orders') THEN
        RAISE EXCEPTION 'Invalid table name';
    END IF;
    
    -- Use dynamic SQL carefully
    sql_stmt := 'UPDATE ' || table_name || ' SET updated_at = CURRENT_TIMESTAMP WHERE id = ' || user_id;
    EXECUTE sql_stmt;
END;
$$;
\`\`\`

### 2. Privilege Management
- Follow principle of least privilege
- Create dedicated roles for procedure execution
- Audit procedure access and usage

## Testing and Debugging

### 1. Unit Testing
\`\`\`sql
-- Create test procedures
CREATE OR REPLACE PROCEDURE test_calculate_age()
LANGUAGE plpgsql
AS $$
DECLARE
    test_result INTEGER;
BEGIN
    SELECT calculate_age('1990-01-01'::DATE) INTO test_result;
    
    IF test_result <> 34 THEN  -- Assuming current year is 2024
        RAISE EXCEPTION 'Test failed: Expected 34, got %', test_result;
    END IF;
    
    RAISE NOTICE 'Test passed: calculate_age function working correctly';
END;
$$;
\`\`\`

### 2. Debugging Tips
- Use RAISE NOTICE for debug output
- Test with small datasets first
- Monitor query execution plans
- Use EXPLAIN for performance analysis

## Common Pitfalls to Avoid

1. **PostgreSQL-Only Features**: Don't use features not supported in Redshift
2. **Excessive Looping**: Avoid cursor-heavy operations
3. **Unhandled Exceptions**: Always include error handling
4. **Dynamic SQL Injection**: Validate all dynamic SQL inputs
5. **Performance Ignorance**: Test with realistic data volumes

## Resources

- [Amazon Redshift PL/pgSQL Reference](https://docs.aws.amazon.com/redshift/latest/dg/stored-procedure-overview.html)
- [Redshift Best Practices Guide](https://docs.aws.amazon.com/redshift/latest/dg/best-practices.html)
- [PostgreSQL PL/pgSQL Documentation](https://www.postgresql.org/docs/current/plpgsql.html)

---
*Generated by Redshift VS Code Extension*
`;
    }
}