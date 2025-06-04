import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
	files: 'out/test/**/*.test.js',
	launchArgs: [
		'--disable-workspace-trust',
		'--disable-telemetry',
		'--disable-extensions'
	],
	mocha: {
		ui: 'tdd',
		timeout: 10000,
		reporter: 'spec'
	}
});
