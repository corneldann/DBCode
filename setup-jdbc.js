#!/usr/bin/env node

/**
 * Complete setup script for Redshift JDBC extension
 * Handles JDBC driver download, Java compilation, and testing
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

class RedshiftJDBCSetup {
  constructor() {
    this.rootDir = __dirname;
    this.jdbcDir = path.join(this.rootDir, 'jdbc');
    this.libDir = path.join(this.jdbcDir, 'lib');
    this.javaDir = path.join(this.jdbcDir, 'java');
    this.javaLibDir = path.join(this.javaDir, 'lib');
  }

  async run() {
    console.log('🚀 Starting Redshift JDBC Extension Setup');
    console.log('==========================================\n');

    try {
      await this.checkPrerequisites();
      await this.downloadJDBCDriver();
      await this.compileJavaClasses();
      await this.runTests();
      
      console.log('\n✅ Setup completed successfully!');
      console.log('\nNext steps:');
      console.log('1. Press F5 in VS Code to launch Extension Development Host');
      console.log('2. Open dbcode panel in the development host');
      console.log('3. Run "Register Redshift Driver" command');
      console.log('4. Configure your Redshift connection in VS Code settings');
      
    } catch (error) {
      console.error('\n❌ Setup failed:', error.message);
      process.exit(1);
    }
  }

  async checkPrerequisites() {
    console.log('📋 Checking prerequisites...');
    
    // Check Java
    try {
      const javaVersion = await this.runCommand('java', ['-version']);
      console.log('  ✓ Java found');
    } catch (e) {
      throw new Error('Java not found. Please install Java 8 or higher.');
    }

    // Check javac
    try {
      await this.runCommand('javac', ['-version']);
      console.log('  ✓ Java compiler found');
    } catch (e) {
      throw new Error('Java compiler (javac) not found. Please install JDK.');
    }

    // Check Node.js dependencies
    if (!fs.existsSync(path.join(this.rootDir, 'node_modules'))) {
      console.log('  ⚠️  Node.js dependencies not found. Running npm install...');
      await this.runCommand('npm', ['install'], { cwd: this.rootDir });
    }
    console.log('  ✓ Node.js dependencies found');

    console.log('');
  }

  async downloadJDBCDriver() {
    console.log('📦 Setting up JDBC driver...');
    
    // Create directories
    if (!fs.existsSync(this.libDir)) {
      fs.mkdirSync(this.libDir, { recursive: true });
    }

    const jdbcJar = path.join(this.libDir, 'redshift-jdbc42-2.1.0.33.jar');
    
    if (fs.existsSync(jdbcJar)) {
      console.log('  ✓ JDBC driver already exists');
    } else {
      console.log('  ⚠️  JDBC driver not found');
      console.log('\n  📝 Manual download required:');
      console.log('     1. Visit: https://docs.aws.amazon.com/redshift/latest/mgmt/jdbc20-download.html');
      console.log('     2. Download: redshift-jdbc42-2.1.0.33.jar');
      console.log('     3. Place in:', this.libDir);
      console.log('     4. Rerun this setup script');
      throw new Error('JDBC driver not found. Please download manually.');
    }

    console.log('');
  }

  async compileJavaClasses() {
    console.log('⚙️  Compiling Java classes...');
    
    if (!fs.existsSync(this.javaLibDir)) {
      fs.mkdirSync(this.javaLibDir, { recursive: true });
    }

    const javaFile = path.join(this.javaDir, 'RedshiftSSO.java');
    const jdbcJar = path.join(this.libDir, 'redshift-jdbc42-2.1.0.33.jar');
    
    const args = [
      '-cp', jdbcJar,
      javaFile,
      '-d', this.javaLibDir
    ];

    await this.runCommand('javac', args);
    console.log('  ✓ Java classes compiled successfully');
    console.log('');
  }

  async runTests() {
    console.log('🧪 Running setup tests...');
    
    // Test Java class
    const classFile = path.join(this.javaLibDir, 'RedshiftSSO.class');
    if (!fs.existsSync(classFile)) {
      throw new Error('RedshiftSSO.class not found after compilation');
    }
    console.log('  ✓ Java class compiled correctly');

    // Test Node.js compilation
    try {
      await this.runCommand('npm', ['run', 'compile'], { cwd: this.rootDir });
      console.log('  ✓ TypeScript compilation successful');
    } catch (e) {
      throw new Error('TypeScript compilation failed');
    }

    console.log('  ✓ All tests passed');
    console.log('');
  }

  async runCommand(command, args, options = {}) {
    return new Promise((resolve, reject) => {
      const process = spawn(command, args, {
        stdio: 'pipe',
        ...options
      });

      let stdout = '';
      let stderr = '';

      process.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          resolve(stdout);
        } else {
          reject(new Error(`Command failed with code ${code}: ${stderr || stdout}`));
        }
      });

      process.on('error', (error) => {
        reject(new Error(`Failed to start command: ${error.message}`));
      });
    });
  }
}

// Run setup if called directly
if (require.main === module) {
  const setup = new RedshiftJDBCSetup();
  setup.run().catch(() => process.exit(1));
}

module.exports = { RedshiftJDBCSetup };
