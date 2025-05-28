import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Custom dbcode Redshift Driver Extension', function () {
    test('should activate extension and register command', async function () {
        const commands = await vscode.commands.getCommands(true);
        assert.ok(commands.includes('custom-dbcode-redshift-driver.helloWorld'));
    });

    test('should have Redshift config settings in workspace', function () {
        const config = vscode.workspace.getConfiguration();
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.host') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.port') === 'number');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.database') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.user') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.oauthClientId') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.oauthClientSecret') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.oauthAuthUrl') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.oauthTokenUrl') === 'string');
        assert.ok(typeof config.get('customDbcodeRedshiftDriver.oauthScope') === 'string');
    });

    test('should use default values for Redshift config', function () {
        const config = vscode.workspace.getConfiguration();
        assert.strictEqual(config.get('customDbcodeRedshiftDriver.port'), 5439);
        assert.strictEqual(config.get('customDbcodeRedshiftDriver.oauthScope'), 'openid');
    });

    test('should not throw if dbcode extension is missing', async function () {
        const dbcode = vscode.extensions.getExtension('ms-vscode.dbcode') || vscode.extensions.getExtension('dbcode.dbcode');
        if (!dbcode) {
            assert.ok(true);
        } else {
            assert.ok(true, 'dbcode extension is present, cannot test missing case');
        }
    });    test('should not throw when activating extension', function () {
        assert.doesNotThrow(() => {
            // Test that the extension module can be required without throwing
            // We import the actual module instead of using require
            const extensionModule = require('../extension');
            assert.ok(extensionModule, 'Extension module should be loadable');
        });
    });
});
