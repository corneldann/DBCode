/**
 * GitHub Copilot Agent Tool for Amazon Redshift Connectivity
 * 
 * This file registers a Copilot tool that provides Redshift database access
 * with OAuth SSO authentication and 100% DBeaver compatibility.
 * 
 * Features:
 * - OAuth authentication with Azure AD
 * - JDBC connectivity using official Redshift driver
 * - Schema introspection and metadata discovery
 * - Query execution with structured results
 * - Production-ready error handling
 */

import * as vscode from 'vscode';
import { RedshiftJDBCOAuthTool, RedshiftSSLOptions } from './redshift-jdbc-oauth-tool';

/**
 * Redshift connection parameters for Copilot tool
 */
interface RedshiftToolParameters {
  action: 'query' | 'describe' | 'test' | 'setup';
  sql?: string;
  host: string;
  port?: number;
  database: string;
  tenantId: string;
  clientId: string;
  region: string;
  scope?: string;
  clusterId?: string;
  schema?: string;
  table?: string;
}

/**
 * GitHub Copilot Tool for Redshift connectivity
 */
export class RedshiftCopilotTool implements vscode.LanguageModelTool<RedshiftToolParameters> {
  private redshiftTool: RedshiftJDBCOAuthTool;

  constructor() {
    this.redshiftTool = new RedshiftJDBCOAuthTool();
  }

  async invoke(
    options: vscode.LanguageModelToolInvocationOptions<RedshiftToolParameters>,
    _token: vscode.CancellationToken
  ): Promise<vscode.LanguageModelToolResult> {
    const { action, sql, host, port = 5439, database, tenantId, clientId, region, scope, clusterId, schema, table } = options.input;

    try {
      switch (action) {
        case 'query':
          return await this.executeQuery({ sql, host, port, database, tenantId, clientId, region, scope, clusterId });
        
        case 'describe':
          return await this.describeTables({ host, port, database, tenantId, clientId, region, scope, clusterId, schema, table });
        
        case 'test':
          return await this.testConnection({ host, port, database, tenantId, clientId, region, scope, clusterId });
        
        case 'setup':
          return await this.setupJDBC();
        
        default:
          throw new Error(`Unknown action: ${action}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(`❌ **Redshift Tool Error**\n\n\`\`\`\n${errorMessage}\n\`\`\``)
      ]);
    }
  }

  /**
   * Execute SQL query against Redshift
   */
  private async executeQuery(params: {
    sql?: string;
    host: string;
    port: number;
    database: string;
    tenantId: string;
    clientId: string;
    region: string;
    scope?: string;
    clusterId?: string;
  }): Promise<vscode.LanguageModelToolResult> {
    if (!params.sql) {
      throw new Error('SQL query is required for query action');
    }

    const options: RedshiftSSLOptions = {
      host: params.host,
      port: params.port,
      database: params.database,
      tenantId: params.tenantId,
      clientId: params.clientId,
      scope: params.scope || `openid api://${params.clientId}/jdbc_login`,
      redirectUri: 'http://localhost:7890/redshift/',
      region: params.region,
      clusterId: params.clusterId || '',
      sql: params.sql,
    };

    const result = await this.redshiftTool.executeQuery(options);

    // Format results for Copilot
    const formattedResult = {
      success: true,
      query: params.sql,
      rowCount: result.rowCount,
      columns: result.columns,
      rows: result.rows.slice(0, 10), // Limit to first 10 rows for display
      totalRows: result.rows.length,
      executedAt: new Date().toISOString(),
    };

    const markdown = `✅ **Redshift Query Executed Successfully**

**Query:** \`${params.sql}\`

**Results:** ${result.rowCount} rows returned

\`\`\`json
${JSON.stringify(formattedResult, null, 2)}
\`\`\`

**Sample Data (first 10 rows):**
| ${result.columns.map(col => col.name).join(' | ')} |
| ${result.columns.map(() => '---').join(' | ')} |
${result.rows.slice(0, 10).map(row => `| ${row.join(' | ')} |`).join('\n')}
`;

    return new vscode.LanguageModelToolResult([
      new vscode.LanguageModelTextPart(markdown)
    ]);
  }

  /**
   * Describe tables in Redshift database
   */
  private async describeTables(params: {
    host: string;
    port: number;
    database: string;
    tenantId: string;
    clientId: string;
    region: string;
    scope?: string;
    clusterId?: string;
    schema?: string;
    table?: string;
  }): Promise<vscode.LanguageModelToolResult> {
    const options: RedshiftSSLOptions = {
      host: params.host,
      port: params.port,
      database: params.database,
      tenantId: params.tenantId,
      clientId: params.clientId,
      scope: params.scope || `openid api://${params.clientId}/jdbc_login`,
      redirectUri: 'http://localhost:7890/redshift/',
      region: params.region,
      clusterId: params.clusterId || '',
      sql: this.buildDescribeQuery(params.schema, params.table),
    };

    const result = await this.redshiftTool.executeQuery(options);

    const markdown = `📋 **Redshift Schema Information**

**Database:** ${params.database}
**Schema:** ${params.schema || 'public'}
${params.table ? `**Table:** ${params.table}` : '**All Tables**'}

**Found ${result.rowCount} items:**

| Table | Column | Type | Nullable | Default |
| --- | --- | --- | --- | --- |
${result.rows.map(row => `| ${row.join(' | ')} |`).join('\n')}

\`\`\`json
${JSON.stringify({
  success: true,
  schema: params.schema || 'public',
  table: params.table || 'all',
  columnCount: result.rowCount,
  metadata: result.rows,
  queriedAt: new Date().toISOString(),
}, null, 2)}
\`\`\`
`;

    return new vscode.LanguageModelToolResult([
      new vscode.LanguageModelTextPart(markdown)
    ]);
  }
  /**
   * Test Redshift connection
   */
  private async testConnection(params: {
    host: string;
    port: number;
    database: string;
    tenantId: string;
    clientId: string;
    region: string;
    scope?: string;
    clusterId?: string;  }): Promise<vscode.LanguageModelToolResult> {
    const options = {
      host: params.host,
      port: params.port,
      database: params.database,
      tenantId: params.tenantId,
      clientId: params.clientId,
      scope: params.scope || `openid api://${params.clientId}/jdbc_login`,
      redirectUri: 'http://localhost:7890/redshift/',
      region: params.region,
      clusterId: params.clusterId || '',
    };

    const isConnected = await this.redshiftTool.testConnection(options);

    const status = isConnected ? '✅ SUCCESS' : '❌ FAILED';
    const markdown = `🔗 **Redshift Connection Test**

**Status:** ${status}

**Connection Details:**
- **Host:** ${params.host}:${params.port}
- **Database:** ${params.database}
- **Region:** ${params.region}
- **OAuth:** Azure AD (${params.tenantId})

${isConnected 
  ? '✅ **Connection established successfully!** OAuth authentication and JDBC connectivity are working.' 
  : '❌ **Connection failed.** Please check your credentials and network connectivity.'
}

\`\`\`json
${JSON.stringify({
  success: isConnected,
  host: params.host,
  port: params.port,
  database: params.database,
  region: params.region,
  authenticationType: 'OAuth/Azure AD',
  testedAt: new Date().toISOString(),
}, null, 2)}
\`\`\`
`;

    return new vscode.LanguageModelToolResult([
      new vscode.LanguageModelTextPart(markdown)
    ]);
  }

  /**
   * Setup JDBC environment
   */
  private async setupJDBC(): Promise<vscode.LanguageModelToolResult> {
    try {
      await this.redshiftTool.setupJDBC();
      
      const markdown = `🔧 **JDBC Setup Completed**

✅ **Status:** Ready for Redshift connectivity

**What was configured:**
- ✅ Amazon Redshift JDBC driver (v2.1.0.25)
- ✅ Java compilation environment
- ✅ OAuth/SSO authentication components
- ✅ DBeaver compatibility layer

**Next Steps:**
1. Use \`test\` action to verify connectivity
2. Use \`query\` action to execute SQL
3. Use \`describe\` action to explore schema

\`\`\`json
${JSON.stringify({
  success: true,
  status: 'JDBC environment ready',
  driver: 'redshift-jdbc42-2.1.0.25.jar',
  compatibility: 'DBeaver SSO compatible',
  setupAt: new Date().toISOString(),
}, null, 2)}
\`\`\`
`;

      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(markdown)
      ]);
    } catch (error) {
      throw new Error(`JDBC setup failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Build SQL query for describing tables/columns
   */
  private buildDescribeQuery(schema?: string, table?: string): string {
    const schemaFilter = schema ? `AND table_schema = '${schema}'` : "AND table_schema = 'public'";
    const tableFilter = table ? `AND table_name = '${table}'` : '';

    return `
      SELECT 
        table_name,
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_catalog = current_database()
      ${schemaFilter}
      ${tableFilter}
      ORDER BY table_name, ordinal_position
    `;
  }
}

/**
 * Register Redshift tool with GitHub Copilot
 */
export function registerRedshiftCopilotTool(context: vscode.ExtensionContext): void {
  const redshiftTool = new RedshiftCopilotTool();
  
  // Register the tool with Copilot
  const toolRegistration = vscode.lm.registerTool('redshift-connector', redshiftTool);
  context.subscriptions.push(toolRegistration);

  console.log('✅ Redshift Copilot tool registered successfully');
  vscode.window.showInformationMessage('🚀 Redshift Copilot tool is now available!');
}
