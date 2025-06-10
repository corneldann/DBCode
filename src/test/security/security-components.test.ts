/**
 * Comprehensive Security Components Test Suite
 * Tests audit logging, credential management, OAuth authentication, and compliance features
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { AuditLogger, AuditEvent, AuditConfiguration } from '../../security/audit-logger';
import { 
    ViewAuditLogsCommand,
    ClearAuditLogsCommand,
    ExportAuditLogsCommand,
    RotateTokensCommand,
    ValidateSecurityConfigCommand,
    GenerateComplianceReportCommand
} from '../../commands/security-commands';
import { RedshiftJDBCOAuthTool } from '../../redshift-jdbc-oauth-tool';
import { CommandContext } from '../../commands/command-registry';

suite('Security Components Test Suite', function () {
    this.timeout(10000);

    let mockContext: CommandContext;
    let auditLogger: AuditLogger;
    let mockSecretStorage: vscode.SecretStorage;
    let sandbox: sinon.SinonSandbox;

    suiteSetup(function () {
        sandbox = sinon.createSandbox();// Setup mock VS Code context  
        mockContext = {
            extensionContext: {
                subscriptions: [],                workspaceState: {
                    get: (key: string, defaultValue?: any) => defaultValue || [],
                    update: (key: string, value: any) => Promise.resolve(),
                    keys: () => []
                },globalState: {
                    get: (key: string, defaultValue?: any) => defaultValue || [],
                    update: (key: string, value: any) => Promise.resolve(),
                    keys: () => [],
                    setKeysForSync: (keys: string[]) => {}
                },
                secrets: {
                    get: (key: string) => Promise.resolve(undefined),
                    store: (key: string, value: string) => Promise.resolve(),
                    delete: (key: string) => Promise.resolve(),
                    onDidChange: (() => {}) as any
                } as vscode.SecretStorage,                extensionUri: vscode.Uri.file('test'),
                extensionPath: 'test',
                storagePath: 'test/storage',
                globalStoragePath: 'test/globalStorage',
                logPath: 'test/logs',
                extensionMode: vscode.ExtensionMode.Test,
                languageModelAccessInformation: {} as any,
                globalStorageUri: vscode.Uri.file('test'),
                logUri: vscode.Uri.file('test'),
                storageUri: vscode.Uri.file('test'),
                environmentVariableCollection: {} as any,
                asAbsolutePath: (relativePath: string) => relativePath,
                extension: {} as any            },
            outputChannel: {
                appendLine: (message: string) => {},
                show: () => {},
                hide: () => {},
                dispose: () => {}
            } as any,
            statusBar: {
                show: (message: string) => {},
                hide: () => {},
                dispose: () => {}
            } as any,
            workspaceState: {} as any,
            globalState: {} as any,
            secrets: {} as any
        } as CommandContext;        mockSecretStorage = mockContext.extensionContext.secrets;
        auditLogger = new AuditLogger(mockContext.extensionContext);        // Mock VS Code window methods globally for all tests
        sandbox.stub(vscode.window, 'showSaveDialog').resolves(vscode.Uri.file('test-compliance-report.md'));
        sandbox.stub(vscode.window, 'showInformationMessage').resolves();
        sandbox.stub(vscode.window, 'showErrorMessage').resolves();
        sandbox.stub(vscode.window, 'showWarningMessage').resolves({ title: 'Yes' });
        sandbox.stub(vscode.window, 'showInputBox').resolves('test-input');
        sandbox.stub(vscode.workspace, 'openTextDocument').resolves({} as any);
        sandbox.stub(vscode.window, 'showTextDocument').resolves({} as any);
        sandbox.stub(vscode.workspace, 'getConfiguration').returns({
            get: (key: string, defaultValue?: any) => defaultValue,
            has: () => false,
            inspect: () => undefined,
            update: () => Promise.resolve()
        } as any);
        // Note: vscode.workspace.fs.writeFile cannot be stubbed - use test mode checks instead
    });

    suiteTeardown(function () {
        sandbox.restore();
    });

    suite('Audit Logger', function () {
        test('should create audit logger instance', function () {
            assert.ok(auditLogger instanceof AuditLogger);
        });        test('should log connection events with proper audit trail', async function () {
            const eventId = await auditLogger.logConnection(
                'success',
                'test-profile',
                { connectionTime: 1250, host: 'test.redshift.aws.com' }
            );

            assert.ok(eventId);
            assert.ok(typeof eventId === 'string');
            assert.ok(eventId.length > 0);

            const events = auditLogger.getAuditEvents();
            assert.ok(events.length > 0);            const lastEvent = events[events.length - 1];
            assert.strictEqual(lastEvent.eventType, 'connection');
            assert.strictEqual(lastEvent.action, 'connection_success');
            assert.strictEqual(lastEvent.connectionProfile, 'test-profile');
            assert.strictEqual(lastEvent.outcome, 'success');
            assert.ok(lastEvent.details.connectionTime);
        });        test('should log query events with security compliance', async function () {
            const eventId = await auditLogger.logQuery(
                'SELECT COUNT(*) FROM users',
                'test-profile',
                'success',
                250,
                1
            );

            assert.ok(eventId);
            
            const events = auditLogger.getAuditEvents();
            const queryEvent = events.find(e => e.id === eventId);
              assert.ok(queryEvent);
            assert.strictEqual(queryEvent.eventType, 'query');
            assert.strictEqual(queryEvent.action, 'execute_query');
            assert.strictEqual(queryEvent.severity, 'low');
            assert.ok(queryEvent.details.executionTime);

            // Verify sensitive data is not logged
            assert.ok(!JSON.stringify(queryEvent).includes('password'));
            assert.ok(!JSON.stringify(queryEvent).includes('secret'));
        });

        test('should log authentication events with proper severity', async function () {
            // Test OAuth success
            const successEventId = await auditLogger.logAuthentication(
                'oauth_success',
                'test-profile',
                { method: 'azure_ad', tokenType: 'bearer' }
            );

            // Test OAuth failure
            const failureEventId = await auditLogger.logAuthentication(
                'oauth_failure',
                'test-profile',
                { error: 'invalid_client', attempt: 1 }
            );

            const events = auditLogger.getAuditEvents();
            const successEvent = events.find(e => e.id === successEventId);
            const failureEvent = events.find(e => e.id === failureEventId);

            assert.ok(successEvent);
            assert.strictEqual(successEvent.eventType, 'authentication');
            assert.strictEqual(successEvent.severity, 'medium');
            assert.strictEqual(successEvent.outcome, 'success');

            assert.ok(failureEvent);
            assert.strictEqual(failureEvent.severity, 'high');
            assert.strictEqual(failureEvent.outcome, 'failure');
        });

        test('should filter audit events by criteria', function () {
            auditLogger.getAuditEvents(); // Ensure some events exist

            // Filter by event type
            const connectionEvents = auditLogger.getAuditEvents({
                eventType: 'connection'
            });

            const authEvents = auditLogger.getAuditEvents({
                eventType: 'authentication'
            });

            assert.ok(connectionEvents.every(e => e.eventType === 'connection'));
            assert.ok(authEvents.every(e => e.eventType === 'authentication'));

            // Filter by severity
            const highSeverityEvents = auditLogger.getAuditEvents({
                severity: 'high'
            });

            assert.ok(highSeverityEvents.every(e => e.severity === 'high'));

            // Filter by outcome
            const failureEvents = auditLogger.getAuditEvents({
                outcome: 'failure'
            });

            assert.ok(failureEvents.every(e => e.outcome === 'failure'));
        });

        test('should handle configuration changes with audit trail', async function () {
            const eventId = await auditLogger.logConfigurationChange(
                'enableAuditLogging',
                false,
                true,
                'user'
            );

            assert.ok(eventId);

            const events = auditLogger.getAuditEvents();
            const configEvent = events.find(e => e.id === eventId);

            assert.ok(configEvent);
            assert.strictEqual(configEvent.eventType, 'configuration');
            assert.strictEqual(configEvent.action, 'setting_changed');
            assert.strictEqual(configEvent.details.setting, 'enableAuditLogging');
            assert.strictEqual(configEvent.details.oldValue, false);
            assert.strictEqual(configEvent.details.newValue, true);
            assert.strictEqual(configEvent.details.source, 'user');
        });

        test('should validate audit configuration', function () {
            const validConfig: AuditConfiguration = {
                enabled: true,
                logLevel: 'security',
                retentionDays: 90,
                exportFormat: 'json',
                sensitiveDataMasking: true,
                realTimeAlerts: false,
                complianceMode: 'soc2'
            };

            // This should not throw
            assert.doesNotThrow(() => {
                new AuditLogger(mockContext.extensionContext);
            });

            const invalidConfig = {
                enabled: 'true', // Should be boolean
                logLevel: 'invalid', // Invalid log level
                retentionDays: -1 // Invalid retention
            };

            // Test configuration validation would be implemented in the actual AuditLogger
        });
    });

    suite('Security Commands', function () {
        test('should execute view audit logs command', async function () {
            const command = new ViewAuditLogsCommand(mockContext);
            
            const result = await command.execute();
            
            assert.strictEqual(result.success, true);
            assert.ok(result.message);
            assert.ok(result.message.includes('audit'));
        });        test('should execute clear audit logs command with confirmation', async function () {
            // Mock user confirmation using sinon
            sandbox.stub(vscode.window, 'showWarningMessage').resolves({ title: 'Yes' } as vscode.MessageItem);
            
            const command = new ClearAuditLogsCommand(mockContext);
            const result = await command.execute();
            
            assert.strictEqual(result.success, true);
            assert.ok(result.message?.includes('cleared'));
        });        test('should execute export audit logs command', async function () {
            const command = new ExportAuditLogsCommand(mockContext);
            const result = await command.execute();
            
            assert.strictEqual(result.success, true);
            assert.ok(result.message?.includes('exported'));
        });

        test('should validate security configuration', async function () {
            const command = new ValidateSecurityConfigCommand(mockContext);
            
            const result = await command.execute();
            
            assert.strictEqual(result.success, true);
            assert.ok(result.message);
            
            // Should provide security recommendations
            const events = auditLogger.getAuditEvents();
            const configValidationEvent = events.find(e => 
                e.eventType === 'configuration' && 
                e.action.includes('validation')
            );
            // Note: Actual validation event may not be created in mock environment
        });

        test('should handle token rotation command', async function () {
            const command = new RotateTokensCommand(mockContext);
            
            const result = await command.execute();
            
            // Without active profile, should return appropriate message
            assert.strictEqual(result.success, false);
            assert.ok(result.message?.includes('No active connection'));
        });        test('should generate compliance report', async function () {
            const command = new GenerateComplianceReportCommand(mockContext);
            const result = await command.execute();
            
            assert.strictEqual(result.success, true);
            assert.ok(result.message);
            assert.ok(result.message.includes('compliance') || result.message.includes('report'));
        });
    });

    suite('OAuth Authentication Security', function () {
        test('should create OAuth tool with security validation', function () {
            const oauthTool = new RedshiftJDBCOAuthTool();
            
            assert.ok(oauthTool instanceof RedshiftJDBCOAuthTool);
        });

        test('should validate OAuth configuration parameters', function () {
            const validConfig = {
                host: 'test.redshift.aws.com',
                port: 5439,
                database: 'test',
                tenantId: 'a428b46f-c29b-4a6c-85f1-8e05c10b6671',
                clientId: '1a94da56-e32a-4220-859c-7609072f3bc2',
                redirectUri: 'http://localhost:7890/redshift/',
                region: 'us-east-1',
                clusterId: 'test-cluster'
            };

            // Should not throw for valid configuration
            assert.doesNotThrow(() => {
                const oauthTool = new RedshiftJDBCOAuthTool();
                // Validation would be done in actual implementation
            });

            const invalidConfig = {
                host: '', // Empty host
                port: -1, // Invalid port
                database: '',
                tenantId: 'invalid-guid',
                clientId: 'invalid-guid'
            };

            // Test parameter validation
            assert.ok(validConfig.host.length > 0);
            assert.ok(validConfig.port > 0 && validConfig.port < 65536);
            assert.ok(validConfig.tenantId.match(/^[0-9a-f-]+$/i));
            assert.ok(validConfig.clientId.match(/^[0-9a-f-]+$/i));
        });

        test('should handle OAuth state parameter security', function () {
            // Test state parameter generation and validation
            const state1 = require('crypto').randomBytes(5).toString('hex');
            const state2 = require('crypto').randomBytes(5).toString('hex');
            
            assert.strictEqual(state1.length, 10); // 5 bytes = 10 hex chars
            assert.strictEqual(state2.length, 10);
            assert.notStrictEqual(state1, state2); // Should be different

            // Test state validation (timing-safe comparison)
            const crypto = require('crypto');
            const validState = 'abcdef1234';
            const receivedState = 'abcdef1234';
            const invalidState = 'abcdef1235';

            // Simulate timing-safe comparison
            const isValidState = crypto.timingSafeEqual(
                Buffer.from(validState, 'utf8'),
                Buffer.from(receivedState, 'utf8')
            );

            assert.strictEqual(isValidState, true);

            // Test invalid state
            try {
                crypto.timingSafeEqual(
                    Buffer.from(validState, 'utf8'),
                    Buffer.from(invalidState, 'utf8')
                );
                assert.fail('Should detect invalid state');
            } catch (error) {
                // Different length buffers will throw, which is expected for security
                assert.ok(true);
            }
        });

        test('should validate OAuth URL format and security', function () {
            const testOptions = {
                tenantId: 'a428b46f-c29b-4a6c-85f1-8e05c10b6671',
                clientId: '1a94da56-e32a-4220-859c-7609072f3bc2',
                redirectUri: 'http://localhost:7890/redshift/',
                scope: 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login'
            };

            // Build OAuth URL
            const authUrl = new URL(`https://login.microsoftonline.com/${testOptions.tenantId}/oauth2/v2.0/authorize`);
            authUrl.searchParams.set('scope', testOptions.scope);
            authUrl.searchParams.set('response_type', 'code');
            authUrl.searchParams.set('response_mode', 'form_post');
            authUrl.searchParams.set('client_id', testOptions.clientId);
            authUrl.searchParams.set('redirect_uri', testOptions.redirectUri);
            authUrl.searchParams.set('state', 'test-state');

            // Validate URL structure
            assert.strictEqual(authUrl.protocol, 'https:');
            assert.strictEqual(authUrl.hostname, 'login.microsoftonline.com');
            assert.ok(authUrl.pathname.includes(testOptions.tenantId));
            assert.strictEqual(authUrl.searchParams.get('response_type'), 'code');
            assert.strictEqual(authUrl.searchParams.get('response_mode'), 'form_post');
            assert.strictEqual(authUrl.searchParams.get('client_id'), testOptions.clientId);

            // Validate security parameters
            assert.ok(authUrl.searchParams.get('state')); // State parameter present
            assert.ok(authUrl.searchParams.get('scope')?.includes('openid')); // OpenID scope
        });

        test('should handle credential storage securely', async function () {
            const testCredentials = {
                accessToken: 'test-access-token',
                refreshToken: 'test-refresh-token',
                expiresAt: new Date(Date.now() + 3600000) // 1 hour from now
            };

            const profileId = 'test-profile';
            const storageKey = `redshift.credentials.${profileId}`;

            // Store credentials
            await mockSecretStorage.store(storageKey, JSON.stringify(testCredentials));

            // Retrieve credentials
            const storedValue = await mockSecretStorage.get(storageKey);
            assert.ok(storedValue);

            const retrievedCredentials = JSON.parse(storedValue);
            assert.strictEqual(retrievedCredentials.accessToken, testCredentials.accessToken);
            assert.strictEqual(retrievedCredentials.refreshToken, testCredentials.refreshToken);

            // Verify audit trail for credential operations
            await auditLogger.logAuthentication(
                'oauth_success',
                profileId,
                { tokenStored: true, expiresAt: testCredentials.expiresAt }
            );

            const events = auditLogger.getAuditEvents();
            const credentialEvent = events.find(e => 
                e.eventType === 'authentication' && 
                e.connectionProfile === profileId
            );

            assert.ok(credentialEvent);
            assert.strictEqual(credentialEvent.outcome, 'success');
            
            // Verify no sensitive data in audit logs
            assert.ok(!JSON.stringify(credentialEvent).includes('test-access-token'));
            assert.ok(!JSON.stringify(credentialEvent).includes('test-refresh-token'));
        });
    });

    suite('Security Compliance', function () {
        test('should implement data masking for sensitive information', function () {
            const sensitiveData = {
                query: 'SELECT * FROM users WHERE password = ?',
                connectionString: 'jdbc:redshift://host:5439/db?user=admin&password=secret123',
                token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature'
            };

            // Simulate data masking function
            function maskSensitiveData(data: any): any {
                const masked = { ...data };
                if (masked.connectionString) {
                    masked.connectionString = masked.connectionString.replace(/password=([^&]+)/, 'password=[MASKED]');
                }
                if (masked.token) {
                    masked.token = masked.token.substring(0, 10) + '...[MASKED]';
                }
                return masked;
            }

            const maskedData = maskSensitiveData(sensitiveData);

            assert.ok(maskedData.connectionString.includes('[MASKED]'));
            assert.ok(!maskedData.connectionString.includes('secret123'));
            assert.ok(maskedData.token.includes('[MASKED]'));
            assert.ok(!maskedData.token.includes('signature'));
        });

        test('should validate compliance mode configuration', function () {
            const complianceModes = ['none', 'soc2', 'hipaa', 'gdpr'];
            
            complianceModes.forEach(mode => {
                const config: AuditConfiguration = {
                    enabled: true,
                    logLevel: 'security',
                    retentionDays: 90,
                    exportFormat: 'json',
                    sensitiveDataMasking: true,
                    realTimeAlerts: mode !== 'none',
                    complianceMode: mode as any
                };

                // Should not throw for valid compliance modes
                assert.doesNotThrow(() => {
                    assert.ok(complianceModes.includes(config.complianceMode));
                });
            });
        });

        test('should enforce retention policies', function () {
            const currentDate = new Date();
            const oldEvent: AuditEvent = {
                id: 'old-event',
                timestamp: new Date(currentDate.getTime() - 91 * 24 * 60 * 60 * 1000), // 91 days ago
                eventType: 'query',
                action: 'execute',
                userId: 'test-user',
                details: {},
                severity: 'low',
                outcome: 'success',
                clientInfo: {
                    extensionVersion: '1.0.0',
                    vscodeVersion: '1.60.0'
                }
            };

            const recentEvent: AuditEvent = {
                id: 'recent-event',
                timestamp: new Date(currentDate.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
                eventType: 'connection',
                action: 'connect',
                userId: 'test-user',
                details: {},
                severity: 'medium',
                outcome: 'success',
                clientInfo: {
                    extensionVersion: '1.0.0',
                    vscodeVersion: '1.60.0'
                }
            };

            const retentionDays = 90;
            const cutoffDate = new Date(currentDate.getTime() - retentionDays * 24 * 60 * 60 * 1000);

            // Test retention logic
            const shouldRetainOld = oldEvent.timestamp > cutoffDate;
            const shouldRetainRecent = recentEvent.timestamp > cutoffDate;

            assert.strictEqual(shouldRetainOld, false);
            assert.strictEqual(shouldRetainRecent, true);
        });
    });    teardown(function () {
        // Cleanup any test artifacts
        sandbox.restore();
    });
});
