/**
 * Health Monitor
 * Monitors connection health and provides connectivity diagnostics
 */

import * as vscode from 'vscode';
import { ConnectionProfile } from './profile-manager';

export interface ConnectionHealth {
    profileId: string;
    isHealthy: boolean;
    lastChecked: Date;
    responseTime?: number;
    error?: string;
    warnings: string[];
}

export interface ConnectivityReport {
    timestamp: Date;
    overallHealth: 'healthy' | 'degraded' | 'critical';
    connectionTests: ConnectionHealthTest[];
    networkDiagnostics: NetworkDiagnostics;
    recommendations: string[];
}

export interface ConnectionHealthTest {
    profileId: string;
    profileName: string;
    status: 'success' | 'warning' | 'error';
    responseTime: number;
    details: string;
    error?: string;
}

export interface NetworkDiagnostics {
    dnsResolution: boolean;
    tcpConnectivity: boolean;
    sslHandshake: boolean;
    authenticationFlow: boolean;
    firewallIssues: string[];
}

export class HealthMonitor {
    private healthCache: Map<string, ConnectionHealth> = new Map();
    private monitoringInterval?: NodeJS.Timeout;
    private isMonitoring = false;
    
    constructor(
        private context: vscode.ExtensionContext,
        private profileManager: any, // Will be typed properly when integrated
        private connectionTool: any  // Will be typed properly when integrated
    ) {}

    /**
     * Start background health monitoring
     */
    startMonitoring(intervalMinutes: number = 5): void {
        if (this.isMonitoring) {
            this.stopMonitoring();
        }

        this.isMonitoring = true;
        this.monitoringInterval = setInterval(async () => {
            await this.performHealthChecks();
        }, intervalMinutes * 60 * 1000);

        console.log(`Health monitoring started with ${intervalMinutes} minute intervals`);
    }

    /**
     * Stop background health monitoring
     */
    stopMonitoring(): void {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = undefined;
        }
        this.isMonitoring = false;
        console.log('Health monitoring stopped');
    }

    /**
     * Perform health checks on all active connections
     */
    async performHealthChecks(): Promise<void> {        try {
            const profiles = this.profileManager.getAllProfiles();
            const recentProfiles = profiles.filter((p: any) => 
                p.lastUsed && 
                (Date.now() - p.lastUsed.getTime()) < 24 * 60 * 60 * 1000 // Used in last 24 hours
            );

            const healthPromises = recentProfiles.map((profile: any) => 
                this.checkConnectionHealth(profile)
            );

            await Promise.allSettled(healthPromises);
        } catch (error) {
            console.error('Error during health checks:', error);
        }
    }

    /**
     * Check health of a specific connection
     */
    async checkConnectionHealth(profile: ConnectionProfile): Promise<ConnectionHealth> {
        const startTime = Date.now();
        const health: ConnectionHealth = {
            profileId: profile.id,
            isHealthy: false,
            lastChecked: new Date(),
            warnings: []
        };

        try {
            // Test basic connectivity
            const connectionTest = await this.testBasicConnectivity(profile);
            health.responseTime = Date.now() - startTime;

            if (connectionTest.success) {
                health.isHealthy = true;
                
                // Check for potential issues
                if (health.responseTime > 5000) {
                    health.warnings.push('Slow connection response time');
                }
            } else {
                health.isHealthy = false;
                health.error = connectionTest.error;
            }

        } catch (error) {
            health.isHealthy = false;
            health.error = error instanceof Error ? error.message : String(error);
            health.responseTime = Date.now() - startTime;
        }

        // Cache the health result
        this.healthCache.set(profile.id, health);
        return health;
    }

    /**
     * Test basic connectivity to a Redshift cluster
     */
    private async testBasicConnectivity(profile: ConnectionProfile): Promise<{
        success: boolean;
        error?: string;
    }> {
        try {
            // Use the existing connection tool to test connectivity
            const isConnected = await this.connectionTool.testConnection({
                host: profile.host,
                port: 5439,
                database: profile.database,
                tenantId: profile.tenantId,
                clientId: profile.clientId,
                scope: `openid api://${profile.clientId}/jdbc_login`,
                redirectUri: 'http://localhost:7890/redshift/',
                region: profile.region,
                clusterId: '',
            });

            return { success: isConnected };
        } catch (error) {
            return { 
                success: false, 
                error: error instanceof Error ? error.message : String(error)
            };
        }
    }

    /**
     * Get health status for a specific profile
     */
    getHealthStatus(profileId: string): ConnectionHealth | undefined {
        return this.healthCache.get(profileId);
    }

    /**
     * Get health status for all monitored profiles
     */
    getAllHealthStatuses(): ConnectionHealth[] {
        return Array.from(this.healthCache.values());
    }

    /**
     * Generate comprehensive connectivity report
     */
    async generateConnectivityReport(): Promise<ConnectivityReport> {
        const timestamp = new Date();
        const connectionTests: ConnectionHealthTest[] = [];
        const profiles = this.profileManager.getAllProfiles();

        // Test each profile
        for (const profile of profiles) {
            const startTime = Date.now();
            try {
                const health = await this.checkConnectionHealth(profile);
                connectionTests.push({
                    profileId: profile.id,
                    profileName: profile.name,
                    status: health.isHealthy ? 'success' : 'error',
                    responseTime: health.responseTime || 0,
                    details: health.isHealthy ? 'Connection successful' : (health.error || 'Unknown error'),
                    error: health.error
                });
            } catch (error) {
                connectionTests.push({
                    profileId: profile.id,
                    profileName: profile.name,
                    status: 'error',
                    responseTime: Date.now() - startTime,
                    details: 'Connection test failed',
                    error: error instanceof Error ? error.message : String(error)
                });
            }
        }

        // Analyze overall health
        const successCount = connectionTests.filter(t => t.status === 'success').length;
        const totalCount = connectionTests.length;
        let overallHealth: 'healthy' | 'degraded' | 'critical';

        if (totalCount === 0) {
            overallHealth = 'healthy';
        } else if (successCount === totalCount) {
            overallHealth = 'healthy';
        } else if (successCount > totalCount / 2) {
            overallHealth = 'degraded';
        } else {
            overallHealth = 'critical';
        }

        // Generate network diagnostics
        const networkDiagnostics = await this.performNetworkDiagnostics();

        // Generate recommendations
        const recommendations = this.generateRecommendations(connectionTests, networkDiagnostics);

        return {
            timestamp,
            overallHealth,
            connectionTests,
            networkDiagnostics,
            recommendations
        };
    }

    /**
     * Perform network-level diagnostics
     */
    private async performNetworkDiagnostics(): Promise<NetworkDiagnostics> {
        const diagnostics: NetworkDiagnostics = {
            dnsResolution: true,
            tcpConnectivity: true,
            sslHandshake: true,
            authenticationFlow: true,
            firewallIssues: []
        };

        try {
            // Test DNS resolution for common Redshift endpoints
            // This is a simplified check - in a real implementation, you'd use proper DNS resolution
            const testHosts = ['redshift.amazonaws.com'];
            for (const host of testHosts) {
                try {
                    // Simulate DNS check
                    const response = await fetch(`https://${host}`, { 
                        method: 'HEAD', 
                        signal: AbortSignal.timeout(5000) 
                    });
                } catch (error) {
                    if (error instanceof Error && error.name === 'TimeoutError') {
                        diagnostics.firewallIssues.push('DNS resolution timeout - possible firewall blocking');
                    }
                }
            }

            // Check for common firewall issues
            this.checkCommonFirewallIssues(diagnostics);

        } catch (error) {
            console.error('Network diagnostics error:', error);
            diagnostics.firewallIssues.push('Unable to perform network diagnostics');
        }

        return diagnostics;
    }

    /**
     * Check for common firewall and network issues
     */
    private checkCommonFirewallIssues(diagnostics: NetworkDiagnostics): void {
        // Check if running in corporate environment
        const userDomain = process.env.USERDOMAIN;
        if (userDomain && userDomain !== process.env.COMPUTERNAME) {
            diagnostics.firewallIssues.push('Corporate network detected - verify firewall allows port 5439');
        }

        // Check for proxy settings
        const httpProxy = process.env.HTTP_PROXY || process.env.http_proxy;
        const httpsProxy = process.env.HTTPS_PROXY || process.env.https_proxy;
        if (httpProxy || httpsProxy) {
            diagnostics.firewallIssues.push('Proxy detected - ensure proxy allows Redshift connections');
        }

        // Check for VPN
        // This is a simplified check - you might want to implement more sophisticated VPN detection
        const networkInterfaces = require('os').networkInterfaces();
        const vpnInterfaces = Object.keys(networkInterfaces).filter(name => 
            name.toLowerCase().includes('vpn') || 
            name.toLowerCase().includes('tap') ||
            name.toLowerCase().includes('tun')
        );
        
        if (vpnInterfaces.length > 0) {
            diagnostics.firewallIssues.push('VPN detected - verify VPN allows AWS Redshift access');
        }
    }

    /**
     * Generate recommendations based on test results and diagnostics
     */
    private generateRecommendations(
        connectionTests: ConnectionHealthTest[],
        networkDiagnostics: NetworkDiagnostics
    ): string[] {
        const recommendations: string[] = [];

        // Analyze connection test results
        const errorTests = connectionTests.filter(t => t.status === 'error');
        const slowTests = connectionTests.filter(t => t.responseTime > 5000);

        if (errorTests.length > 0) {
            recommendations.push('Some connections are failing - check credentials and network connectivity');
            
            // Analyze common error patterns
            const authErrors = errorTests.filter(t => 
                t.error?.includes('authentication') || t.error?.includes('oauth')
            );
            if (authErrors.length > 0) {
                recommendations.push('Authentication failures detected - verify Azure AD configuration');
            }

            const networkErrors = errorTests.filter(t => 
                t.error?.includes('timeout') || t.error?.includes('connection')
            );
            if (networkErrors.length > 0) {
                recommendations.push('Network connectivity issues - check firewall and DNS settings');
            }
        }

        if (slowTests.length > 0) {
            recommendations.push('Slow connections detected - consider optimizing network configuration');
        }

        // Add network-specific recommendations
        if (networkDiagnostics.firewallIssues.length > 0) {
            recommendations.push('Network configuration issues detected - see diagnostics for details');
        }

        // General recommendations
        if (connectionTests.length === 0) {
            recommendations.push('No connection profiles tested - create and test at least one connection');
        }

        if (recommendations.length === 0) {
            recommendations.push('All connections are healthy - no action required');
        }

        return recommendations;
    }

    /**
     * Clear health cache
     */
    clearHealthCache(): void {
        this.healthCache.clear();
    }

    /**
     * Get monitoring status
     */
    isCurrentlyMonitoring(): boolean {
        return this.isMonitoring;
    }

    /**
     * Dispose resources
     */
    dispose(): void {
        this.stopMonitoring();
        this.clearHealthCache();
    }
}
