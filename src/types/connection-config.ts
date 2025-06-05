/**
 * Database Connection Configuration Types
 * Comprehensive interface definitions for Redshift connection management
 * 
 * @fileoverview This file demonstrates the Copilot framework effectiveness by showcasing
 * TypeScript patterns, security considerations, and VS Code extension best practices.
 */

import * as vscode from 'vscode';

/**
 * Primary database connection configuration interface
 * 
 * @interface DatabaseConnectionConfig
 * @description Defines the complete structure for Redshift database connections
 * with enterprise security and OAuth 2.0 compliance
 * 
 * @example
 * ```typescript
 * const config: DatabaseConnectionConfig = {
 *   connectionId: 'prod-redshift-01',
 *   displayName: 'Production Redshift',
 *   host: 'redshift-cluster.amazonaws.com',
 *   port: 5439,
 *   database: 'analytics',
 *   authentication: {
 *     type: 'oauth2',
 *     tenantId: 'a428b46f-c29b-4a6c-85f1-8e05c10b6671',
 *     clientId: '1a94da56-e32a-4220-859c-7609072f3bc2',
 *     scope: 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login'
 *   },
 *   region: 'us-east-1',
 *   security: {
 *     encryptionRequired: true,
 *     auditLogging: true,
 *     tokenRotationEnabled: true
 *   }
 * };
 * ```
 */
export interface DatabaseConnectionConfig {
    /** Unique identifier for the connection configuration */
    readonly connectionId: string;
    
    /** Human-readable display name for VS Code UI */
    readonly displayName: string;
    
    /** Redshift cluster endpoint hostname */
    readonly host: string;
    
    /** Database port (typically 5439 for Redshift) */
    readonly port: number;
    
    /** Target database name */
    readonly database: string;
    
    /** Authentication configuration with OAuth 2.0 support */
    readonly authentication: OAuthAuthenticationConfig;
    
    /** AWS region for the Redshift cluster */
    readonly region: string;
    
    /** Enterprise security configuration */
    readonly security: SecurityConfiguration;
    
    /** Optional connection pool settings */
    readonly pooling?: ConnectionPoolSettings;
    
    /** Optional SSL/TLS configuration */
    readonly ssl?: SSLConfiguration;
    
    /** Connection metadata for audit logging */
    readonly metadata?: ConnectionMetadata;
    
    /** Connection tags for organization and filtering */
    readonly tags?: readonly string[];
    
    /** Whether this is the default connection */
    readonly isDefault?: boolean;
    
    /** Connection creation timestamp */
    readonly createdAt: Date;
    
    /** Last successful connection timestamp */
    readonly lastConnected?: Date;
}

/**
 * OAuth 2.0 authentication configuration
 * 
 * @interface OAuthAuthenticationConfig
 * @description Defines OAuth parameters for Azure AD integration with DBeaver compatibility
 * 
 * @security CRITICAL: Never log these values in plain text
 * Always use VS Code SecretStorage for credential persistence
 */
export interface OAuthAuthenticationConfig {
    /** Authentication type - currently only OAuth 2.0 supported */
    readonly type: 'oauth2';
    
    /** Azure AD tenant identifier (GUID format) */
    readonly tenantId: string;
    
    /** Azure AD application/client identifier (GUID format) */
    readonly clientId: string;
    
    /** OAuth scope - defaults to DBeaver format: 'openid api://{clientId}/jdbc_login' */
    readonly scope?: string;
    
    /** OAuth redirect URI - defaults to 'http://localhost:7890/redshift/' */
    readonly redirectUri?: string;
    
    /** Optional client secret for confidential clients */
    readonly clientSecret?: never; // Never store in config - use SecretStorage
    
    /** Token refresh strategy configuration */
    readonly tokenRefresh?: TokenRefreshConfig;
}

/**
 * Enterprise security configuration
 * 
 * @interface SecurityConfiguration
 * @description Defines security policies and compliance requirements
 */
export interface SecurityConfiguration {
    /** Whether encryption is required for all connections */
    readonly encryptionRequired: boolean;
    
    /** Enable comprehensive audit logging for compliance */
    readonly auditLogging: boolean;
    
    /** Automatic token rotation for enhanced security */
    readonly tokenRotationEnabled: boolean;
    
    /** Maximum connection idle time in milliseconds */
    readonly maxIdleTime?: number;
    
    /** Connection timeout in milliseconds */
    readonly connectionTimeout?: number;
    
    /** Enable SQL injection protection */
    readonly sqlInjectionProtection?: boolean;
    
    /** Allowed IP ranges for connection (optional) */
    readonly allowedIpRanges?: readonly string[];
}

/**
 * Connection pool configuration for performance optimization
 * 
 * @interface ConnectionPoolSettings
 * @description Defines connection pooling parameters for scalable database access
 */
export interface ConnectionPoolSettings {
    /** Maximum number of concurrent connections */
    readonly maxPoolSize: number;
    
    /** Minimum number of connections to maintain */
    readonly minPoolSize: number;
    
    /** Maximum time a connection can remain idle (milliseconds) */
    readonly maxIdleTime: number;
    
    /** Connection acquisition timeout (milliseconds) */
    readonly acquisitionTimeout: number;
    
    /** Health check interval for pooled connections (milliseconds) */
    readonly healthCheckInterval: number;
    
    /** Maximum number of retry attempts for failed connections */
    readonly retryAttempts: number;
    
    /** Delay between retry attempts (milliseconds) */
    readonly retryDelay: number;
}

/**
 * SSL/TLS configuration for secure connections
 * 
 * @interface SSLConfiguration
 * @description Defines SSL parameters for encrypted database connections
 */
export interface SSLConfiguration {
    /** Enable SSL/TLS encryption */
    readonly enabled: boolean;
    
    /** SSL mode - 'require', 'prefer', or 'disable' */
    readonly mode: 'require' | 'prefer' | 'disable';
    
    /** Verify SSL certificate authority */
    readonly verifyCA?: boolean;
    
    /** Custom SSL certificate path (optional) */
    readonly certificatePath?: string;
    
    /** SSL protocol version */
    readonly protocolVersion?: string;
}

/**
 * Token refresh configuration for OAuth flows
 * 
 * @interface TokenRefreshConfig
 * @description Defines automatic token refresh behavior
 */
export interface TokenRefreshConfig {
    /** Enable automatic token refresh */
    readonly enabled: boolean;
    
    /** Refresh threshold before expiration (milliseconds) */
    readonly refreshThreshold: number;
    
    /** Maximum refresh attempts */
    readonly maxRetries: number;
    
    /** Backoff strategy for failed refresh attempts */
    readonly backoffStrategy: 'linear' | 'exponential';
}

/**
 * Connection metadata for audit and tracking
 * 
 * @interface ConnectionMetadata
 * @description Additional information for connection tracking and compliance
 */
export interface ConnectionMetadata {
    /** Connection purpose/description */
    readonly purpose?: string;
    
    /** Associated project or team identifier */
    readonly projectId?: string;
    
    /** Environment classification */
    readonly environment: 'development' | 'staging' | 'production';
    
    /** Cost center or department */
    readonly costCenter?: string;
    
    /** Data classification level */
    readonly dataClassification: 'public' | 'internal' | 'confidential' | 'restricted';
    
    /** Compliance requirements */
    readonly complianceFrameworks?: readonly string[];
    
    /** Connection owner/responsible party */
    readonly owner?: string;
    
    /** Approved usage patterns */
    readonly approvedUsage?: readonly string[];
}

/**
 * Connection validation result interface
 * 
 * @interface ConnectionValidationResult
 * @description Results from connection configuration validation
 */
export interface ConnectionValidationResult {
    /** Whether the configuration is valid */
    readonly isValid: boolean;
    
    /** Critical validation errors that prevent connection */
    readonly errors: readonly string[];
    
    /** Non-critical warnings for best practices */
    readonly warnings: readonly string[];
    
    /** Security recommendations */
    readonly securityRecommendations: readonly string[];
    
    /** Performance optimization suggestions */
    readonly performanceRecommendations: readonly string[];
}

/**
 * Connection status enumeration
 * 
 * @enum ConnectionStatus
 * @description Possible states of a database connection
 */
export enum ConnectionStatus {
    /** Connection is not established */
    Disconnected = 'disconnected',
    
    /** Connection is being established */
    Connecting = 'connecting',
    
    /** Connection is active and healthy */
    Connected = 'connected',
    
    /** Connection is established but experiencing issues */
    Degraded = 'degraded',
    
    /** Connection has failed and requires intervention */
    Failed = 'failed',
    
    /** Connection is being terminated */
    Disconnecting = 'disconnecting'
}

/**
 * Database connection factory interface
 * 
 * @interface DatabaseConnectionFactory
 * @description Factory pattern for creating validated database connections
 */
export interface DatabaseConnectionFactory {
    /**
     * Create a new connection configuration with validation
     * 
     * @param config - Raw connection configuration
     * @returns Promise<DatabaseConnectionConfig> - Validated configuration
     * @throws {Error} - If configuration validation fails
     * 
     * @example
     * ```typescript
     * const factory = new RedshiftConnectionFactory(context);
     * const config = await factory.createConnection({
     *   host: 'my-cluster.redshift.amazonaws.com',
     *   database: 'analytics',
     *   // ... other parameters
     * });
     * ```
     */
    createConnection(config: Partial<DatabaseConnectionConfig>): Promise<DatabaseConnectionConfig>;
    
    /**
     * Validate connection configuration
     * 
     * @param config - Configuration to validate
     * @returns ConnectionValidationResult - Validation results
     */
    validateConnection(config: Partial<DatabaseConnectionConfig>): ConnectionValidationResult;
    
    /**
     * Test connection with the provided configuration
     * 
     * @param config - Connection configuration to test
     * @returns Promise<boolean> - True if connection successful
     */
    testConnection(config: DatabaseConnectionConfig): Promise<boolean>;
}

/**
 * Secure credential storage interface for VS Code extension
 * 
 * @interface SecureCredentialStorage
 * @description Defines secure storage patterns using VS Code SecretStorage
 * 
 * @security CRITICAL: All sensitive data must use SecretStorage, never GlobalState
 */
export interface SecureCredentialStorage {
    /**
     * Store OAuth tokens securely
     * 
     * @param connectionId - Unique connection identifier
     * @param tokens - OAuth token response
     * @returns Promise<void>
     * 
     * @security Uses VS Code SecretStorage for encryption at rest
     */
    storeTokens(connectionId: string, tokens: OAuthTokenResponse): Promise<void>;
    
    /**
     * Retrieve OAuth tokens securely
     * 
     * @param connectionId - Unique connection identifier
     * @returns Promise<OAuthTokenResponse | null> - Stored tokens or null
     */
    retrieveTokens(connectionId: string): Promise<OAuthTokenResponse | null>;
    
    /**
     * Clear stored tokens (for security or logout)
     * 
     * @param connectionId - Unique connection identifier
     * @returns Promise<void>
     */
    clearTokens(connectionId: string): Promise<void>;
    
    /**
     * Store client secrets securely (enterprise configurations)
     * 
     * @param connectionId - Unique connection identifier
     * @param clientSecret - OAuth client secret
     * @returns Promise<void>
     */
    storeClientSecret(connectionId: string, clientSecret: string): Promise<void>;
}

/**
 * OAuth token response interface
 * 
 * @interface OAuthTokenResponse
 * @description Standard OAuth 2.0 token response structure
 */
export interface OAuthTokenResponse {
    /** Access token for API authentication */
    readonly access_token: string;
    
    /** Token type (typically 'Bearer') */
    readonly token_type: string;
    
    /** Token expiration time in seconds */
    readonly expires_in: number;
    
    /** OAuth scope granted */
    readonly scope?: string;
    
    /** Refresh token for token renewal */
    readonly refresh_token?: string;
    
    /** Token issued timestamp */
    readonly issued_at?: number;
}

/**
 * PowerShell command execution helper for Windows environments
 * 
 * @interface PowerShellCommandHelper
 * @description Windows PowerShell-specific command patterns for the extension
 * 
 * @example
 * ```typescript
 * // ✅ Correct PowerShell syntax for command chaining
 * await executeCommand('npm install; npm run build; npm test');
 * 
 * // ❌ Wrong bash syntax - will fail in PowerShell
 * await executeCommand('npm install && npm run build && npm test');
 * ```
 */
export interface PowerShellCommandHelper {
    /**
     * Execute PowerShell commands with proper syntax
     * 
     * @param command - PowerShell command string (use ; for chaining, not &&)
     * @returns Promise<string> - Command output
     * 
     * @example
     * ```typescript
     * // Correct PowerShell command chaining
     * const result = await helper.executeCommand('cd src; javac -cp "./jdbc/redshift-jdbc42-2.1.0.25.jar" RedshiftJDBCHelper.java; cd ..');
     * ```
     */
    executeCommand(command: string): Promise<string>;
    
    /**
     * Chain multiple PowerShell commands safely
     * 
     * @param commands - Array of PowerShell commands
     * @returns Promise<string[]> - Output from each command
     */
    chainCommands(commands: string[]): Promise<string[]>;
}

/**
 * Type guard for DatabaseConnectionConfig validation
 * 
 * @param obj - Object to validate
 * @returns boolean - True if obj is a valid DatabaseConnectionConfig
 */
export function isDatabaseConnectionConfig(obj: any): obj is DatabaseConnectionConfig {
    return obj && 
           typeof obj.connectionId === 'string' &&
           typeof obj.displayName === 'string' &&
           typeof obj.host === 'string' &&
           typeof obj.port === 'number' &&
           typeof obj.database === 'string' &&
           obj.authentication &&
           typeof obj.region === 'string' &&
           obj.security &&
           obj.createdAt instanceof Date;
}

/**
 * Type guard for OAuthAuthenticationConfig validation
 * 
 * @param obj - Object to validate
 * @returns boolean - True if obj is a valid OAuthAuthenticationConfig
 */
export function isOAuthAuthenticationConfig(obj: any): obj is OAuthAuthenticationConfig {
    return obj &&
           obj.type === 'oauth2' &&
           typeof obj.tenantId === 'string' &&
           typeof obj.clientId === 'string' &&
           /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(obj.tenantId) &&
           /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(obj.clientId);
}

/**
 * Default configuration factory for common Redshift setups
 * 
 * @class DefaultConnectionConfigFactory
 * @description Provides preconfigured settings for typical Redshift environments
 */
export class DefaultConnectionConfigFactory {
    /**
     * Create development environment configuration
     * 
     * @param overrides - Custom configuration overrides
     * @returns Partial<DatabaseConnectionConfig> - Development configuration template
     */
    static createDevelopmentConfig(overrides?: Partial<DatabaseConnectionConfig>): Partial<DatabaseConnectionConfig> {
        return {
            port: 5439,
            security: {
                encryptionRequired: true,
                auditLogging: true,
                tokenRotationEnabled: false, // Simplified for dev
                maxIdleTime: 30 * 60 * 1000, // 30 minutes
                connectionTimeout: 10 * 1000, // 10 seconds
                sqlInjectionProtection: true
            },
            pooling: {
                maxPoolSize: 5,
                minPoolSize: 1,
                maxIdleTime: 15 * 60 * 1000, // 15 minutes
                acquisitionTimeout: 5 * 1000, // 5 seconds
                healthCheckInterval: 5 * 60 * 1000, // 5 minutes
                retryAttempts: 3,
                retryDelay: 1000
            },
            ssl: {
                enabled: true,
                mode: 'require',
                verifyCA: true
            },
            metadata: {
                environment: 'development',
                dataClassification: 'internal',
                complianceFrameworks: ['SOX', 'GDPR']
            },
            ...overrides
        };
    }
    
    /**
     * Create production environment configuration
     * 
     * @param overrides - Custom configuration overrides
     * @returns Partial<DatabaseConnectionConfig> - Production configuration template
     */
    static createProductionConfig(overrides?: Partial<DatabaseConnectionConfig>): Partial<DatabaseConnectionConfig> {
        return {
            port: 5439,
            security: {
                encryptionRequired: true,
                auditLogging: true,
                tokenRotationEnabled: true, // Enhanced security for prod
                maxIdleTime: 10 * 60 * 1000, // 10 minutes
                connectionTimeout: 5 * 1000, // 5 seconds
                sqlInjectionProtection: true
            },
            pooling: {
                maxPoolSize: 20,
                minPoolSize: 5,
                maxIdleTime: 5 * 60 * 1000, // 5 minutes
                acquisitionTimeout: 3 * 1000, // 3 seconds
                healthCheckInterval: 2 * 60 * 1000, // 2 minutes
                retryAttempts: 5,
                retryDelay: 500
            },
            ssl: {
                enabled: true,
                mode: 'require',
                verifyCA: true
            },
            metadata: {
                environment: 'production',
                dataClassification: 'confidential',
                complianceFrameworks: ['SOX', 'GDPR', 'HIPAA', 'PCI-DSS']
            },
            ...overrides
        };
    }
}
