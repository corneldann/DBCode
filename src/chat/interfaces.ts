/**
 * Chat participant interfaces and types
 */

// Interface for storing connection session state
export interface ConnectionSession {
    host?: string;
    database?: string;
    tenantId?: string;
    clientId?: string;
    region?: string;
    clusterId?: string;
    isConnected?: boolean;
    lastConnectionTime?: Date;
}

// Chat command structure
export interface ChatCommand {
    action: string;
    sql?: string;
    host?: string;
    database?: string;
    tenantId?: string;
    clientId?: string;
    region?: string;
    schema?: string;
    table?: string;
    nlpExtracted?: boolean;
    prompt?: string;
}

// Connection parameters for natural language processing
export interface ConnectionParams {
    host?: string;
    database?: string;
    tenantId?: string;
    clientId?: string;
    region?: string;
}
