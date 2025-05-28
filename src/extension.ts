// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { Client } from 'pg';
import { RedshiftJDBCOAuthTool } from './redshift-jdbc-oauth-tool';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export async function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "custom-dbcode-redshift-driver" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('custom-dbcode-redshift-driver.helloWorld', () => {
		// The code you place here will be executed every time your command is executed
		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from Custom dbcode Redshift Driver!');
	});

	context.subscriptions.push(disposable);

    // Register the custom dbcode Redshift driver
    registerRedshiftDbcodeDriver(context);

    // Add a command to manually register the driver
    const registerDriverCmd = vscode.commands.registerCommand('custom-dbcode-redshift-driver.registerDriver', async () => {
        await tryRegisterRedshiftDbcodeDriver(context);
    });
    context.subscriptions.push(registerDriverCmd);

    // Watch for dbcode activation and register automatically
    const dbcodeExtensionId = 'dbcode.dbcode';
    const dbcodeExt = vscode.extensions.getExtension(dbcodeExtensionId);
    if (dbcodeExt) {
        if (!dbcodeExt.isActive) {
            await dbcodeExt.activate();
        }
        await tryRegisterRedshiftDbcodeDriver(context);
    }
}

// --- Custom dbcode Redshift Driver Registration Scaffold ---

/**
 * Attempts to register a custom Redshift driver with dbcode if the extension is available.
 * This is a robust scaffold for future ODBC/OAuth logic and secure credential handling.
 */
async function registerRedshiftDbcodeDriver(context: vscode.ExtensionContext, retryCount = 0) {
    vscode.window.showInformationMessage('Starting Redshift driver registration...');
    console.log('Starting Redshift driver registration...');
    let dbcode = vscode.extensions.getExtension('ms-vscode.dbcode');
    if (!dbcode) {
        dbcode = vscode.extensions.getExtension('dbcode.dbcode');
    }
    if (!dbcode) {
        const allExtensions = vscode.extensions.all.map(ext => ext.id).join(', ');
        vscode.window.showWarningMessage('dbcode extension is not installed. Custom Redshift driver not registered. Installed extensions: ' + allExtensions);
        console.warn('dbcode extension not found. Installed extensions:', allExtensions);
        return;
    }
    if (!dbcode.isActive) {
        vscode.window.showWarningMessage('dbcode is installed but not yet active. Please open the dbcode panel (View: dbcode) and then retry this command.');
        console.warn('dbcode extension is installed but not yet active.');
        return;
    }
    if (!dbcode.exports || typeof dbcode.exports.getDriverRegistry !== 'function') {
        if (retryCount < 5) {
            const nextRetry = retryCount + 1;
            vscode.window.showWarningMessage(`dbcode driver registry API not available. Retrying registration in 1s... (Attempt ${nextRetry}/5)`);
            setTimeout(() => registerRedshiftDbcodeDriver(context, nextRetry), 1000);
        } else {
            vscode.window.showErrorMessage('dbcode driver registry API not available after multiple attempts. Driver not registered.');
            console.error('dbcode driver registry API not available after multiple attempts.');
        }
        return;
    }
    const registry = dbcode.exports.getDriverRegistry();
    if (!registry || typeof registry.registerDriver !== 'function') {
        vscode.window.showErrorMessage('dbcode driver registry object or registerDriver method not found.');
        console.error('dbcode driver registry object or registerDriver method not found.');
        return;
    }
    try {
        // Read Redshift/OAuth config from VS Code settings
        const config = vscode.workspace.getConfiguration();
        const redshiftConfig = {
            host: config.get<string>('customDbcodeRedshiftDriver.host'),
            port: config.get<number>('customDbcodeRedshiftDriver.port'),
            database: config.get<string>('customDbcodeRedshiftDriver.database'),
            user: config.get<string>('customDbcodeRedshiftDriver.user'),
            oauthClientId: config.get<string>('customDbcodeRedshiftDriver.oauthClientId'),
            oauthClientSecret: config.get<string>('customDbcodeRedshiftDriver.oauthClientSecret'),
            oauthAuthUrl: config.get<string>('customDbcodeRedshiftDriver.oauthAuthUrl'),
            oauthTokenUrl: config.get<string>('customDbcodeRedshiftDriver.oauthTokenUrl'),
            oauthScope: config.get<string>('customDbcodeRedshiftDriver.oauthScope'),
        };
        // Minimal driver object for dbcode
        const redshiftDriver = {
            id: 'redshift-jdbc-oauth',
            displayName: 'Amazon Redshift (JDBC/OAuth)',
            connect: async (connectionConfig: any = redshiftConfig) => {
                // Use the JDBC approach for authentic Redshift SSO
                const jdbcTool = new RedshiftJDBCOAuthTool();
                
                try {
                    // Test connection first
                    const isConnected = await jdbcTool.testConnection({
                        host: connectionConfig.host,
                        port: connectionConfig.port || 5439,
                        database: connectionConfig.database,
                        tenantId: connectionConfig.oauthTenantId || 'a428b46f-c29b-4a6c-85f1-8e05c10b6671',
                        clientId: connectionConfig.oauthClientId || '1a94da56-e32a-4220-859c-7609072f3bc2',
                        scope: connectionConfig.oauthScope || 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login',
                        redirectUri: 'http://localhost:7890/redshift/',
                        region: connectionConfig.region || 'eu-west-1',
                        clusterId: connectionConfig.clusterId
                    });
                    
                    if (!isConnected) {
                        throw new Error('Failed to connect to Redshift');
                    }
                    
                    vscode.window.showInformationMessage('Redshift JDBC connection established!');
                    
                    return {
                        query: async (sql: string) => {
                            const result = await jdbcTool.executeQuery({
                                host: connectionConfig.host,
                                port: connectionConfig.port || 5439,
                                database: connectionConfig.database,
                                tenantId: connectionConfig.oauthTenantId || 'a428b46f-c29b-4a6c-85f1-8e05c10b6671',
                                clientId: connectionConfig.oauthClientId || '1a94da56-e32a-4220-859c-7609072f3bc2',
                                scope: connectionConfig.oauthScope || 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login',
                                redirectUri: 'http://localhost:7890/redshift/',
                                region: connectionConfig.region || 'eu-west-1',
                                clusterId: connectionConfig.clusterId,
                                sql
                            });
                            
                            // Convert JDBC result to dbcode format
                            return {
                                rows: result.rows.map(row => {
                                    const obj: any = {};
                                    result.columns.forEach((col, idx) => {
                                        obj[col.name] = row[idx];
                                    });
                                    return obj;
                                }),
                                fields: result.columns.map(col => ({
                                    name: col.name,
                                    dataTypeID: col.type
                                }))
                            };
                        },
                        close: async () => {
                            // JDBC connections are closed automatically after each query
                        }
                    };
                } catch (error) {
                    vscode.window.showErrorMessage(`Redshift connection failed: ${error}`);
                    throw error;
                }
            }
        };
        // Register the driver and log the result
        try {
            registry.registerDriver(redshiftDriver);
            vscode.window.showInformationMessage('Redshift driver registered with dbcode!');
            console.log('Redshift driver registered with dbcode!');
        } catch (regErr) {
            vscode.window.showErrorMessage('Failed to register Redshift driver: ' + String(regErr));
            console.error('Failed to register Redshift driver:', regErr);
        }
    } catch (err) {
        vscode.window.showErrorMessage('Error registering Redshift driver: ' + String(err));
        console.error('Error registering Redshift driver:', err);
    }
    vscode.window.showInformationMessage('dbcode extension detected. Redshift driver scaffold ready for ODBC/OAuth logic.');
}

async function tryRegisterRedshiftDbcodeDriver(context: vscode.ExtensionContext) {
    const dbcodeExt = vscode.extensions.getExtension('dbcode.dbcode');
    if (dbcodeExt && dbcodeExt.isActive && dbcodeExt.exports && typeof dbcodeExt.exports.getDriverRegistry === 'function') {
        const registry = dbcodeExt.exports.getDriverRegistry();
        if (registry && typeof registry.registerDriver === 'function') {
            registerRedshiftDbcodeDriver(context);
        } else {
            console.warn('dbcode driver registry API not available. Driver not registered.');
        }
    } else {
        console.warn('dbcode driver registry API not available. Driver not registered.');
    }
}

// This method is called when your extension is deactivated
export function deactivate() {}
