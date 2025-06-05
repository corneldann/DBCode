/**
 * Error Handling Utilities
 * Provides standardized error handling, analysis, and user-friendly message generation
 */

import * as vscode from 'vscode';

export interface ErrorContext {
    operation: string;
    component: string;
    connectionProfile?: string;
    query?: string;
    timestamp: Date;
    userAction?: string;
}

export interface ErrorAnalysis {
    category: 'connection' | 'authentication' | 'query' | 'configuration' | 'network' | 'unknown';
    severity: 'low' | 'medium' | 'high' | 'critical';
    userMessage: string;
    technicalDetails: string;
    suggestedActions: string[];
    retryable: boolean;
    documentationLink?: string;
}

export class ErrorUtils {
    
    /**
     * Analyze an error and provide user-friendly information
     */
    static analyzeError(error: Error | any, context: ErrorContext): ErrorAnalysis {
        const errorMessage = error?.message || String(error);
        const errorStack = error?.stack || '';
        
        // Connection errors
        if (this.isConnectionError(errorMessage, errorStack)) {
            return this.createConnectionErrorAnalysis(errorMessage, context);
        }
        
        // Authentication errors
        if (this.isAuthenticationError(errorMessage, errorStack)) {
            return this.createAuthenticationErrorAnalysis(errorMessage, context);
        }
        
        // Query errors
        if (this.isQueryError(errorMessage, errorStack)) {
            return this.createQueryErrorAnalysis(errorMessage, context);
        }
        
        // Configuration errors
        if (this.isConfigurationError(errorMessage, errorStack)) {
            return this.createConfigurationErrorAnalysis(errorMessage, context);
        }
        
        // Network errors
        if (this.isNetworkError(errorMessage, errorStack)) {
            return this.createNetworkErrorAnalysis(errorMessage, context);
        }
        
        // Unknown errors
        return this.createUnknownErrorAnalysis(errorMessage, context);
    }
    
    /**
     * Format error for display to user
     */
    static formatErrorForUser(analysis: ErrorAnalysis): string {
        let message = `**${analysis.userMessage}**\n\n`;
        
        if (analysis.suggestedActions.length > 0) {
            message += '**Suggested Actions:**\n';
            analysis.suggestedActions.forEach((action, index) => {
                message += `${index + 1}. ${action}\n`;
            });
            message += '\n';
        }
        
        if (analysis.documentationLink) {
            message += `📚 [View Documentation](${analysis.documentationLink})\n\n`;
        }
        
        if (analysis.retryable) {
            message += '🔄 This operation can be retried after addressing the issues above.\n';
        }
        
        return message;
    }
    
    /**
     * Create standardized error for logging
     */
    static createStandardError(
        message: string, 
        code: string, 
        category: string,
        context?: ErrorContext
    ): Error {
        const error = new Error(message);
        (error as any).code = code;
        (error as any).category = category;
        (error as any).context = context;
        (error as any).timestamp = new Date();
        return error;
    }
    
    /**
     * Check if error is retryable
     */
    static isRetryableError(error: Error | any): boolean {
        const errorMessage = error?.message || String(error);
        const retryablePatterns = [
            /timeout/i,
            /network/i,
            /connection reset/i,
            /temporary/i,
            /throttle/i,
            /rate limit/i
        ];
        
        return retryablePatterns.some(pattern => pattern.test(errorMessage));
    }
    
    /**
     * Sanitize error message for logging (remove sensitive data)
     */
    static sanitizeErrorForLogging(error: Error | any): any {
        const sanitized = {
            message: error?.message || String(error),
            code: error?.code,
            category: error?.category,
            timestamp: error?.timestamp || new Date(),
            stack: error?.stack ? this.sanitizeStackTrace(error.stack) : undefined
        };
        
        // Remove sensitive patterns
        if (sanitized.message) {
            sanitized.message = this.removeSensitiveData(sanitized.message);
        }
        
        return sanitized;
    }
    
    // Private helper methods
    private static isConnectionError(message: string, stack: string): boolean {
        const patterns = [
            /connection/i,
            /refused/i,
            /unreachable/i,
            /host not found/i,
            /jdbc/i,
            /driver/i
        ];
        return patterns.some(pattern => pattern.test(message) || pattern.test(stack));
    }
    
    private static isAuthenticationError(message: string, stack: string): boolean {
        const patterns = [
            /auth/i,
            /unauthorized/i,
            /forbidden/i,
            /oauth/i,
            /token/i,
            /credential/i,
            /permission/i
        ];
        return patterns.some(pattern => pattern.test(message) || pattern.test(stack));
    }
    
    private static isQueryError(message: string, stack: string): boolean {
        const patterns = [
            /syntax error/i,
            /invalid query/i,
            /sql/i,
            /column.*not found/i,
            /table.*not exist/i,
            /query execution/i
        ];
        return patterns.some(pattern => pattern.test(message) || pattern.test(stack));
    }
    
    private static isConfigurationError(message: string, stack: string): boolean {
        const patterns = [
            /configuration/i,
            /setting/i,
            /invalid.*parameter/i,
            /missing.*config/i,
            /workspace/i
        ];
        return patterns.some(pattern => pattern.test(message) || pattern.test(stack));
    }
    
    private static isNetworkError(message: string, stack: string): boolean {
        const patterns = [
            /network/i,
            /timeout/i,
            /dns/i,
            /resolve/i,
            /enotfound/i,
            /econnreset/i
        ];
        return patterns.some(pattern => pattern.test(message) || pattern.test(stack));
    }
    
    private static createConnectionErrorAnalysis(message: string, context: ErrorContext): ErrorAnalysis {
        return {
            category: 'connection',
            severity: 'high',
            userMessage: 'Failed to connect to Redshift cluster',
            technicalDetails: message,
            suggestedActions: [
                'Verify the cluster endpoint and port are correct',
                'Check if the cluster is running and accessible',
                'Ensure your network allows connections to port 5439',
                'Verify JDBC driver installation'
            ],
            retryable: true,
            documentationLink: 'https://docs.aws.amazon.com/redshift/latest/mgmt/connecting-to-cluster.html'
        };
    }
    
    private static createAuthenticationErrorAnalysis(message: string, context: ErrorContext): ErrorAnalysis {
        return {
            category: 'authentication',
            severity: 'high',
            userMessage: 'Authentication failed',
            technicalDetails: message,
            suggestedActions: [
                'Verify your Azure AD credentials are correct',
                'Check if your account has access to the Redshift cluster',
                'Try refreshing your authentication token',
                'Ensure OAuth configuration is correct'
            ],
            retryable: true,
            documentationLink: 'https://docs.aws.amazon.com/redshift/latest/mgmt/redshift-iam-authentication-access-control.html'
        };
    }
    
    private static createQueryErrorAnalysis(message: string, context: ErrorContext): ErrorAnalysis {
        return {
            category: 'query',
            severity: 'medium',
            userMessage: 'SQL query execution failed',
            technicalDetails: message,
            suggestedActions: [
                'Check your SQL syntax',
                'Verify table and column names exist',
                'Ensure you have permissions for the requested operation',
                'Try breaking complex queries into smaller parts'
            ],
            retryable: false
        };
    }
    
    private static createConfigurationErrorAnalysis(message: string, context: ErrorContext): ErrorAnalysis {
        return {
            category: 'configuration',
            severity: 'medium',
            userMessage: 'Configuration error detected',
            technicalDetails: message,
            suggestedActions: [
                'Check VS Code settings for Redshift extension',
                'Verify all required configuration parameters are set',
                'Reset to default settings if needed',
                'Restart VS Code after configuration changes'
            ],
            retryable: true
        };
    }
    
    private static createNetworkErrorAnalysis(message: string, context: ErrorContext): ErrorAnalysis {
        return {
            category: 'network',
            severity: 'high',
            userMessage: 'Network connectivity issue',
            technicalDetails: message,
            suggestedActions: [
                'Check your internet connection',
                'Verify firewall settings allow connections',
                'Try connecting from a different network',
                'Contact your network administrator if the issue persists'
            ],
            retryable: true
        };
    }
    
    private static createUnknownErrorAnalysis(message: string, context: ErrorContext): ErrorAnalysis {
        return {
            category: 'unknown',
            severity: 'medium',
            userMessage: 'An unexpected error occurred',
            technicalDetails: message,
            suggestedActions: [
                'Try the operation again',
                'Restart VS Code if the issue persists',
                'Check the output panel for more details',
                'Report this issue if it continues'
            ],
            retryable: true
        };
    }
    
    private static removeSensitiveData(message: string): string {
        // Remove potential passwords, tokens, and other sensitive data
        return message
            .replace(/password[=:]\s*[^\s,}]+/gi, 'password=***')
            .replace(/token[=:]\s*[^\s,}]+/gi, 'token=***')
            .replace(/secret[=:]\s*[^\s,}]+/gi, 'secret=***')
            .replace(/key[=:]\s*[^\s,}]+/gi, 'key=***')
            .replace(/authorization:\s*bearer\s+[^\s,}]+/gi, 'authorization: bearer ***');
    }
    
    private static sanitizeStackTrace(stack: string): string {
        // Remove file paths that might contain sensitive information
        return stack.replace(/[A-Z]:\\[^\\:\n]+/g, '[PATH]')
                   .replace(/\/[^\/:\n]+/g, '[PATH]');
    }
}

/**
 * Global error handler for the extension
 */
export class GlobalErrorHandler {
    private static instance: GlobalErrorHandler;
    private context: vscode.ExtensionContext;
    
    constructor(context: vscode.ExtensionContext) {
        this.context = context;
    }
    
    static getInstance(context?: vscode.ExtensionContext): GlobalErrorHandler {
        if (!GlobalErrorHandler.instance && context) {
            GlobalErrorHandler.instance = new GlobalErrorHandler(context);
        }
        return GlobalErrorHandler.instance;
    }
    
    /**
     * Handle unhandled errors
     */
    handleError(error: Error | any, context: ErrorContext): void {
        const analysis = ErrorUtils.analyzeError(error, context);
        const sanitizedError = ErrorUtils.sanitizeErrorForLogging(error);
        
        // Log to output channel
        this.logError(sanitizedError, analysis, context);
        
        // Show user-friendly message
        this.showUserError(analysis);
    }
    
    private logError(error: any, analysis: ErrorAnalysis, context: ErrorContext): void {
        const logEntry = {
            timestamp: new Date().toISOString(),
            operation: context.operation,
            component: context.component,
            category: analysis.category,
            severity: analysis.severity,
            error: error,
            context: {
                connectionProfile: context.connectionProfile,
                userAction: context.userAction
            }
        };
        
        console.error('Redshift Extension Error:', JSON.stringify(logEntry, null, 2));
    }
    
    private showUserError(analysis: ErrorAnalysis): void {
        const message = ErrorUtils.formatErrorForUser(analysis);
        
        switch (analysis.severity) {
            case 'critical':
            case 'high':
                vscode.window.showErrorMessage(analysis.userMessage, 'View Details')
                    .then(selection => {
                        if (selection === 'View Details') {
                            this.showDetailedError(analysis);
                        }
                    });
                break;
            case 'medium':
                vscode.window.showWarningMessage(analysis.userMessage);
                break;
            case 'low':
                vscode.window.showInformationMessage(analysis.userMessage);
                break;
        }
    }
    
    private showDetailedError(analysis: ErrorAnalysis): void {
        const message = ErrorUtils.formatErrorForUser(analysis);
        vscode.window.showInformationMessage(message, { modal: true });
    }
}