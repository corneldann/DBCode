import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

export interface RedshiftJDBCOptions {
  host: string;
  port: number;
  database: string;
  user: string;
  accessToken: string;
  clientId: string;
  tenantId: string;
  scope: string;  // Add scope parameter for DBeaver compatibility
  sql: string;
}

export interface RedshiftQueryResult {
  columns: Array<{
    name: string;
    type: string;
    nullable: boolean;
  }>;
  rows: any[][];
  rowCount: number;
}

/**
 * Node.js wrapper for the Java Redshift JDBC helper
 * Provides the official JDBC driver functionality to VS Code extension
 */
export class RedshiftJDBCHelper {
  private jdbcDir: string;
  private javaClassPath: string;

  constructor() {
    this.jdbcDir = path.join(__dirname, '..', 'jdbc');
    
    // Build full classpath with all dependencies
    const libDir = path.join(this.jdbcDir, 'lib');
    const javaLib = path.join(this.jdbcDir, 'bin');  // Use bin directory for compiled classes
    
    const jarFiles = [
      'redshift-jdbc42-2.1.0.25.jar',
      'aws-java-sdk-core-1.12.577.jar',
      'aws-java-sdk-redshift-1.12.577.jar',
      'aws-java-sdk-sts-1.12.577.jar',
      'jackson-core-2.15.0.jar',
      'jackson-databind-2.15.0.jar',
      'jackson-annotations-2.15.0.jar',
      'httpclient-4.5.14.jar',
      'httpcore-4.4.16.jar',
      'commons-logging-1.2.jar',
      'commons-codec-1.15.jar'
    ];
    
    const jarPaths = jarFiles.map(jar => path.join(libDir, jar));
    this.javaClassPath = [javaLib, ...jarPaths].join(path.delimiter);
  }

  /**
   * Checks if the JDBC driver and Java class are available
   */
  public async checkSetup(): Promise<{ isReady: boolean; missingComponents: string[] }> {
    const missing: string[] = [];
    
    // Check JDBC JAR
    const jdbcJar = path.join(this.jdbcDir, 'lib', 'redshift-jdbc42-2.1.0.25.jar');
    if (!fs.existsSync(jdbcJar)) {
      missing.push('Redshift JDBC driver (run: node jdbc/install-jdbc.js)');
    }
    
    // Check compiled Java class
    const javaClass = path.join(this.jdbcDir, 'bin', 'RedshiftSSO.class');
    if (!fs.existsSync(javaClass)) {
      missing.push('Compiled Java class (run: npm run compile-java)');
    }
    
    // Check Java runtime
    try {
      await this.checkJavaVersion();
    } catch (e) {
      missing.push('Java Runtime Environment (JRE 8 or higher)');
    }
    
    return {
      isReady: missing.length === 0,
      missingComponents: missing
    };
  }

  /**
   * Executes a SQL query using the official Redshift JDBC driver
   */
  public async executeQuery(options: RedshiftJDBCOptions): Promise<RedshiftQueryResult> {
    const setupCheck = await this.checkSetup();
    if (!setupCheck.isReady) {
      throw new Error(`JDBC setup incomplete. Missing: ${setupCheck.missingComponents.join(', ')}`);
    }

    return new Promise((resolve, reject) => {      const args = [
        '-cp', this.javaClassPath,
        'RedshiftSSO',
        options.host,
        options.port.toString(),
        options.database,
        options.user,
        options.accessToken,
        options.clientId,
        options.tenantId,
        options.scope,  // Add scope parameter
        options.sql
      ];

      const javaProcess = spawn('java', args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        cwd: this.jdbcDir
      });

      let stdout = '';
      let stderr = '';

      javaProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      javaProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      javaProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Java process failed with code ${code}. Stderr: ${stderr}`));
          return;
        }

        try {
          // Parse JSON output from Java
          const result: RedshiftQueryResult = JSON.parse(stdout);
          resolve(result);
        } catch (e) {
          reject(new Error(`Failed to parse Java output: ${e}. Output: ${stdout}. Stderr: ${stderr}`));
        }
      });

      javaProcess.on('error', (error) => {
        reject(new Error(`Failed to start Java process: ${error.message}`));
      });
    });
  }

  /**
   * Compiles the Java source code
   */
  public async compileJavaClass(): Promise<void> {
    const javaFile = path.join(this.jdbcDir, 'java', 'RedshiftSSO.java');
    const outputDir = path.join(this.jdbcDir, 'bin');
    const libDir = path.join(this.jdbcDir, 'lib');
    
    // Build classpath with all JAR files
    const jarFiles = [
      'redshift-jdbc42-2.1.0.25.jar',
      'aws-java-sdk-core-1.12.577.jar',
      'aws-java-sdk-redshift-1.12.577.jar',
      'aws-java-sdk-sts-1.12.577.jar',
      'jackson-core-2.15.0.jar',
      'jackson-databind-2.15.0.jar',
      'jackson-annotations-2.15.0.jar',
      'httpclient-4.5.14.jar',
      'httpcore-4.4.16.jar',
      'commons-logging-1.2.jar',
      'commons-codec-1.15.jar'
    ];
    
    const jarPaths = jarFiles.map(jar => path.join(libDir, jar));
    const classpath = jarPaths.join(path.delimiter);

    // Ensure output directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      const args = [
        '-cp', classpath,
        '-d', outputDir,
        javaFile
      ];

      const javacProcess = spawn('javac', args);

      let stderr = '';
      javacProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      javacProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Java compilation failed with code ${code}. Error: ${stderr}`));
          return;
        }
        resolve();
      });

      javacProcess.on('error', (error) => {
        reject(new Error(`Failed to start javac: ${error.message}`));
      });
    });
  }

  /**
   * Checks if Java is available and gets version
   */
  private async checkJavaVersion(): Promise<string> {
    return new Promise((resolve, reject) => {
      const javaProcess = spawn('java', ['-version']);

      let stderr = '';
      javaProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      javaProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error('Java not found or failed to execute'));
          return;
        }
        resolve(stderr);
      });

      javaProcess.on('error', (error) => {
        reject(new Error(`Java not found: ${error.message}`));
      });
    });
  }

  /**
   * Extracts UPN from Azure AD JWT token for Redshift username
   */
  public static extractUpnFromToken(azureToken: string): string {
    try {
      const payload = azureToken.split('.')[1];
      const decoded = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
      const claims = JSON.parse(decoded);
      const upn = claims.preferred_username || claims.upn || claims.email;
      
      if (!upn) {
        throw new Error('No UPN found in Azure AD token');
      }
      
      return `aad:${upn}`;
    } catch (e) {
      throw new Error(`Failed to extract UPN from Azure AD token: ${e}`);
    }
  }
}
