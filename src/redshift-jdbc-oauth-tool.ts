import * as http from 'http';
import * as https from 'https';
import * as crypto from 'crypto';
import { URL } from 'url';
import { RedshiftJDBCHelper, RedshiftJDBCOptions, RedshiftQueryResult } from './redshift-jdbc-helper';

export interface RedshiftSSLOptions {
  host: string;
  port: number;
  database: string;
  tenantId: string;
  clientId: string;
  clientSecret?: string; // Optional for confidential clients
  scope?: string; // Optional - will default to DBeaver format: "openid api://{clientId}/jdbc_login"
  redirectUri: string;
  region: string;
  clusterId: string;
  sql: string;
}

/**
 * Enhanced Redshift OAuth tool using official JDBC driver
 * Provides 100% compatibility with DBeaver SSO flow
 */
export class RedshiftJDBCOAuthTool {
  private jdbcHelper: RedshiftJDBCHelper;
  constructor() {
    this.jdbcHelper = new RedshiftJDBCHelper();
  }

  /**
   * Opens the OAuth URL in the default browser using dynamic import
   */
  private async openBrowserForOAuth(url: string): Promise<void> {
    console.log('Full OAuth URL:', url);
    
    try {
      const { default: open } = await import('open');
      await open(url);
      console.log('✅ Browser opened successfully');
    } catch (error) {
      throw new Error(`Browser opening failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Performs complete OAuth flow and executes SQL query using JDBC
   */
  public async executeQuery(options: RedshiftSSLOptions): Promise<RedshiftQueryResult> {
    console.log('Starting Redshift JDBC OAuth flow...');
    
    // 1. Check JDBC setup
    const setupCheck = await this.jdbcHelper.checkSetup();
    if (!setupCheck.isReady) {
      throw new Error(`JDBC setup incomplete. Missing components:\n${setupCheck.missingComponents.join('\n')}\n\nRun 'npm run setup-jdbc' to complete setup.`);
    }    // 2. Perform OAuth flow using EXACT DBeaver format ONLY
    console.log('Starting OAuth flow with EXACT DBeaver format...');
    const accessToken = await this.performExactDBeaverOAuthFlow(options);
    
    console.log('Azure AD token acquired successfully');
    
    // 3. Extract UPN from token for Redshift username
    const redshiftUser = RedshiftJDBCHelper.extractUpnFromToken(accessToken);
    console.log(`Using Redshift user: ${redshiftUser}`);    // 4. Execute query using JDBC
    console.log('Executing query via JDBC...');
    
    // Use the full DBeaver scope format that was working
    const dbeaverScope = options.scope || `openid api://${options.clientId}/jdbc_login`;
    
    const result = await this.jdbcHelper.executeQuery({
      host: options.host,
      port: options.port,
      database: options.database,
      user: redshiftUser,
      accessToken,
      clientId: options.clientId,
      tenantId: options.tenantId,
      scope: dbeaverScope,  // Use the same scope that worked in OAuth
      sql: options.sql
    });

    console.log(`Query completed. Returned ${result.rowCount} rows.`);
    return result;
  }  /**
   * Performs OAuth flow using EXACT DBeaver format ONLY
   * No fallbacks, no alternatives - pure DBeaver compatibility
   */
  private async performExactDBeaverOAuthFlow(options: RedshiftSSLOptions): Promise<string> {
    return new Promise((resolve, reject) => {
      // Generate random state parameter for security (matching DBeaver format - 10 chars)
      const state = crypto.randomBytes(5).toString('hex'); // DBeaver uses 10-character lowercase hex
      
      // Parse redirect URI to get port
      const redirectUrl = new URL(options.redirectUri);
      const port = parseInt(redirectUrl.port) || 7890;      // Build OAuth URL with EXACT DBeaver parameters (NO PKCE)
      const authUrl = new URL(`https://login.microsoftonline.com/${options.tenantId}/oauth2/v2.0/authorize`);
        // Use DBeaver scope format by default: "openid api://{client_id}/jdbc_login"
      // Allow override via options.scope for compatibility
      const dbeaverScope = options.scope || `openid api://${options.clientId}/jdbc_login`;
      
      // Ensure redirect URI has trailing slash (DBeaver format)
      const redirectUri = options.redirectUri.endsWith('/') ? options.redirectUri : options.redirectUri + '/';
      
      authUrl.searchParams.set('scope', dbeaverScope);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('response_mode', 'form_post');
      authUrl.searchParams.set('client_id', options.clientId);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('state', state);
      
      // NO PKCE parameters - DBeaver doesn't use them      console.log('OAuth URL (EXACT DBeaver format):', authUrl.toString());
      console.log('DBeaver scope format:', dbeaverScope);
      console.log('Redirect URI (with trailing slash):', redirectUri);
      console.log('State:', state);        // Create HTTP server to handle callback
      const server = http.createServer((req, res) => {
        let responseSent = false;
        
        if (req.method === 'POST' && req.url === redirectUrl.pathname) {
          let body = '';
          req.on('data', chunk => body += chunk);
          req.on('end', async () => {
            
            try {
              const params = new URLSearchParams(body);
              const code = params.get('code');
              const returnedState = params.get('state');
              
              // Verify state parameter
              if (returnedState !== state) {
                throw new Error('State parameter mismatch - possible CSRF attack');
              }
              
              if (!code) {
                throw new Error('No authorization code received');
              }
              
              console.log('=== TOKEN EXCHANGE DEBUG (DBeaver style - NO PKCE) ===');
              console.log('Authorization code received:', code ? 'present' : 'missing');
              console.log('State verified:', returnedState === state);
              
              // Exchange code for token using DBeaver's method (NO PKCE)
              const tokenUrl = `https://login.microsoftonline.com/${options.tenantId}/oauth2/v2.0/token`;
              
              // Create form data for token exchange
              const tokenParams = new URLSearchParams();
              tokenParams.append('grant_type', 'authorization_code');
              tokenParams.append('client_id', options.clientId);
              tokenParams.append('code', code);
              tokenParams.append('redirect_uri', redirectUri); // Use the corrected URI with trailing slash
              // NO code_verifier - DBeaver doesn't use PKCE
              
              console.log('Token exchange URL:', tokenUrl);
              console.log('Token exchange body:', tokenParams.toString());
              console.log('Individual parameters:');
              console.log('  grant_type:', tokenParams.get('grant_type'));
              console.log('  client_id:', tokenParams.get('client_id'));              console.log('  code:', tokenParams.get('code') ? 'present' : 'missing');
              console.log('  redirect_uri:', tokenParams.get('redirect_uri'));
              console.log('NO PKCE parameters (DBeaver style)');
              console.log('====================================');
                try {                // Create a Promise-based HTTPS request to replace fetch
                const tokenResponsePromise = new Promise<{status: number, data: any, text: string}>((resolve, reject) => {
                  const postData = tokenParams.toString();
                  const url = new URL(tokenUrl);
                  
                  const options = {
                    hostname: url.hostname,
                    port: url.port || 443,
                    path: url.pathname,
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/x-www-form-urlencoded',
                      'Accept': 'application/json',
                      'Content-Length': Buffer.byteLength(postData)
                    }
                  };
                  
                  const req = https.request(options, (res) => {
                    let responseData = '';
                    res.on('data', (chunk) => {
                      responseData += chunk;
                    });
                    
                    res.on('end', () => {
                      try {
                        const jsonData = JSON.parse(responseData);
                        resolve({
                          status: res.statusCode || 0,
                          data: jsonData,
                          text: responseData
                        });
                      } catch (parseError) {
                        resolve({
                          status: res.statusCode || 0,
                          data: null,
                          text: responseData
                        });
                      }
                    });
                  });
                  
                  req.on('error', (error) => {
                    reject(error);
                  });
                  
                  req.write(postData);
                  req.end();
                });
                
                const tokenResponse = await tokenResponsePromise;
                
                console.log('Token response status:', tokenResponse.status);
                console.log('Token response data:', tokenResponse.text);
                
                if (tokenResponse.status !== 200) {
                  console.error('DBeaver OAuth token exchange failed:', tokenResponse.text);
                  
                  if (!responseSent) {
                    res.writeHead(500, { 'Content-Type': 'text/html' });
                    res.end(`
                      <html>
                        <body>
                          <h1>Authentication Failed</h1>
                          <p>Token exchange failed: ${tokenResponse.text}</p>
                        </body>
                      </html>
                    `);
                    responseSent = true;
                  }
                  
                  server.close();
                  reject(new Error(`DBeaver OAuth token exchange failed (${tokenResponse.status}): ${tokenResponse.text}`));
                  return;
                }
                
                console.log('Token exchange successful!');
                
                // Send success response
                if (!responseSent) {
                  res.writeHead(200, { 'Content-Type': 'text/html' });
                  res.end(`
                    <html>
                      <body>
                        <h1>Authentication Successful!</h1>
                        <p>You can now close this browser window and return to VS Code.</p>
                        <script>
                          setTimeout(() => {
                            window.close();
                          }, 2000);
                        </script>
                      </body>
                    </html>
                  `);
                  responseSent = true;
                }
                
                server.close();
                resolve(tokenResponse.data.access_token);
                
              } catch (fetchError) {
                console.error('Token exchange request failed:', fetchError);
                
                if (!responseSent) {
                  res.writeHead(500, { 'Content-Type': 'text/html' });
                  res.end(`
                    <html>
                      <body>
                        <h1>Authentication Failed</h1>
                        <p>Network error during token exchange: ${fetchError}</p>
                      </body>
                    </html>
                  `);
                  responseSent = true;
                }
                
                server.close();
                reject(fetchError);
              }
                } catch (error) {
              if (!responseSent) {
                res.writeHead(500, { 'Content-Type': 'text/html' });
                res.end(`
                  <html>
                    <body>
                      <h1>Authentication Failed</h1>
                      <p>Error: ${error}</p>
                    </body>
                  </html>
                `);
                responseSent = true;
              }
              server.close();
              reject(error);
            }
          });        } else {
          if (!responseSent) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end(`
              <html>
                <body>
                  <h1>Not Found</h1>
                  <p>Invalid callback URL</p>
                </body>
              </html>
            `);
            responseSent = true;
          }
        }});      server.listen(port, () => {
        console.log(`OAuth callback server listening on port ${port}`);
        console.log('Opening browser for authentication...');
          // Open browser in a separate async function
        this.openBrowserForOAuth(authUrl.toString()).catch((error: Error) => {
          console.error('Failed to open browser automatically:', error.message);
          console.log('\n🌐 MANUAL BROWSER REQUIRED:');
          console.log('Please copy and paste this URL into your browser:');
          console.log(authUrl.toString());
        });
      });
      
      server.on('error', (error) => {
        reject(new Error(`Failed to start OAuth server: ${error.message}`));
      });    });
  }

  /**
   * Compiles Java classes and downloads JDBC driver if needed
   */
  public async setupJDBC(): Promise<void> {
    console.log('Setting up JDBC environment...');
    
    try {
      // Try to compile Java class
      await this.jdbcHelper.compileJavaClass();
      console.log('Java class compiled successfully');
    } catch (e) {
      console.error('Java compilation failed:', e);
      throw new Error('Failed to compile Java class. Ensure javac is available and JDBC driver is downloaded.');
    }

    const setupCheck = await this.jdbcHelper.checkSetup();
    if (setupCheck.isReady) {
      console.log('JDBC setup completed successfully');
    } else {
      console.log('JDBC setup incomplete. Missing:', setupCheck.missingComponents);
      throw new Error('JDBC setup failed');
    }
  }

  /**
   * Tests the JDBC connection without executing a query
   */
  public async testConnection(options: Omit<RedshiftSSLOptions, 'sql'>): Promise<boolean> {
    try {
      const testResult = await this.executeQuery({
        ...options,
        sql: 'SELECT 1'
      });
      return testResult.rowCount >= 0;
    } catch (e) {
      console.error('Connection test failed:', e);
      return false;
    }
  }
}

/**
 * Legacy function for backward compatibility
 * @deprecated Use RedshiftJDBCOAuthTool class instead
 */
export async function runRedshiftQueryWithJDBC(options: RedshiftSSLOptions): Promise<RedshiftQueryResult> {
  const tool = new RedshiftJDBCOAuthTool();
  return tool.executeQuery(options);
}
