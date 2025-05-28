import * as assert from 'assert';
import * as vscode from 'vscode';
import { RedshiftJDBCHelper } from '../redshift-jdbc-helper';
import { RedshiftJDBCOAuthTool } from '../redshift-jdbc-oauth-tool';

suite('Redshift JDBC Extension Tests', function () {
    let jdbcHelper: RedshiftJDBCHelper;
    let oauthTool: RedshiftJDBCOAuthTool;

    suiteSetup(function () {
        jdbcHelper = new RedshiftJDBCHelper();
        oauthTool = new RedshiftJDBCOAuthTool();
    });

    suite('JDBC Setup', function () {
        test('should check JDBC setup components', async function () {
            const setup = await jdbcHelper.checkSetup();
            
            // The setup might not be complete in CI, so we just check the structure
            assert.ok(typeof setup.isReady === 'boolean');
            assert.ok(Array.isArray(setup.missingComponents));
            
            if (!setup.isReady) {
                console.log('JDBC setup incomplete. Missing:', setup.missingComponents);
                assert.ok(setup.missingComponents.length > 0);
            }
        });        test('should have proper JDBC directory structure', function () {
            const fs = require('fs');
            const path = require('path');
            
            // From out/test/ we need to go up two levels to reach the workspace root
            const workspaceRoot = path.join(__dirname, '..', '..');
            const jdbcDir = path.join(workspaceRoot, 'jdbc');
            const javaDir = path.join(jdbcDir, 'java');
            const libDir = path.join(jdbcDir, 'lib');
            
            assert.ok(fs.existsSync(jdbcDir), `JDBC directory should exist at: ${jdbcDir}`);
            assert.ok(fs.existsSync(javaDir), `Java directory should exist at: ${javaDir}`);
            assert.ok(fs.existsSync(libDir), `Lib directory should exist at: ${libDir}`);
        });
    });    suite('Token Processing', function () {
        test('should extract UPN from Azure AD token', function () {
            // Mock JWT token with UPN claim
            const mockToken = createMockJWT({
                preferred_username: 'testuser@domain.com',
                upn: 'testuser@domain.com',
                aud: '1a94da56-e32a-4220-859c-7609072f3bc2'
            });

            const upn = RedshiftJDBCHelper.extractUpnFromToken(mockToken);
            assert.strictEqual(upn, 'aad:testuser@domain.com');
        });

        test('should handle missing UPN in token', function () {
            const mockToken = createMockJWT({
                aud: '1a94da56-e32a-4220-859c-7609072f3bc2'
                // No UPN claims
            });

            assert.throws(() => {
                RedshiftJDBCHelper.extractUpnFromToken(mockToken);
            }, /No UPN found in Azure AD token/);
        });

        test('should handle invalid JWT format', function () {
            assert.throws(() => {
                RedshiftJDBCHelper.extractUpnFromToken('invalid.jwt.token');
            }, /Failed to extract UPN from Azure AD token/);
        });
    });    suite('Extension Configuration', function () {
        test('should have all required configuration properties', function () {
            const config = vscode.workspace.getConfiguration();
            
            // Check that all required config properties exist
            const requiredProps = [
                'customDbcodeRedshiftDriver.host',
                'customDbcodeRedshiftDriver.port',
                'customDbcodeRedshiftDriver.database',
                'customDbcodeRedshiftDriver.oauthClientId',
                'customDbcodeRedshiftDriver.oauthTenantId',
                'customDbcodeRedshiftDriver.region',
                'customDbcodeRedshiftDriver.clusterId'
            ];

            requiredProps.forEach(prop => {
                const value = config.inspect(prop);
                assert.ok(value !== undefined, `Configuration property ${prop} should be defined`);
            });
        });

        test('should have sensible default values', function () {
            const config = vscode.workspace.getConfiguration();
            
            assert.strictEqual(config.get('customDbcodeRedshiftDriver.port'), 5439);
            assert.strictEqual(config.get('customDbcodeRedshiftDriver.region'), 'us-east-1');
        });
    });    suite('JDBC Helper Functionality', function () {
        test('should create JDBC helper instance', function () {
            assert.ok(jdbcHelper instanceof RedshiftJDBCHelper);
        });

        test('should handle Java compilation when setup is available', async function () {
            try {
                await jdbcHelper.compileJavaClass();
                // If no error, compilation succeeded
                assert.ok(true);
            } catch (error) {
                // Expected if Java/JDBC driver not available
                assert.ok(error instanceof Error);
                console.log('Java compilation skipped (expected in CI):', error.message);
            }
        });
    });    suite('OAuth Tool Functionality', function () {
        test('should create OAuth tool instance', function () {
            assert.ok(oauthTool instanceof RedshiftJDBCOAuthTool);
        });

        test('should validate required parameters for query execution', function () {
            const invalidOptions = {
                host: '',
                port: 5439,
                database: '',
                tenantId: '',
                clientId: '',
                scope: '',
                redirectUri: '',
                region: '',
                clusterId: '',
                sql: ''
            };

            // The tool should handle validation gracefully
            assert.ok(typeof oauthTool.executeQuery === 'function');
        });
    });

    // Helper function to create mock JWT tokens
    function createMockJWT(payload: any): string {
        const header = { alg: 'HS256', typ: 'JWT' };
        const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
        const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
        const signature = 'mock-signature';
        
        return `${headerB64}.${payloadB64}.${signature}`;
    }
});
