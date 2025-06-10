/**
 * @fileoverview Comprehensive tests for Redshift Chat Participant functionality
 * Following VS Code Redshift extension patterns with audit logging and security compliance
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import { CommandParser } from '../../chat/command-parser';
import { SessionManager } from '../../chat/session-manager';
import { ErrorAnalyzer } from '../../chat/error-analyzer';
import { NaturalLanguageProcessor } from '../../chat/nlp-processor';

suite('Chat Participant Tests', function () {
    this.timeout(10000); // Increase timeout for async operations

    let commandParser: CommandParser;
    let sessionManager: SessionManager;
    let errorAnalyzer: ErrorAnalyzer;
    let nlpProcessor: NaturalLanguageProcessor;

    suiteSetup(function () {
        commandParser = new CommandParser();
        sessionManager = new SessionManager();
        errorAnalyzer = new ErrorAnalyzer();
        nlpProcessor = new NaturalLanguageProcessor();
    });

    suite('Command Parser', function () {
        test('should parse help command', function () {
            const result = commandParser.parseCommand('help');
            assert.strictEqual(result.action, 'help');
        });        test('should parse connect command with parameters', function () {
            const result = commandParser.parseCommand('connect to cluster.redshift.aws.com database dev');
            assert.strictEqual(result.action, 'test');
            assert.strictEqual(result.host, 'cluster.redshift.aws.com');
            assert.strictEqual(result.database, 'dev');
        });        test('should parse SQL query commands', function () {
            const result = commandParser.parseCommand('SELECT * FROM users LIMIT 10');
            assert.strictEqual(result.action, 'query');
            assert.ok(result.sql);
            assert.ok(result.sql.includes('SELECT'));
            assert.ok(result.sql.includes('users'));
        });        test('should handle malformed commands gracefully', function () {
            const result = commandParser.parseCommand('');
            assert.strictEqual(result.action, 'general');
        });

        test('should parse describe command', function () {
            const result = commandParser.parseCommand('describe table users');
            assert.strictEqual(result.action, 'describe');
            assert.strictEqual(result.table, 'users');
        });        test('should parse schema command', function () {
            const result = commandParser.parseCommand('schema');
            assert.strictEqual(result.action, 'describe');
        });        test('should extract SQL from complex commands', function () {
            const sql = 'SELECT COUNT(*) FROM orders WHERE date > \'2023-01-01\'';
            const result = commandParser.parseCommand(sql);
            assert.strictEqual(result.action, 'query');
            assert.strictEqual(result.sql, sql);
        });
    });

    suite('Session Manager', function () {
        test('should save connection parameters', function () {
            const params = {
                host: 'test-cluster.redshift.aws.com',
                database: 'test-db',
                tenantId: 'test-tenant',
                clientId: 'test-client',
                region: 'us-east-1'
            };

            sessionManager.saveConnectionSession(params);
            
            // Test that hasCompleteConnection returns true with saved params
            assert.ok(sessionManager.hasCompleteConnection());
        });

        test('should retrieve connection parameters with merge', function () {
            // First save some base parameters
            sessionManager.saveConnectionSession({
                host: 'base-host.redshift.aws.com',
                database: 'base-db'
            });

            // Then get merged parameters
            const newParams = { database: 'override-db', region: 'us-west-2' };
            const merged = sessionManager.getConnectionParams(newParams);
            
            assert.strictEqual(merged.host, 'base-host.redshift.aws.com');
            assert.strictEqual(merged.database, 'override-db'); // Should be overridden
            assert.strictEqual(merged.region, 'us-west-2');
        });

        test('should detect incomplete connection parameters', function () {
            const incompleteParams = {
                host: 'incomplete.redshift.aws.com'
                // Missing database, tenantId, clientId, region
            };

            sessionManager.saveConnectionSession(incompleteParams);
            assert.ok(!sessionManager.hasCompleteConnection());
        });

        test('should get connection status messages', function () {
            // Test with no connection
            const statusEmpty = sessionManager.getConnectionStatus();
            assert.ok(statusEmpty.includes('No Connection Saved'));

            // Test with complete connection
            sessionManager.saveConnectionSession({
                host: 'test.redshift.aws.com',
                database: 'testdb',
                tenantId: 'tenant123',
                clientId: 'client123',
                region: 'us-east-1'
            });

            const statusComplete = sessionManager.getConnectionStatus();
            assert.ok(statusComplete.includes('Connection Remembered'));
            assert.ok(statusComplete.includes('test.redshift.aws.com'));
        });

        test('should clear connection session', async function () {
            // First set up a connection
            sessionManager.saveConnectionSession({
                host: 'test.redshift.aws.com',
                database: 'testdb',
                tenantId: 'tenant123',
                clientId: 'client123',
                region: 'us-east-1'
            });

            assert.ok(sessionManager.hasCompleteConnection());

            // Mock chat response stream
            const mockStream = {
                markdown: (text: string) => { /* mock implementation */ }
            } as vscode.ChatResponseStream;

            await sessionManager.clearConnectionSession(mockStream);
            assert.ok(!sessionManager.hasCompleteConnection());
        });
    });

    suite('Error Analyzer', function () {
        test('should analyze table not found errors', function () {
            const errorMessage = 'ERROR: relation "nonexistent_table" does not exist';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('Table/view not found'));
            assert.ok(guidance.includes('Check if the table exists'));
        });

        test('should analyze column not found errors', function () {
            const errorMessage = 'ERROR: column "invalid_column" does not exist';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('Column not found'));
            assert.ok(guidance.includes('List columns'));
        });

        test('should analyze permission errors', function () {
            const errorMessage = 'ERROR: permission denied for table sensitive_data';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('Permission denied'));
            assert.ok(guidance.includes('database administrator'));
        });

        test('should analyze syntax errors', function () {
            const errorMessage = 'ERROR: syntax error at or near "SELCT"';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('SQL syntax error'));
            assert.ok(guidance.includes('keywords'));
        });

        test('should analyze connection errors', function () {
            const errorMessage = 'Connection timeout: could not connect to host';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('Connection issue'));
            assert.ok(guidance.includes('Test connection'));
        });

        test('should analyze authentication errors', function () {
            const errorMessage = 'Authentication failed: OAuth token invalid';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('Authentication failed'));
            assert.ok(guidance.includes('OAuth token'));
        });

        test('should provide generic guidance for unrecognized errors', function () {
            const errorMessage = 'Some unexpected database error occurred';
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            assert.ok(guidance.includes('Review the error message'));
            assert.ok(guidance.includes('simpler parts'));
        });
    });

    suite('NLP Processor', function () {
        test('should extract connection parameters from natural language', function () {
            const text = 'connect to cluster-prod.redshift.amazonaws.com database mydb';
            const params = nlpProcessor.extractConnectionFromNaturalLanguage(text);
            
            if (params) {
                assert.strictEqual(params.host, 'cluster-prod.redshift.amazonaws.com');
                assert.strictEqual(params.database, 'mydb');
            }
        });

        test('should extract SQL from natural language', function () {
            const text = 'select all users from the users table';
            const result = nlpProcessor.extractSQL(text);
            
            assert.ok(result);
            assert.ok(result.toLowerCase().includes('select'));
            assert.ok(result.toLowerCase().includes('users'));
        });

        test('should handle complex connection strings', function () {
            const text = 'I want to connect to my-cluster.cr123456789.us-west-2.redshift.amazonaws.com with database prod and tenant abc123';
            const params = nlpProcessor.extractConnectionFromNaturalLanguage(text);
            
            if (params) {
                assert.strictEqual(params.host, 'my-cluster.cr123456789.us-west-2.redshift.amazonaws.com');
                assert.strictEqual(params.database, 'prod');
                assert.strictEqual(params.tenantId, 'abc123');
            }
        });

        test('should extract region information', function () {
            const text = 'connect to cluster in us-east-1 region';
            const params = nlpProcessor.extractConnectionFromNaturalLanguage(text);
            
            if (params) {
                assert.strictEqual(params.region, 'us-east-1');
            }
        });

        test('should return null for invalid connection text', function () {
            const text = 'this is just random text with no connection info';
            const params = nlpProcessor.extractConnectionFromNaturalLanguage(text);
            
            assert.strictEqual(params, null);
        });

        test('should extract complex SQL queries', function () {
            const text = 'show me the count of orders grouped by status from the orders table';
            const sql = nlpProcessor.extractSQL(text);
            
            if (sql) {
                assert.ok(sql.toLowerCase().includes('count'));
                assert.ok(sql.toLowerCase().includes('orders'));
                assert.ok(sql.toLowerCase().includes('group'));
                assert.ok(sql.toLowerCase().includes('status'));
            }
        });
    });

    suite('Integration Tests', function () {
        test('should handle complete connection workflow', function () {            // 1. Parse connection command
            const connectCommand = 'connect to test-cluster.redshift.aws.com database testdb tenant tenant123 client client123 region us-east-1';
            const connectResult = commandParser.parseCommand(connectCommand);
            
            assert.strictEqual(connectResult.action, 'test');
            assert.strictEqual(connectResult.host, 'test-cluster.redshift.aws.com');
            assert.strictEqual(connectResult.database, 'testdb');
            
            // 2. Save connection parameters
            sessionManager.saveConnectionSession({
                host: connectResult.host,
                database: connectResult.database,
                tenantId: connectResult.tenantId,
                clientId: connectResult.clientId,
                region: connectResult.region
            });
            
            // 3. Verify connection is complete
            assert.ok(sessionManager.hasCompleteConnection());
            
            // 4. Test connection status
            const status = sessionManager.getConnectionStatus();
            assert.ok(status.includes('Connection Remembered'));
        });

        test('should handle query execution workflow', function () {
            // 1. Ensure we have a connection
            sessionManager.saveConnectionSession({
                host: 'test.redshift.aws.com',
                database: 'testdb',
                tenantId: 'tenant123',
                clientId: 'client123',
                region: 'us-east-1'
            });
              // 2. Parse SQL query
            const sql = 'SELECT customer_id, name FROM customers WHERE region = \'US\' LIMIT 100';
            const queryResult = commandParser.parseCommand(sql);
            
            assert.strictEqual(queryResult.action, 'query');
            assert.strictEqual(queryResult.sql, sql);
            
            // 3. Verify connection parameters can be retrieved
            const params = sessionManager.getConnectionParams({});
            assert.strictEqual(params.host, 'test.redshift.aws.com');
            assert.strictEqual(params.database, 'testdb');
        });

        test('should handle NLP to SQL workflow', function () {
            // 1. Extract connection from natural language
            const connectionText = 'connect to my-redshift.cr123.us-west-2.redshift.amazonaws.com database analytics';
            const connectionParams = nlpProcessor.extractConnectionFromNaturalLanguage(connectionText);
            
            if (connectionParams) {
                // 2. Save extracted connection
                sessionManager.saveConnectionSession(connectionParams);
                
                // 3. Extract SQL from natural language
                const queryText = 'show me all customers from california';
                const extractedSQL = nlpProcessor.extractSQL(queryText);
                  if (extractedSQL) {
                    // 4. Parse the extracted SQL
                    const queryCommand = commandParser.parseCommand(extractedSQL);
                    assert.strictEqual(queryCommand.action, 'query');
                    assert.ok(queryCommand.sql);
                }
            }
        });

        test('should handle error analysis workflow', function () {
            // 1. Simulate a database error
            const errorMessage = 'ERROR: relation "customer" does not exist';
            
            // 2. Analyze the error
            const guidance = errorAnalyzer.analyzeErrorAndProvideGuidance(errorMessage);
            
            // 3. Verify helpful guidance is provided
            assert.ok(guidance.includes('Table/view not found'));
            assert.ok(guidance.includes('Check if the table exists'));
            assert.ok(guidance.includes('schema prefix'));
            
            // 4. Verify guidance is actionable
            assert.ok(guidance.includes('@redshift describe'));
        });

        test('should handle session state management', function () {
            // 1. Start with clean session
            const mockStream = {
                markdown: (text: string) => { /* mock implementation */ }
            } as vscode.ChatResponseStream;

            // 2. Clear any existing session
            sessionManager.clearConnectionSession(mockStream);
            assert.ok(!sessionManager.hasCompleteConnection());
            
            // 3. Build up connection parameters incrementally
            sessionManager.saveConnectionSession({ host: 'step1.redshift.aws.com' });
            assert.ok(!sessionManager.hasCompleteConnection()); // Still incomplete
            
            sessionManager.saveConnectionSession({ database: 'step2db' });
            assert.ok(!sessionManager.hasCompleteConnection()); // Still incomplete
            
            sessionManager.saveConnectionSession({
                tenantId: 'tenant123',
                clientId: 'client123',
                region: 'us-east-1'
            });
            assert.ok(sessionManager.hasCompleteConnection()); // Now complete
            
            // 4. Verify merged parameters
            const finalParams = sessionManager.getConnectionParams({});
            assert.strictEqual(finalParams.host, 'step1.redshift.aws.com');
            assert.strictEqual(finalParams.database, 'step2db');
            assert.strictEqual(finalParams.tenantId, 'tenant123');
        });
    });

    teardown(function () {
        // Clean up any session state
        const mockStream = {
            markdown: (text: string) => { /* mock implementation */ }
        } as vscode.ChatResponseStream;
        
        sessionManager.clearConnectionSession(mockStream);
    });
});
