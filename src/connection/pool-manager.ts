/**
 * Connection Pool Manager
 * Manages connection pooling for better performance and resource utilization
 */

import * as vscode from 'vscode';
import { ConnectionProfile } from './profile-manager';

export interface PooledConnection {
    id: string;
    profile: ConnectionProfile;
    connection: any; // Will be typed properly when integrated with JDBC tool
    createdAt: Date;
    lastUsed: Date;
    usageCount: number;
    isHealthy: boolean;
    isActive: boolean;
}

export interface PoolConfiguration {
    maxPoolSize: number;
    minPoolSize: number;
    maxIdleTime: number; // milliseconds
    connectionTimeout: number; // milliseconds
    healthCheckInterval: number; // milliseconds
    retryAttempts: number;
    retryDelay: number; // milliseconds
}

export interface PoolStats {
    totalConnections: number;
    activeConnections: number;
    idleConnections: number;
    healthyConnections: number;
    totalAcquisitions: number;
    totalReleases: number;
    averageWaitTime: number;
    peakConnections: number;
    lastReset: Date;
}

export class ConnectionPool {
    private connections: Map<string, PooledConnection> = new Map();
    private waitingQueue: Array<{
        profileId: string;
        resolve: (connection: PooledConnection) => void;
        reject: (error: Error) => void;
        timestamp: Date;
    }> = [];
    
    private config: PoolConfiguration;
    private stats: PoolStats;
    private healthCheckTimer?: NodeJS.Timeout;
    private cleanupTimer?: NodeJS.Timeout;

    constructor(
        private context: vscode.ExtensionContext,
        private connectionTool: any, // Will be typed properly when integrated
        config?: Partial<PoolConfiguration>
    ) {
        this.config = {
            maxPoolSize: 10,
            minPoolSize: 2,
            maxIdleTime: 30 * 60 * 1000, // 30 minutes
            connectionTimeout: 10 * 1000, // 10 seconds
            healthCheckInterval: 5 * 60 * 1000, // 5 minutes
            retryAttempts: 3,
            retryDelay: 1000, // 1 second
            ...config
        };

        this.stats = {
            totalConnections: 0,
            activeConnections: 0,
            idleConnections: 0,
            healthyConnections: 0,
            totalAcquisitions: 0,
            totalReleases: 0,
            averageWaitTime: 0,
            peakConnections: 0,
            lastReset: new Date()
        };

        this.startBackgroundTasks();
    }

    /**
     * Get a connection from the pool
     */
    async getConnection(profile: ConnectionProfile): Promise<PooledConnection> {
        const startTime = Date.now();
        this.stats.totalAcquisitions++;

        try {
            // First, try to find an existing healthy connection for this profile
            const existingConnection = this.findAvailableConnection(profile.id);
            if (existingConnection) {
                existingConnection.lastUsed = new Date();
                existingConnection.usageCount++;
                existingConnection.isActive = true;
                this.updateStats();
                return existingConnection;
            }

            // If no existing connection and we haven't reached max pool size, create new one
            if (this.connections.size < this.config.maxPoolSize) {
                const newConnection = await this.createConnection(profile);
                this.connections.set(newConnection.id, newConnection);
                this.updateStats();
                return newConnection;
            }

            // If pool is full, wait for an available connection
            return await this.waitForConnection(profile, startTime);

        } catch (error) {
            console.error('Failed to get connection from pool:', error);
            throw new Error(`Failed to acquire connection: ${error}`);
        }
    }

    /**
     * Release a connection back to the pool
     */
    async releaseConnection(connectionId: string): Promise<void> {
        const connection = this.connections.get(connectionId);
        if (!connection) {
            console.warn(`Attempted to release unknown connection: ${connectionId}`);
            return;
        }

        connection.isActive = false;
        connection.lastUsed = new Date();
        this.stats.totalReleases++;

        // Check if anyone is waiting for a connection with the same profile
        const waitingIndex = this.waitingQueue.findIndex(w => w.profileId === connection.profile.id);
        if (waitingIndex >= 0) {
            const waiting = this.waitingQueue.splice(waitingIndex, 1)[0];
            connection.isActive = true;
            connection.usageCount++;
            waiting.resolve(connection);
        }

        this.updateStats();
    }

    /**
     * Remove a connection from the pool (e.g., if it's unhealthy)
     */
    async removeConnection(connectionId: string): Promise<void> {
        const connection = this.connections.get(connectionId);
        if (!connection) {
            return;
        }

        try {
            // Close the actual database connection
            await this.closeConnection(connection);
        } catch (error) {
            console.error('Error closing connection:', error);
        }

        this.connections.delete(connectionId);
        this.updateStats();
    }

    /**
     * Test health of all connections
     */
    async healthCheck(): Promise<void> {
        const healthPromises = Array.from(this.connections.values()).map(async (connection) => {
            try {
                const isHealthy = await this.testConnectionHealth(connection);
                connection.isHealthy = isHealthy;
                
                if (!isHealthy) {
                    console.warn(`Unhealthy connection detected: ${connection.id}`);
                    await this.removeConnection(connection.id);
                }
            } catch (error) {
                console.error(`Health check failed for connection ${connection.id}:`, error);
                connection.isHealthy = false;
                await this.removeConnection(connection.id);
            }
        });

        await Promise.allSettled(healthPromises);
        this.updateStats();
    }

    /**
     * Clean up idle connections
     */
    async recycleConnections(): Promise<void> {
        const now = Date.now();
        const connectionsToRemove: string[] = [];

        for (const [id, connection] of this.connections) {
            const idleTime = now - connection.lastUsed.getTime();
            
            // Remove connections that have been idle too long
            if (!connection.isActive && idleTime > this.config.maxIdleTime) {
                connectionsToRemove.push(id);
            }
        }

        for (const id of connectionsToRemove) {
            await this.removeConnection(id);
        }

        // Ensure minimum pool size
        await this.ensureMinimumConnections();
    }

    /**
     * Get pool statistics
     */
    getStats(): PoolStats {
        this.updateStats();
        return { ...this.stats };
    }

    /**
     * Reset pool statistics
     */
    resetStats(): void {
        this.stats = {
            totalConnections: this.connections.size,
            activeConnections: 0,
            idleConnections: 0,
            healthyConnections: 0,
            totalAcquisitions: 0,
            totalReleases: 0,
            averageWaitTime: 0,
            peakConnections: 0,
            lastReset: new Date()
        };
        this.updateStats();
    }

    /**
     * Close all connections and clean up
     */
    async dispose(): Promise<void> {
        // Clear timers
        if (this.healthCheckTimer) {
            clearInterval(this.healthCheckTimer);
        }
        if (this.cleanupTimer) {
            clearInterval(this.cleanupTimer);
        }

        // Reject any waiting requests
        for (const waiting of this.waitingQueue) {
            waiting.reject(new Error('Connection pool is being disposed'));
        }
        this.waitingQueue = [];

        // Close all connections
        const closePromises = Array.from(this.connections.values()).map(connection => 
            this.closeConnection(connection).catch(error => 
                console.error(`Error closing connection ${connection.id}:`, error)
            )
        );

        await Promise.allSettled(closePromises);
        this.connections.clear();
    }

    /**
     * Find an available connection for the given profile
     */
    private findAvailableConnection(profileId: string): PooledConnection | undefined {
        for (const connection of this.connections.values()) {
            if (connection.profile.id === profileId && 
                !connection.isActive && 
                connection.isHealthy) {
                return connection;
            }
        }
        return undefined;
    }

    /**
     * Create a new connection
     */
    private async createConnection(profile: ConnectionProfile): Promise<PooledConnection> {
        const connectionId = this.generateConnectionId();
        
        try {
            // Create the actual database connection using the connection tool
            const dbConnection = await this.connectionTool.createConnection({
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

            const pooledConnection: PooledConnection = {
                id: connectionId,
                profile: { ...profile },
                connection: dbConnection,
                createdAt: new Date(),
                lastUsed: new Date(),
                usageCount: 1,
                isHealthy: true,
                isActive: true
            };

            return pooledConnection;

        } catch (error) {
            throw new Error(`Failed to create connection: ${error}`);
        }
    }

    /**
     * Wait for an available connection
     */
    private async waitForConnection(profile: ConnectionProfile, startTime: number): Promise<PooledConnection> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                const index = this.waitingQueue.findIndex(w => w.resolve === resolve);
                if (index >= 0) {
                    this.waitingQueue.splice(index, 1);
                }
                reject(new Error(`Connection timeout after ${this.config.connectionTimeout}ms`));
            }, this.config.connectionTimeout);

            this.waitingQueue.push({
                profileId: profile.id,
                resolve: (connection) => {
                    clearTimeout(timeout);
                    const waitTime = Date.now() - startTime;
                    this.updateAverageWaitTime(waitTime);
                    resolve(connection);
                },
                reject: (error) => {
                    clearTimeout(timeout);
                    reject(error);
                },
                timestamp: new Date()
            });
        });
    }

    /**
     * Test health of a specific connection
     */
    private async testConnectionHealth(connection: PooledConnection): Promise<boolean> {
        try {
            // Perform a simple query to test connection health
            // This should be implemented based on your connection tool's API
            await this.connectionTool.executeQuery({
                ...connection.profile,
                sql: 'SELECT 1;'
            });
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Close a specific connection
     */
    private async closeConnection(connection: PooledConnection): Promise<void> {
        try {
            if (connection.connection && typeof connection.connection.close === 'function') {
                await connection.connection.close();
            }
        } catch (error) {
            console.error(`Error closing connection ${connection.id}:`, error);
        }
    }

    /**
     * Ensure minimum number of connections
     */
    private async ensureMinimumConnections(): Promise<void> {
        const currentSize = this.connections.size;
        if (currentSize < this.config.minPoolSize) {
            // This is a simplified approach - in reality, you'd want to create connections
            // for the most recently used profiles
            console.log(`Pool below minimum size (${currentSize}/${this.config.minPoolSize})`);
        }
    }

    /**
     * Start background tasks for health checking and cleanup
     */
    private startBackgroundTasks(): void {
        // Health check interval
        this.healthCheckTimer = setInterval(async () => {
            try {
                await this.healthCheck();
            } catch (error) {
                console.error('Health check failed:', error);
            }
        }, this.config.healthCheckInterval);

        // Cleanup interval (run cleanup every 5 minutes)
        this.cleanupTimer = setInterval(async () => {
            try {
                await this.recycleConnections();
            } catch (error) {
                console.error('Connection cleanup failed:', error);
            }
        }, 5 * 60 * 1000);
    }

    /**
     * Update pool statistics
     */
    private updateStats(): void {
        this.stats.totalConnections = this.connections.size;
        this.stats.activeConnections = Array.from(this.connections.values()).filter(c => c.isActive).length;
        this.stats.idleConnections = this.stats.totalConnections - this.stats.activeConnections;
        this.stats.healthyConnections = Array.from(this.connections.values()).filter(c => c.isHealthy).length;
        
        if (this.stats.totalConnections > this.stats.peakConnections) {
            this.stats.peakConnections = this.stats.totalConnections;
        }
    }

    /**
     * Update average wait time
     */
    private updateAverageWaitTime(newWaitTime: number): void {
        // Simple moving average calculation
        this.stats.averageWaitTime = (this.stats.averageWaitTime + newWaitTime) / 2;
    }

    /**
     * Generate unique connection ID
     */
    private generateConnectionId(): string {
        return `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
