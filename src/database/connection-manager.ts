/**
 * Database Connection Manager
 * Handles Redshift-specific connection logic
 */

import { RedshiftConnectionOptions, JDBCConnectionString } from '../auth/types';

export class ConnectionManager {
    
    /**
     * Build JDBC connection URL for Redshift
     */
    buildJDBCUrl(options: RedshiftConnectionOptions): JDBCConnectionString {
        const baseUrl = `jdbc:redshift://${options.host}:${options.port}/${options.database}`;
        
        const properties = {
            'ssl': 'true',
            'sslmode': 'require',
            'plugin_name': 'com.amazon.redshift.plugin.AdfsCredentialsProvider',
            'idp_host': `login.microsoftonline.com/${options.tenantId}/oauth2/v2.0/authorize`,
            'idp_port': '443',
            'preferred_role': 'arn:aws:iam::123456789012:role/RedshiftRole',
            'db_user': 'copilot_user',
            'auto_create': 'true',
            'db_groups': 'default'
        };
        
        return {
            url: baseUrl,
            properties
        };
    }

    /**
     * Validate connection parameters
     */
    validateConnectionOptions(options: Partial<RedshiftConnectionOptions>): string[] {
        const errors: string[] = [];
        
        if (!options.host) {
            errors.push('Host is required');
        }
        if (!options.database) {
            errors.push('Database is required');
        }
        if (!options.tenantId) {
            errors.push('Tenant ID is required');
        }
        if (!options.clientId) {
            errors.push('Client ID is required');
        }
        if (!options.region) {
            errors.push('AWS Region is required');
        }
        
        return errors;
    }

    /**
     * Format connection display info
     */
    formatConnectionInfo(options: RedshiftConnectionOptions): string {
        return `${options.host}:${options.port}/${options.database} (${options.region})`;
    }
}
