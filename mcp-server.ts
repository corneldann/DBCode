#!/usr/bin/env node

/**
 * Amazon Redshift MCP Server for GitHub Copilot
 * 
 * This Model Context Protocol (MCP) server provides Redshift connectivity
 * capabilities as a GitHub Copilot agent tool with OAuth/SSO authentication.
 * 
 * Features:
 * - OAuth authentication with Azure AD (DBeaver compatible)
 * - JDBC connectivity using official Redshift driver
 * - Schema introspection and metadata discovery
 * - Query execution with result formatting
 * - Production-ready error handling
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { RedshiftJDBCOAuthTool, RedshiftSSLOptions } from './src/redshift-jdbc-oauth-tool.js';
import { RedshiftJDBCHelper } from './src/redshift-jdbc-helper.js';

/**
 * Configuration for Redshift connection
 */
interface RedshiftConfig {
  host: string;
  port: number;
  database: string;
  tenantId: string;
  clientId: string;
  scope?: string;
  region: string;
  clusterId?: string;
}

/**
 * MCP Server for Amazon Redshift connectivity
 */
class RedshiftMCPServer {
  private server: Server;
  private redshiftTool: RedshiftJDBCOAuthTool;

  constructor() {
    this.server = new Server(
      {
        name: 'redshift-mcp-server',
        version: '1.0.1',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.redshiftTool = new RedshiftJDBCOAuthTool();
    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'redshift_query',
            description: 'Execute SQL queries against Amazon Redshift with OAuth authentication',
            inputSchema: {
              type: 'object',
              properties: {
                sql: {
                  type: 'string',
                  description: 'SQL query to execute',
                },
                host: {
                  type: 'string',
                  description: 'Redshift cluster endpoint (e.g., cluster.region.redshift.amazonaws.com)',
                },
                port: {
                  type: 'number',
                  default: 5439,
                  description: 'Redshift port number',
                },
                database: {
                  type: 'string',
                  description: 'Database name',
                },
                tenantId: {
                  type: 'string',
                  description: 'Azure AD tenant ID',
                },
                clientId: {
                  type: 'string',
                  description: 'Azure AD application/client ID',
                },
                region: {
                  type: 'string',
                  description: 'AWS region (e.g., us-east-1)',
                },
                scope: {
                  type: 'string',
                  description: 'OAuth scope (optional, defaults to DBeaver format)',
                },
                clusterId: {
                  type: 'string',
                  description: 'Redshift cluster ID (optional)',
                },
              },
              required: ['sql', 'host', 'database', 'tenantId', 'clientId', 'region'],
            },
          },
          {
            name: 'redshift_describe_tables',
            description: 'Get schema information for Redshift tables',
            inputSchema: {
              type: 'object',
              properties: {
                host: {
                  type: 'string',
                  description: 'Redshift cluster endpoint',
                },
                port: {
                  type: 'number',
                  default: 5439,
                },
                database: {
                  type: 'string',
                  description: 'Database name',
                },
                tenantId: {
                  type: 'string',
                  description: 'Azure AD tenant ID',
                },
                clientId: {
                  type: 'string',
                  description: 'Azure AD application/client ID',
                },
                region: {
                  type: 'string',
                  description: 'AWS region',
                },
                schema: {
                  type: 'string',
                  description: 'Schema name (optional, defaults to public)',
                },
                table: {
                  type: 'string',
                  description: 'Specific table name (optional, lists all if not provided)',
                },
              },
              required: ['host', 'database', 'tenantId', 'clientId', 'region'],
            },
          },
          {
            name: 'redshift_test_connection',
            description: 'Test Redshift connection and OAuth authentication',
            inputSchema: {
              type: 'object',
              properties: {
                host: {
                  type: 'string',
                  description: 'Redshift cluster endpoint',
                },
                port: {
                  type: 'number',
                  default: 5439,
                },
                database: {
                  type: 'string',
                  description: 'Database name',
                },
                tenantId: {
                  type: 'string',
                  description: 'Azure AD tenant ID',
                },
                clientId: {
                  type: 'string',
                  description: 'Azure AD application/client ID',
                },
                region: {
                  type: 'string',
                  description: 'AWS region',
                },
              },
              required: ['host', 'database', 'tenantId', 'clientId', 'region'],
            },
          },
          {
            name: 'redshift_setup_jdbc',
            description: 'Setup and verify JDBC environment for Redshift connectivity',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'redshift_query':
            return await this.handleQuery(args as any);
          
          case 'redshift_describe_tables':
            return await this.handleDescribeTables(args as any);
          
          case 'redshift_test_connection':
            return await this.handleTestConnection(args as any);
          
          case 'redshift_setup_jdbc':
            return await this.handleSetupJDBC();
          
          default:
            throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${errorMessage}`);
      }
    });
  }

  /**
   * Execute SQL query against Redshift
   */
  private async handleQuery(args: RedshiftConfig & { sql: string }) {
    const options: RedshiftSSLOptions = {
      host: args.host,
      port: args.port || 5439,
      database: args.database,
      tenantId: args.tenantId,
      clientId: args.clientId,
      scope: args.scope || `openid api://${args.clientId}/jdbc_login`,
      redirectUri: 'http://localhost:7890/redshift/',
      region: args.region,
      clusterId: args.clusterId || '',
      sql: args.sql,
    };

    try {
      const result = await this.redshiftTool.executeQuery(options);
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              rowCount: result.rowCount,
              columns: result.columns,
              rows: result.rows,
              executedAt: new Date().toISOString(),
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : String(error),
              timestamp: new Date().toISOString(),
            }, null, 2),
          },
        ],
      };
    }
  }

  /**
   * Describe tables in the Redshift database
   */
  private async handleDescribeTables(args: RedshiftConfig & { schema?: string; table?: string }) {
    const schema = args.schema || 'public';
    const tableFilter = args.table ? `AND table_name = '${args.table}'` : '';
    
    const sql = `
      SELECT 
        table_schema,
        table_name,
        column_name,
        data_type,
        is_nullable,
        column_default,
        ordinal_position
      FROM information_schema.columns 
      WHERE table_schema = '${schema}' ${tableFilter}
      ORDER BY table_name, ordinal_position
    `;

    return await this.handleQuery({ ...args, sql });
  }

  /**
   * Test Redshift connection
   */
  private async handleTestConnection(args: RedshiftConfig) {
    try {
      const isConnected = await this.redshiftTool.testConnection({
        host: args.host,
        port: args.port || 5439,
        database: args.database,
        tenantId: args.tenantId,
        clientId: args.clientId,
        scope: args.scope || `openid api://${args.clientId}/jdbc_login`,
        redirectUri: 'http://localhost:7890/redshift/',
        region: args.region,
        clusterId: args.clusterId || '',
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: isConnected,
              message: isConnected 
                ? 'Successfully connected to Redshift cluster with OAuth authentication'
                : 'Failed to connect to Redshift cluster',
              timestamp: new Date().toISOString(),
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : String(error),
              timestamp: new Date().toISOString(),
            }, null, 2),
          },
        ],
      };
    }
  }

  /**
   * Setup JDBC environment
   */
  private async handleSetupJDBC() {
    try {
      await this.redshiftTool.setupJDBC();
      
      const setupCheck = await new RedshiftJDBCHelper().checkSetup();
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: setupCheck.isReady,
              message: setupCheck.isReady 
                ? 'JDBC environment is ready for Redshift connectivity'
                : 'JDBC setup incomplete',
              missingComponents: setupCheck.missingComponents,
              timestamp: new Date().toISOString(),
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : String(error),
              timestamp: new Date().toISOString(),
            }, null, 2),
          },
        ],
      };
    }
  }

  /**
   * Start the MCP server
   */
  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Redshift MCP Server started successfully');
  }
}

// Start the server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const server = new RedshiftMCPServer();
  server.start().catch((error) => {
    console.error('Failed to start Redshift MCP server:', error);
    process.exit(1);
  });
}

export { RedshiftMCPServer };
