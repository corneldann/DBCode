/**
 * Session Management for Redshift Chat Participant
 * Handles connection state persistence and parameter management
 */

import * as vscode from 'vscode';
import { ConnectionSession, ConnectionParams } from './interfaces';

export class SessionManager {
    private connectionSession: ConnectionSession = {};

    /**
     * Save connection parameters to session state
     */
    saveConnectionSession(params: any): void {
        if (params.host) {
            this.connectionSession.host = params.host;
        }
        if (params.database) {
            this.connectionSession.database = params.database;
        }
        if (params.tenantId) {
            this.connectionSession.tenantId = params.tenantId;
        }
        if (params.clientId) {
            this.connectionSession.clientId = params.clientId;
        }
        if (params.region) {
            this.connectionSession.region = params.region;
        }
        
        this.connectionSession.lastConnectionTime = new Date();
        console.log('💾 Saved connection session:', this.connectionSession);
    }

    /**
     * Get current connection parameters, merging session state with provided params
     */
    getConnectionParams(params: any): any {
        return {
            host: params.host || this.connectionSession.host,
            database: params.database || this.connectionSession.database,
            tenantId: params.tenantId || this.connectionSession.tenantId,
            clientId: params.clientId || this.connectionSession.clientId,
            region: params.region || this.connectionSession.region,
        };
    }

    /**
     * Check if we have complete connection parameters
     */
    hasCompleteConnection(params?: any): boolean {
        const connParams = params ? this.getConnectionParams(params) : this.connectionSession;
        return !!(connParams.host && connParams.database && connParams.tenantId && 
                 connParams.clientId && connParams.region);
    }

    /**
     * Get friendly connection status message
     */
    getConnectionStatus(): string {
        if (this.hasCompleteConnection()) {
            const session = this.connectionSession;
            return `✅ **Connection Remembered**
- **Host**: ${session.host}
- **Database**: ${session.database}  
- **Region**: ${session.region}
- **Last Connected**: ${session.lastConnectionTime?.toLocaleString() || 'Never'}

You can now run queries without specifying connection parameters!`;
        }
        return `❌ **No Connection Saved**

Please provide connection parameters with your first command.`;
    }

    /**
     * Clear saved connection session
     */
    async clearConnectionSession(stream: vscode.ChatResponseStream): Promise<void> {
        const hadConnection = this.hasCompleteConnection();
        this.connectionSession = {};
        
        if (hadConnection) {
            stream.markdown(`🗑️ **Connection Session Cleared**

All saved connection parameters have been removed. You'll need to provide connection details with your next command.

Use \`@redshift test\` to establish a new connection.`);
        } else {
            stream.markdown(`ℹ️ **No Connection Session Found**

There were no saved connection parameters to clear.

Use \`@redshift test\` to establish a connection.`);
        }
    }

    /**
     * Update connection session with successful connection
     */
    markConnectionSuccessful(): void {
        this.connectionSession.isConnected = true;
        this.connectionSession.lastConnectionTime = new Date();
    }

    /**
     * Get current session for read-only access
     */
    getCurrentSession(): Readonly<ConnectionSession> {
        return { ...this.connectionSession };
    }
}
