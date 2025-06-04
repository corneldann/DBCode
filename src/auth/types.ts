/**
 * OAuth Authentication Types and Interfaces
 */

export interface OAuthConfig {
    tenantId: string;
    clientId: string;
    redirectUri: string;
    scope: string;
}

export interface RedshiftConnectionOptions {
    host: string;
    port: number;
    database: string;
    tenantId: string;
    clientId: string;
    scope: string;
    redirectUri: string;
    region: string;
    clusterId: string;
}

export interface TokenResponse {
    access_token: string;
    token_type: string;
    expires_in: number;
    scope?: string;
    refresh_token?: string;
}

export interface JDBCConnectionString {
    url: string;
    properties: Record<string, string>;
}
