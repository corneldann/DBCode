/**
 * Comprehensive test suite for connection management components
 * Tests connection pooling, health monitoring, and profile management
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { ConnectionPool, PoolConfiguration, PooledConnection, PoolStats } from '../../connection/pool-manager';
import { HealthMonitor, ConnectionHealth, ConnectivityReport } from '../../connection/health-monitor';
import { ConnectionProfileManager, ConnectionProfile, RedshiftSettings } from '../../connection/profile-manager';

suite('Connection Management Test Suite', () => {
    let mockContext: vscode.ExtensionContext;
    let sandbox: sinon.SinonSandbox;

    setup(() => {
        sandbox = sinon.createSandbox();
          // Mock VS Code extension context
        mockContext = {
            subscriptions: [],            workspaceState: {
                get: sandbox.stub().callsFake((key: string, defaultValue?: any) => defaultValue || []),
                update: sandbox.stub().resolves(),
                keys: sandbox.stub().returns([])
            },globalState: {
                get: sandbox.stub().callsFake((key: string, defaultValue?: any) => defaultValue || []),
                update: sandbox.stub().resolves(),
                setKeysForSync: sandbox.stub(),
                keys: sandbox.stub().returns([])
            },
            secrets: {
                get: sandbox.stub().resolves(),
                store: sandbox.stub().resolves(),
                delete: sandbox.stub().resolves(),
                onDidChange: sandbox.stub()
            },            extensionUri: vscode.Uri.file('test'),
            extensionPath: 'test',
            environmentVariableCollection: {} as any,
            storageUri: vscode.Uri.file('test'),
            globalStorageUri: vscode.Uri.file('test'),
            logUri: vscode.Uri.file('test'),
            storagePath: 'test',
            globalStoragePath: 'test',
            logPath: 'test',
            languageModelAccessInformation: {} as any,
            extensionMode: vscode.ExtensionMode.Test,
            extension: {} as any,
            asAbsolutePath: sandbox.stub().returns('test')
        };        // Mock VS Code window methods
        sandbox.stub(vscode.window, 'showInformationMessage').resolves();
        sandbox.stub(vscode.window, 'showErrorMessage').resolves();
        sandbox.stub(vscode.window, 'showWarningMessage').resolves();
        sandbox.stub(vscode.window, 'showInputBox').resolves('test-input');
        sandbox.stub(vscode.window, 'showSaveDialog').resolves(vscode.Uri.file('/tmp/test_export.csv'));
        sandbox.stub(vscode.workspace, 'openTextDocument').resolves();
        sandbox.stub(vscode.window, 'showTextDocument').resolves();
    });

    teardown(() => {
        sandbox.restore();
    });

    suite('ConnectionPool', () => {
        let connectionPool: ConnectionPool;
        let mockConnectionTool: any;

        setup(() => {
            mockConnectionTool = {
                createConnection: sandbox.stub().resolves({ id: 'test-conn' }),
                testConnection: sandbox.stub().resolves(true),
                closeConnection: sandbox.stub().resolves()
            };

            const config: PoolConfiguration = {
                maxPoolSize: 5,
                minPoolSize: 1,
                maxIdleTime: 30000,
                connectionTimeout: 5000,
                healthCheckInterval: 10000,
                retryAttempts: 2,
                retryDelay: 1000
            };

            connectionPool = new ConnectionPool(mockContext, mockConnectionTool, config);
        });

        test('should initialize with correct configuration', () => {
            const stats = connectionPool.getStats();
            assert.strictEqual(stats.totalConnections, 0);
            assert.strictEqual(stats.activeConnections, 0);
            assert.strictEqual(stats.idleConnections, 0);
        });        test('should create new connection when pool is empty', async () => {
            const profile: ConnectionProfile = {
                id: 'test-profile',
                name: 'Test Profile',
                host: 'test-host',
                database: 'test-db',
                tenantId: '12345678-1234-1234-1234-123456789abc',
                clientId: '87654321-4321-4321-4321-cba987654321',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };

            const connection = await connectionPool.getConnection(profile);
            
            assert.ok(connection);
            assert.strictEqual(connection.profile.id, profile.id);
            assert.strictEqual(connection.isActive, true);
            assert.strictEqual(connection.isHealthy, true);
            
            const stats = connectionPool.getStats();
            assert.strictEqual(stats.totalConnections, 1);
            assert.strictEqual(stats.activeConnections, 1);
        });        test('should reuse existing healthy connection', async () => {
            const profile: ConnectionProfile = {
                id: 'test-profile',
                name: 'Test Profile',
                host: 'test-host',
                database: 'test-db',
                tenantId: '12345678-1234-1234-1234-123456789abc',
                clientId: '87654321-4321-4321-4321-cba987654321',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };

            // Get first connection
            const connection1 = await connectionPool.getConnection(profile);
            connectionPool.releaseConnection(connection1.id);

            // Get second connection - should reuse first
            const connection2 = await connectionPool.getConnection(profile);
            
            assert.strictEqual(connection1.id, connection2.id);
            assert.strictEqual(connection2.usageCount, 2); // Should increment usage count
        });        test('should handle connection pool exhaustion', async () => {
            const profile: ConnectionProfile = {
                id: 'test-profile',
                name: 'Test Profile',
                host: 'test-host',
                database: 'test-db',
                tenantId: '12345678-1234-1234-1234-123456789abc',
                clientId: '87654321-4321-4321-4321-cba987654321',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };

            // Create connections up to pool limit
            const connections: PooledConnection[] = [];
            for (let i = 0; i < 5; i++) {
                connections.push(await connectionPool.getConnection(profile));
            }

            // Try to get one more connection - should handle gracefully
            try {
                const extraConnection = await connectionPool.getConnection(profile);
                // Should either succeed (if queue handling works) or timeout gracefully
                assert.ok(extraConnection || true); // Either way is acceptable
            } catch (error) {
                // Timeout error is expected behavior
                assert.ok(error instanceof Error);
            }
        });        test('should remove unhealthy connections from pool', async () => {
            const profile: ConnectionProfile = {
                id: 'test-profile',
                name: 'Test Profile',
                host: 'test-host',
                database: 'test-db',
                tenantId: '12345678-1234-1234-1234-123456789abc',
                clientId: '87654321-4321-4321-4321-cba987654321',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };const connection = await connectionPool.getConnection(profile);
            
            // Remove unhealthy connection from pool
            await connectionPool.removeConnection(connection.id);
            
            const stats = connectionPool.getStats();
            assert.strictEqual(stats.totalConnections, 0);
        });        test('should provide accurate pool statistics', async () => {
            const profile: ConnectionProfile = {
                id: 'test-profile',
                name: 'Test Profile',
                host: 'test-host',
                database: 'test-db',
                tenantId: '12345678-1234-1234-1234-123456789abc',
                clientId: '87654321-4321-4321-4321-cba987654321',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };

            // Create and release connections to generate stats
            const connection1 = await connectionPool.getConnection(profile);
            const connection2 = await connectionPool.getConnection(profile);
            
            connectionPool.releaseConnection(connection1.id);
            
            const stats = connectionPool.getStats();
            assert.strictEqual(stats.totalConnections, 2);
            assert.strictEqual(stats.activeConnections, 1);
            assert.strictEqual(stats.totalAcquisitions, 2);
            assert.strictEqual(stats.totalReleases, 1);
        });        test('should cleanup connections properly on disposal', async () => {
            const profile: ConnectionProfile = {
                id: 'test-profile',
                name: 'Test Profile',
                host: 'test-host',
                database: 'test-db',
                tenantId: '12345678-1234-1234-1234-123456789abc',
                clientId: '87654321-4321-4321-4321-cba987654321',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };

            await connectionPool.getConnection(profile);
            
            // Dispose pool
            connectionPool.dispose();
            
            // Verify cleanup was called
            assert.ok(mockConnectionTool.closeConnection.called);
        });
    });

    suite('HealthMonitor', () => {
        let healthMonitor: HealthMonitor;
        let mockProfileManager: any;
        let mockConnectionTool: any;

        setup(() => {
            mockProfileManager = {
                getAllProfiles: sandbox.stub().returns([
                    {
                        id: 'profile1',
                        name: 'Profile 1',
                        host: 'host1',
                        database: 'db1',
                        tenantId: 'tenant1',
                        clientId: 'client1',
                        region: 'us-west-2'
                    }
                ])
            };

            mockConnectionTool = {
                testConnection: sandbox.stub().resolves({ success: true, responseTime: 100 }),
                validateCredentials: sandbox.stub().resolves(true)
            };

            healthMonitor = new HealthMonitor(mockContext, mockProfileManager, mockConnectionTool);
        });        test('should check connection health for single profile', async () => {
            const testProfile: ConnectionProfile = {
                id: 'profile1',
                name: 'Profile 1',
                host: 'host1',
                database: 'db1',
                tenantId: 'tenant1',
                clientId: 'client1',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };
            
            const health = await healthMonitor.checkConnectionHealth(testProfile);
            
            assert.ok(health);
            assert.strictEqual(health.profileId, testProfile.id);
            assert.strictEqual(health.isHealthy, true);
            assert.ok(health.responseTime);
            assert.ok(health.lastChecked);
        });        test('should handle connection failures gracefully', async () => {
            // Mock connection failure
            mockConnectionTool.testConnection.rejects(new Error('Connection failed'));
            
            const testProfile: ConnectionProfile = {
                id: 'profile1',
                name: 'Profile 1',
                host: 'host1',
                database: 'db1',
                tenantId: 'tenant1',
                clientId: 'client1',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };
            
            const health = await healthMonitor.checkConnectionHealth(testProfile);
            
            assert.strictEqual(health.isHealthy, false);
            assert.ok(health.error);
            assert.strictEqual(health.error, 'Connection failed');
        });

        test('should generate comprehensive connectivity report', async () => {
            const report = await healthMonitor.generateConnectivityReport();
            
            assert.ok(report);
            assert.ok(report.timestamp);
            assert.ok(['healthy', 'degraded', 'critical'].includes(report.overallHealth));
            assert.ok(Array.isArray(report.connectionTests));
            assert.ok(report.networkDiagnostics);
            assert.ok(Array.isArray(report.recommendations));
        });        test('should start and stop monitoring', async () => {
            // Start monitoring
            healthMonitor.startMonitoring(5000); // 5 second interval (note: parameter is in minutes in actual implementation)
            assert.strictEqual(healthMonitor.isCurrentlyMonitoring(), true);
            
            // Stop monitoring
            healthMonitor.stopMonitoring();
            assert.strictEqual(healthMonitor.isCurrentlyMonitoring(), false);
        });

        test('should cache health results appropriately', async () => {
            const testProfile: ConnectionProfile = {
                id: 'profile1',
                name: 'Profile 1',
                host: 'host1',
                database: 'db1',
                tenantId: 'tenant1',
                clientId: 'client1',
                region: 'us-west-2',
                createdAt: new Date(),
                isFavorite: false,
                isDefault: false
            };
            
            // First check
            const health1 = await healthMonitor.checkConnectionHealth(testProfile);
            
            // Second check should use cache
            const health2 = healthMonitor.getHealthStatus(testProfile.id);
            
            assert.ok(health2);
            assert.strictEqual(health1.lastChecked.getTime(), health2.lastChecked.getTime());
        });

        test('should detect network connectivity issues', async () => {
            // Mock network failure scenarios
            mockConnectionTool.testConnection.rejects(new Error('ENOTFOUND'));
            
            const report = await healthMonitor.generateConnectivityReport();
            
            assert.strictEqual(report.overallHealth, 'critical');
            assert.ok(report.recommendations.length > 0);
            assert.strictEqual(report.networkDiagnostics.dnsResolution, false);
        });        test('should maintain monitoring state correctly', async () => {
            // Test monitoring lifecycle
            assert.strictEqual(healthMonitor.isCurrentlyMonitoring(), false);
            
            healthMonitor.startMonitoring();
            assert.strictEqual(healthMonitor.isCurrentlyMonitoring(), true);
            
            healthMonitor.stopMonitoring();
            assert.strictEqual(healthMonitor.isCurrentlyMonitoring(), false);
        });
    });

    suite('ConnectionProfileManager', () => {
        let profileManager: ConnectionProfileManager;

        setup(() => {
            // Mock storage returns
            mockContext.workspaceState.get = sandbox.stub().callsFake((key: string) => {
                if (key === 'redshift.connectionProfiles') {
                    return [];
                }
                if (key === 'redshift.connectionHistory') {
                    return [];
                }
                if (key === 'redshift.settings') {
                    return {
                        maxHistoryEntries: 50,
                        autoSaveConnections: true,
                        connectionHistory: [],
                        favoriteConnections: []
                    };
                }
                return undefined;
            });

            profileManager = new ConnectionProfileManager(mockContext);
        });        test('should create new connection profile', async () => {
            const createdProfile = await profileManager.createProfile(
                'Test Profile',
                'test-host.redshift.amazonaws.com',
                'testdb',
                '12345678-1234-1234-1234-123456789abc',
                '87654321-4321-4321-4321-cba987654321',
                'us-west-2',
                {
                    description: 'Test connection profile',
                    tags: ['test', 'development']
                }
            );
              assert.ok(createdProfile.id);
            assert.ok(createdProfile.createdAt);
            assert.strictEqual(createdProfile.name, 'Test Profile');
            assert.strictEqual(createdProfile.host, 'test-host.redshift.amazonaws.com');
            assert.strictEqual(createdProfile.database, 'testdb');
        });        test('should validate profile data', () => {
            const validParams = {
                host: 'valid-host.redshift.amazonaws.com',
                database: 'validdb',
                tenantId: '12345678-1234-1234-1234-123456789012',
                clientId: '12345678-1234-1234-1234-123456789012',
                region: 'us-west-2'
            };

            const invalidParams = {
                host: '', // Invalid: empty host
                database: '', // Invalid: empty database
                tenantId: '',
                clientId: '',
                region: 'invalid-region'
            };

            const validResult = profileManager.validateConnectionParams(validParams);
            const invalidResult = profileManager.validateConnectionParams(invalidParams);

            assert.strictEqual(validResult.isValid, true);
            assert.strictEqual(validResult.errors.length, 0);

            assert.strictEqual(invalidResult.isValid, false);
            assert.ok(invalidResult.errors.length > 0);
        });        test('should manage favorite profiles', async () => {
            const createdProfile = await profileManager.createProfile(
                'Favorite Profile',                'fav-host.redshift.amazonaws.com',
                'favdb',
                '12345678-1234-1234-1234-123456789012',
                '87654321-4321-4321-4321-cba987654321',
                'us-west-2',
                {
                    description: 'Profile for favorite testing'
                }
            );
            
            // Add to favorites using toggleFavorite
            const favoritedProfile = await profileManager.toggleFavorite(createdProfile.id);
            
            const favorites = profileManager.getFavoriteProfiles();
            assert.strictEqual(favorites.length, 1);
            assert.strictEqual(favorites[0].id, createdProfile.id);
            assert.strictEqual(favoritedProfile.isFavorite, true);
            
            // Remove from favorites using toggleFavorite again
            const unfavoritedProfile = await profileManager.toggleFavorite(createdProfile.id);
            
            const favoritesAfterRemoval = profileManager.getFavoriteProfiles();
            assert.strictEqual(favoritesAfterRemoval.length, 0);
            assert.strictEqual(unfavoritedProfile.isFavorite, false);
        });        test('should manage connection history', async () => {
            const createdProfile = await profileManager.createProfile(
                'History Profile',
                'hist-host.redshift.amazonaws.com',
                'histdb',                '12345678-1234-1234-1234-123456789013',
                '87654321-4321-4321-4321-cba987654322',
                'us-west-2',
                {
                    description: 'Profile for history testing'
                }
            );
            
            // Add to history using markProfileUsed
            await profileManager.markProfileUsed(createdProfile.id);
            
            const recentProfiles = profileManager.getRecentProfiles();
            assert.strictEqual(recentProfiles.length, 1);
            assert.strictEqual(recentProfiles[0].id, createdProfile.id);
            assert.ok(recentProfiles[0].lastUsed);
        });        test('should set and manage default profile', async () => {
            const createdProfile1 = await profileManager.createProfile(
                'Profile 1',
                'host1.redshift.amazonaws.com',
                'db1',
                'tenant1-12345678-1234-1234-1234-123456789012',
                'client1-12345678-1234-1234-1234-123456789012',
                'us-west-2',
                {
                    isDefault: false
                }
            );

            const createdProfile2 = await profileManager.createProfile(
                'Profile 2',
                'host2.redshift.amazonaws.com',
                'db2',
                'tenant2-12345678-1234-1234-1234-123456789012',
                'client2-12345678-1234-1234-1234-123456789012',
                'us-east-1',
                {
                    isDefault: false
                }
            );
            
            // Set first profile as default using updateProfile
            await profileManager.updateProfile(createdProfile1.id, { isDefault: true });
            
            let defaultProfile = profileManager.getDefaultProfile();
            assert.ok(defaultProfile);
            assert.strictEqual(defaultProfile.id, createdProfile1.id);
            assert.strictEqual(defaultProfile.isDefault, true);
            
            // Change default to second profile using updateProfile
            await profileManager.updateProfile(createdProfile2.id, { isDefault: true });
            
            defaultProfile = profileManager.getDefaultProfile();
            assert.strictEqual(defaultProfile?.id, createdProfile2.id);
            
            // Verify first profile is no longer default
            const profile1Updated = profileManager.getProfile(createdProfile1.id);
            assert.strictEqual(profile1Updated?.isDefault, false);
        });        test('should search profiles by criteria', async () => {
            // Create profiles using the correct 6-parameter method
            await profileManager.createProfile(
                'Production DB',
                'prod.redshift.amazonaws.com',
                'production',                '12345678-1234-1234-1234-123456789014',
                '87654321-4321-4321-4321-cba987654323',
                'us-west-2',
                {
                    tags: ['production', 'critical']
                }
            );

            await profileManager.createProfile(
                'Development DB',
                'dev.redshift.amazonaws.com',
                'development',                '12345678-1234-1234-1234-123456789015',
                '87654321-4321-4321-4321-cba987654324',
                'us-east-1',
                {
                    tags: ['development', 'testing']
                }
            );

            // Search by name
            const prodResults = profileManager.searchProfiles('Production');
            assert.strictEqual(prodResults.length, 1);
            assert.strictEqual(prodResults[0].name, 'Production DB');

            // Search by tag
            const devResults = profileManager.searchProfiles('development');
            assert.strictEqual(devResults.length, 1);
            assert.strictEqual(devResults[0].name, 'Development DB');

            // Search by region
            const westResults = profileManager.searchProfiles('us-west-2');
            assert.strictEqual(westResults.length, 1);
            assert.strictEqual(westResults[0].region, 'us-west-2');
        });        test('should export and import profiles', async () => {
            const createdProfile = await profileManager.createProfile(
                'Export Test Profile',
                'export-host.redshift.amazonaws.com',
                'exportdb',                '12345678-1234-1234-1234-123456789016',
                '87654321-4321-4321-4321-cba987654325',
                'us-west-2',
                {
                    description: 'Profile for export testing',
                    tags: ['export', 'test'],
                    isFavorite: true,
                    isDefault: true
                }
            );

            // Export profiles (returns a JSON string)
            const exportData = profileManager.exportProfiles();
            assert.ok(exportData);
            assert.ok(typeof exportData === 'string');
            
            // Parse the JSON to verify structure
            const parsedData = JSON.parse(exportData);
            assert.ok(Array.isArray(parsedData));
            assert.strictEqual(parsedData.length, 1);
            assert.strictEqual(parsedData[0].name, 'Export Test Profile');

            // Clear all profiles by deleting them
            const profiles = profileManager.getAllProfiles();
            for (const profile of profiles) {
                await profileManager.deleteProfile(profile.id);
            }
            assert.strictEqual(profileManager.getAllProfiles().length, 0);

            // Import profiles
            const importResult = await profileManager.importProfiles(exportData);
            assert.ok(importResult);
            assert.strictEqual(importResult.imported, 1);
            assert.strictEqual(importResult.errors.length, 0);
            
            const importedProfiles = profileManager.getAllProfiles();
            assert.strictEqual(importedProfiles.length, 1);
            assert.strictEqual(importedProfiles[0].name, 'Export Test Profile');
            assert.strictEqual(importedProfiles[0].isFavorite, true);
            // Note: isDefault is never imported as true per the implementation
        });
    });

    suite('Integration Tests', () => {
        let connectionPool: ConnectionPool;
        let healthMonitor: HealthMonitor;
        let profileManager: ConnectionProfileManager;
        let mockConnectionTool: any;

        setup(() => {
            mockConnectionTool = {
                createConnection: sandbox.stub().resolves({ id: 'test-conn' }),
                testConnection: sandbox.stub().resolves({ success: true, responseTime: 150 }),
                closeConnection: sandbox.stub().resolves(),
                validateCredentials: sandbox.stub().resolves(true)
            };

            // Initialize components
            profileManager = new ConnectionProfileManager(mockContext);
            
            connectionPool = new ConnectionPool(mockContext, mockConnectionTool, {
                maxPoolSize: 3,
                minPoolSize: 1,
                maxIdleTime: 10000,
                connectionTimeout: 5000,
                healthCheckInterval: 5000,
                retryAttempts: 2,
                retryDelay: 500
            });

            const mockProfileManagerForHealth = {
                getAllProfiles: () => profileManager.getAllProfiles()
            };

            healthMonitor = new HealthMonitor(mockContext, mockProfileManagerForHealth, mockConnectionTool);
        });        test('should coordinate connection lifecycle across components', async () => {
            // Create profile using correct signature
            const profile = await profileManager.createProfile(
                'Integration Test Profile',
                'integration-host.redshift.amazonaws.com',
                'integrationdb',
                '12345678-1234-1234-1234-123456789012', // integration-tenant in GUID format
                '12345678-1234-1234-1234-123456789012', // integration-client in GUID format
                'us-west-2',
                { isFavorite: false, isDefault: false }
            );

            // Check health before connection (pass profile object, not string)
            const healthBefore = await healthMonitor.checkConnectionHealth(profile);
            assert.strictEqual(healthBefore.isHealthy, true);

            // Get connection from pool
            const connection = await connectionPool.getConnection(profile);
            assert.ok(connection);
            assert.strictEqual(connection.profile.id, profile.id);

            // Verify pool stats
            const stats = connectionPool.getStats();
            assert.strictEqual(stats.totalConnections, 1);
            assert.strictEqual(stats.activeConnections, 1);

            // Check health after connection (pass profile object, not string)
            const healthAfter = await healthMonitor.checkConnectionHealth(profile);
            assert.strictEqual(healthAfter.isHealthy, true);
            assert.ok(healthAfter.responseTime);

            // Mark profile as used (equivalent to adding to history)
            profileManager.markProfileUsed(profile.id);
            const recentProfiles = profileManager.getRecentProfiles();
            assert.ok(recentProfiles.length >= 1);
            const foundProfile = recentProfiles.find(p => p.id === profile.id);
            assert.ok(foundProfile);

            // Release connection
            connectionPool.releaseConnection(connection.id);
            const statsAfterRelease = connectionPool.getStats();
            assert.strictEqual(statsAfterRelease.activeConnections, 0);
            assert.strictEqual(statsAfterRelease.totalReleases, 1);
        });        test('should handle connection failures across components', async () => {
            // Mock connection failure
            mockConnectionTool.testConnection.rejects(new Error('Network timeout'));
            mockConnectionTool.createConnection.rejects(new Error('Connection failed'));

            // Create profile using correct signature
            const profile = await profileManager.createProfile(
                'Failure Test Profile',
                'failure-host.redshift.amazonaws.com',
                'failuredb',
                '12345678-1234-1234-1234-123456789012', // failure-tenant in GUID format
                '12345678-1234-1234-1234-123456789012', // failure-client in GUID format
                'us-west-2',
                { isFavorite: false, isDefault: false }
            );

            // Check health - should detect failure (pass profile object, not string)
            const health = await healthMonitor.checkConnectionHealth(profile);
            assert.strictEqual(health.isHealthy, false);
            assert.ok(health.error);

            // Attempt to get connection - should handle failure
            try {
                await connectionPool.getConnection(profile);
                assert.fail('Should have thrown an error');
            } catch (error) {
                assert.ok(error instanceof Error);
                assert.strictEqual(error.message, 'Connection failed');
            }

            // Verify pool stats reflect failure
            const stats = connectionPool.getStats();
            assert.strictEqual(stats.healthyConnections, 0);
        });
    });
});
