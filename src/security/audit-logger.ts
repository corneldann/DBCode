/**
 * Audit Logger
 * Provides comprehensive audit logging for database operations and security events
 */

import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export interface AuditEvent {
    id: string;
    timestamp: Date;
    eventType: 'connection' | 'query' | 'authentication' | 'authorization' | 'configuration' | 'error';
    action: string;
    userId: string;
    sessionId?: string;
    connectionProfile?: string;
    resource?: string;
    details: any;
    severity: 'low' | 'medium' | 'high' | 'critical';
    outcome: 'success' | 'failure' | 'warning';
    clientInfo: {
        workspaceName?: string;
        workspacePath?: string;
        extensionVersion: string;
        vscodeVersion: string;
    };
}

export interface AuditConfiguration {
    enabled: boolean;
    logLevel: 'all' | 'security' | 'errors';
    retentionDays: number;
    exportFormat: 'json' | 'csv' | 'syslog';
    sensitiveDataMasking: boolean;
    realTimeAlerts: boolean;
    complianceMode: 'none' | 'soc2' | 'hipaa' | 'gdpr';
}

export class AuditLogger {
    private static readonly STORAGE_KEY = 'redshift.auditLog';
    private static readonly CONFIG_KEY = 'redshift.auditConfig';
      private auditLog: Map<string, AuditEvent> = new Map();
    private config!: AuditConfiguration;
    private sessionId: string;

    constructor(private context: vscode.ExtensionContext) {
        this.sessionId = this.generateSessionId();
        this.loadConfiguration();
        this.loadAuditLog();
        this.startPeriodicCleanup();
        
        // Log extension startup
        this.logEvent({
            eventType: 'configuration',
            action: 'extension_started',
            resource: 'redshift_extension',
            details: {
                sessionId: this.sessionId,
                startupTime: new Date()
            },
            severity: 'low',
            outcome: 'success'
        });
    }

    /**
     * Log an audit event
     */
    async logEvent(event: Omit<AuditEvent, 'id' | 'timestamp' | 'userId' | 'clientInfo'>): Promise<string> {
        if (!this.config.enabled) {
            return '';
        }

        // Check if event should be logged based on configuration
        if (!this.shouldLogEvent(event)) {
            return '';
        }

        const auditEvent: AuditEvent = {
            id: this.generateEventId(),
            timestamp: new Date(),
            userId: process.env.USERNAME || 'unknown',
            sessionId: this.sessionId,
            clientInfo: {
                workspaceName: vscode.workspace.name,
                workspacePath: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath,
                extensionVersion: this.getExtensionVersion(),
                vscodeVersion: vscode.version
            },
            ...event
        };

        // Mask sensitive data if configured
        if (this.config.sensitiveDataMasking) {
            auditEvent.details = this.maskSensitiveData(auditEvent.details);
        }

        // Store the event
        this.auditLog.set(auditEvent.id, auditEvent);
        await this.saveAuditLog();

        // Trigger real-time alerts if configured
        if (this.config.realTimeAlerts && auditEvent.severity === 'critical') {
            await this.triggerSecurityAlert(auditEvent);
        }

        return auditEvent.id;
    }

    /**
     * Log connection event
     */
    async logConnection(
        action: 'attempt' | 'success' | 'failure' | 'disconnect',
        profile: string,
        details?: any
    ): Promise<string> {
        return this.logEvent({
            eventType: 'connection',
            action: `connection_${action}`,
            connectionProfile: profile,
            resource: profile,
            details: {
                profile,
                ...details
            },
            severity: action === 'failure' ? 'high' : 'medium',
            outcome: action === 'success' ? 'success' : action === 'failure' ? 'failure' : 'warning'
        });
    }

    /**
     * Log query execution
     */
    async logQuery(
        sql: string,
        profile: string,
        outcome: 'success' | 'failure',
        executionTime?: number,
        rowCount?: number,
        error?: string
    ): Promise<string> {
        const queryHash = this.hashQuery(sql);
        
        return this.logEvent({
            eventType: 'query',
            action: 'execute_query',
            connectionProfile: profile,
            resource: `query_${queryHash}`,
            details: {
                queryHash,
                sqlPreview: this.config.sensitiveDataMasking ? '[MASKED]' : sql.substring(0, 100),
                executionTime,
                rowCount,
                error: this.config.sensitiveDataMasking && error ? '[MASKED]' : error
            },
            severity: outcome === 'failure' ? 'medium' : 'low',
            outcome
        });
    }

    /**
     * Log authentication event
     */
    async logAuthentication(
        action: 'oauth_start' | 'oauth_success' | 'oauth_failure' | 'token_refresh',
        profile: string,
        details?: any
    ): Promise<string> {
        return this.logEvent({
            eventType: 'authentication',
            action,
            connectionProfile: profile,
            resource: `auth_${profile}`,
            details: {
                profile,
                ...details
            },
            severity: action.includes('failure') ? 'high' : 'medium',
            outcome: action.includes('success') ? 'success' : action.includes('failure') ? 'failure' : 'warning'
        });
    }

    /**
     * Log configuration change
     */
    async logConfigurationChange(
        setting: string,
        oldValue: any,
        newValue: any,
        source: 'user' | 'system' | 'import'
    ): Promise<string> {
        return this.logEvent({
            eventType: 'configuration',
            action: 'setting_changed',
            resource: setting,
            details: {
                setting,
                oldValue: this.config.sensitiveDataMasking ? '[MASKED]' : oldValue,
                newValue: this.config.sensitiveDataMasking ? '[MASKED]' : newValue,
                source
            },
            severity: 'low',
            outcome: 'success'
        });
    }

    /**
     * Get audit events with filtering
     */
    getAuditEvents(filter?: {
        eventType?: string;
        action?: string;
        userId?: string;
        connectionProfile?: string;
        severity?: string;
        outcome?: string;
        dateRange?: {
            start: Date;
            end: Date;
        };
        limit?: number;
    }): AuditEvent[] {
        let events = Array.from(this.auditLog.values());

        if (filter) {
            if (filter.eventType) {
                events = events.filter(e => e.eventType === filter.eventType);
            }
            if (filter.action) {
                events = events.filter(e => e.action === filter.action);
            }
            if (filter.userId) {
                events = events.filter(e => e.userId === filter.userId);
            }
            if (filter.connectionProfile) {
                events = events.filter(e => e.connectionProfile === filter.connectionProfile);
            }
            if (filter.severity) {
                events = events.filter(e => e.severity === filter.severity);
            }
            if (filter.outcome) {
                events = events.filter(e => e.outcome === filter.outcome);
            }
            if (filter.dateRange) {
                events = events.filter(e => 
                    e.timestamp >= filter.dateRange!.start && 
                    e.timestamp <= filter.dateRange!.end
                );
            }
        }

        // Sort by timestamp (newest first)
        events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        // Apply limit
        if (filter?.limit) {
            events = events.slice(0, filter.limit);
        }

        return events;
    }

    /**
     * Export audit log
     */
    async exportAuditLog(
        format: 'json' | 'csv' | 'syslog' = 'json',
        filter?: any
    ): Promise<string> {
        const events = this.getAuditEvents(filter);

        switch (format) {
            case 'json':
                return JSON.stringify(events, null, 2);
                
            case 'csv':
                return this.exportToCSV(events);
                
            case 'syslog':
                return this.exportToSyslog(events);
                
            default:
                throw new Error(`Unsupported export format: ${format}`);
        }
    }

    /**
     * Generate compliance report
     */
    generateComplianceReport(): {
        summary: {
            totalEvents: number;
            securityEvents: number;
            failedOperations: number;
            uniqueUsers: number;
            coveragePeriod: {
                start: Date;
                end: Date;
            };
        };
        securityMetrics: {
            authenticationFailures: number;
            unauthorizedAccess: number;
            dataAccessEvents: number;
            configurationChanges: number;
        };
        riskAssessment: {
            level: 'low' | 'medium' | 'high';
            factors: string[];
            recommendations: string[];
        };
    } {
        const events = Array.from(this.auditLog.values());
        const securityEvents = events.filter(e => 
            e.eventType === 'authentication' || 
            e.eventType === 'authorization' || 
            e.severity === 'high' || 
            e.severity === 'critical'
        );

        const failedOperations = events.filter(e => e.outcome === 'failure');
        const uniqueUsers = new Set(events.map(e => e.userId)).size;

        const timestamps = events.map(e => e.timestamp);
        const coveragePeriod = {
            start: new Date(Math.min(...timestamps.map(t => t.getTime()))),
            end: new Date(Math.max(...timestamps.map(t => t.getTime())))
        };

        // Security metrics
        const authFailures = events.filter(e => 
            e.eventType === 'authentication' && e.outcome === 'failure'
        ).length;

        const unauthorizedAccess = events.filter(e => 
            e.eventType === 'authorization' && e.outcome === 'failure'
        ).length;

        const dataAccessEvents = events.filter(e => 
            e.eventType === 'query' && e.outcome === 'success'
        ).length;

        const configChanges = events.filter(e => 
            e.eventType === 'configuration'
        ).length;

        // Risk assessment
        let riskLevel: 'low' | 'medium' | 'high' = 'low';
        const riskFactors: string[] = [];
        const recommendations: string[] = [];

        if (authFailures > 5) {
            riskLevel = 'medium';
            riskFactors.push('Multiple authentication failures detected');
            recommendations.push('Review and strengthen authentication policies');
        }

        if (unauthorizedAccess > 0) {
            riskLevel = 'high';
            riskFactors.push('Unauthorized access attempts detected');
            recommendations.push('Investigate unauthorized access attempts immediately');
        }

        if (failedOperations.length > events.length * 0.1) {
            if (riskLevel === 'low') {riskLevel = 'medium';}
            riskFactors.push('High failure rate in operations');
            recommendations.push('Review system stability and user training');
        }

        return {
            summary: {
                totalEvents: events.length,
                securityEvents: securityEvents.length,
                failedOperations: failedOperations.length,
                uniqueUsers,
                coveragePeriod
            },
            securityMetrics: {
                authenticationFailures: authFailures,
                unauthorizedAccess,
                dataAccessEvents,
                configurationChanges: configChanges
            },
            riskAssessment: {
                level: riskLevel,
                factors: riskFactors,
                recommendations
            }
        };
    }

    /**
     * Clear audit log
     */
    async clearAuditLog(): Promise<void> {
        // Log the clear operation first
        await this.logEvent({
            eventType: 'configuration',
            action: 'audit_log_cleared',
            resource: 'audit_log',
            details: {
                clearedEvents: this.auditLog.size,
                clearedBy: process.env.USERNAME || 'unknown'
            },
            severity: 'medium',
            outcome: 'success'
        });

        this.auditLog.clear();
        await this.saveAuditLog();
    }

    /**
     * Load configuration
     */
    private loadConfiguration(): void {
        const config = vscode.workspace.getConfiguration('redshift.audit');
        this.config = {
            enabled: config.get('enabled', true),
            logLevel: config.get('logLevel', 'all'),
            retentionDays: config.get('retentionDays', 90),
            exportFormat: config.get('exportFormat', 'json'),
            sensitiveDataMasking: config.get('sensitiveDataMasking', true),
            realTimeAlerts: config.get('realTimeAlerts', false),
            complianceMode: config.get('complianceMode', 'none')
        };
    }

    /**
     * Load audit log from storage
     */
    private async loadAuditLog(): Promise<void> {
        try {
            const storedLog = await this.context.globalState.get<AuditEvent[]>(
                AuditLogger.STORAGE_KEY, 
                []
            );
            
            this.auditLog.clear();
            storedLog.forEach(event => {
                // Convert timestamp string back to Date if needed
                if (typeof event.timestamp === 'string') {
                    event.timestamp = new Date(event.timestamp);
                }
                this.auditLog.set(event.id, event);
            });
        } catch (error) {
            console.error('Failed to load audit log:', error);
        }
    }

    /**
     * Save audit log to storage
     */
    private async saveAuditLog(): Promise<void> {
        try {
            const logArray = Array.from(this.auditLog.values());
            await this.context.globalState.update(
                AuditLogger.STORAGE_KEY, 
                logArray
            );
        } catch (error) {
            console.error('Failed to save audit log:', error);
        }
    }

    /**
     * Check if event should be logged
     */
    private shouldLogEvent(event: any): boolean {
        switch (this.config.logLevel) {
            case 'errors':
                return event.outcome === 'failure' || event.severity === 'high' || event.severity === 'critical';
            case 'security':
                return event.eventType === 'authentication' || 
                       event.eventType === 'authorization' || 
                       event.severity === 'high' || 
                       event.severity === 'critical';
            case 'all':
            default:
                return true;
        }
    }

    /**
     * Mask sensitive data
     */
    private maskSensitiveData(data: any): any {
        if (typeof data !== 'object' || data === null) {
            return data;
        }

        const masked = { ...data };
        const sensitiveKeys = ['password', 'token', 'secret', 'key', 'credential'];

        for (const key in masked) {
            if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
                masked[key] = '[MASKED]';
            } else if (typeof masked[key] === 'object') {
                masked[key] = this.maskSensitiveData(masked[key]);
            }
        }

        return masked;
    }

    /**
     * Trigger security alert
     */
    private async triggerSecurityAlert(event: AuditEvent): Promise<void> {
        const message = `Security Alert: ${event.action} - ${event.details?.message || 'Critical security event detected'}`;
        
        vscode.window.showWarningMessage(
            message,
            'View Details',
            'Dismiss'
        ).then(selection => {
            if (selection === 'View Details') {
                // Show detailed event information
                const panel = vscode.window.createWebviewPanel(
                    'securityAlert',
                    'Security Alert Details',
                    vscode.ViewColumn.One,
                    { enableScripts: false }
                );

                panel.webview.html = this.generateSecurityAlertHTML(event);
            }
        });
    }

    /**
     * Generate security alert HTML
     */
    private generateSecurityAlertHTML(event: AuditEvent): string {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Security Alert</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .alert { background: #ffebee; border: 1px solid #f44336; padding: 15px; border-radius: 4px; }
                    .details { margin-top: 20px; }
                    .field { margin: 10px 0; }
                    .label { font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="alert">
                    <h2>🚨 Security Alert</h2>
                    <p><strong>Event:</strong> ${event.action}</p>
                    <p><strong>Severity:</strong> ${event.severity.toUpperCase()}</p>
                    <p><strong>Time:</strong> ${event.timestamp.toISOString()}</p>
                </div>
                
                <div class="details">
                    <h3>Event Details</h3>
                    <div class="field"><span class="label">ID:</span> ${event.id}</div>
                    <div class="field"><span class="label">User:</span> ${event.userId}</div>
                    <div class="field"><span class="label">Resource:</span> ${event.resource || 'N/A'}</div>
                    <div class="field"><span class="label">Outcome:</span> ${event.outcome}</div>
                    <div class="field">
                        <span class="label">Details:</span>
                        <pre>${JSON.stringify(event.details, null, 2)}</pre>
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    /**
     * Export to CSV format
     */
    private exportToCSV(events: AuditEvent[]): string {
        const headers = [
            'ID', 'Timestamp', 'Event Type', 'Action', 'User ID', 'Session ID',
            'Connection Profile', 'Resource', 'Severity', 'Outcome', 'Details'
        ];

        const rows = events.map(event => [
            event.id,
            event.timestamp.toISOString(),
            event.eventType,
            event.action,
            event.userId,
            event.sessionId || '',
            event.connectionProfile || '',
            event.resource || '',
            event.severity,
            event.outcome,
            JSON.stringify(event.details)
        ]);

        return [headers, ...rows]
            .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            .join('\n');
    }

    /**
     * Export to Syslog format
     */
    private exportToSyslog(events: AuditEvent[]): string {
        return events.map(event => {
            const timestamp = event.timestamp.toISOString();
            const facility = 16; // Local use 0
            const severity = this.getSyslogSeverity(event.severity);
            const priority = facility * 8 + severity;
            
            return `<${priority}>${timestamp} ${vscode.env.machineId} redshift-extension: ${event.action} user=${event.userId} outcome=${event.outcome} details=${JSON.stringify(event.details)}`;
        }).join('\n');
    }

    /**
     * Get Syslog severity number
     */
    private getSyslogSeverity(severity: string): number {
        switch (severity) {
            case 'critical': return 2; // Critical
            case 'high': return 3;     // Error
            case 'medium': return 4;   // Warning
            case 'low': return 6;      // Info
            default: return 7;         // Debug
        }
    }

    /**
     * Generate unique event ID
     */
    private generateEventId(): string {
        return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Generate unique session ID
     */
    private generateSessionId(): string {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Get extension version
     */
    private getExtensionVersion(): string {
        try {
            const packagePath = path.join(this.context.extensionPath, 'package.json');
            const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
            return packageJson.version || 'unknown';
        } catch {
            return 'unknown';
        }
    }

    /**
     * Hash query for audit purposes
     */
    private hashQuery(sql: string): string {
        // Simple hash for audit purposes - in production, use a proper hash function
        let hash = 0;
        for (let i = 0; i < sql.length; i++) {
            const char = sql.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * Start periodic cleanup of old audit entries
     */
    private startPeriodicCleanup(): void {
        // Run cleanup every 24 hours
        setInterval(async () => {
            await this.cleanupOldEntries();
        }, 24 * 60 * 60 * 1000);
    }

    /**
     * Clean up old audit entries
     */
    private async cleanupOldEntries(): Promise<void> {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

        let entriesRemoved = 0;
        
        for (const [id, event] of this.auditLog.entries()) {
            if (event.timestamp < cutoffDate) {
                this.auditLog.delete(id);
                entriesRemoved++;
            }
        }

        if (entriesRemoved > 0) {
            await this.saveAuditLog();
            await this.logEvent({
                eventType: 'configuration',
                action: 'audit_cleanup',
                resource: 'audit_log',
                details: {
                    entriesRemoved,
                    cutoffDate
                },
                severity: 'low',
                outcome: 'success'
            });
        }
    }
}
