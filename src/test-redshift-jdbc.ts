import { RedshiftJDBCOAuthTool } from './redshift-jdbc-oauth-tool';

async function main() {
  console.log('=== Redshift JDBC SSO Test ===');
  
  const tool = new RedshiftJDBCOAuthTool();
  
  // Azure AD OAuth parameters (matching DBeaver exactly)
  const options = {
    host: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03.cr4obcuqmexu.eu-west-1.redshift.amazonaws.com',
    port: 5439,
    database: 'edw',
    tenantId: 'a428b46f-c29b-4a6c-85f1-8e05c10b6671',
    clientId: '1a94da56-e32a-4220-859c-7609072f3bc2',
    scope: 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login',
    redirectUri: 'http://localhost:7890/redshift/',
    region: 'eu-west-1',
    clusterId: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03',
    sql: 'SELECT current_user, current_database(), version(), now()'
  };

  try {
    console.log('\n1. Setting up JDBC environment...');
    await tool.setupJDBC();
    
    console.log('\n2. Testing Redshift connection...');
    const isConnected = await tool.testConnection(options);
    console.log('Connection test result:', isConnected ? 'SUCCESS' : 'FAILED');
    
    if (isConnected) {
      console.log('\n3. Executing query...');
      const result = await tool.executeQuery(options);
      
      console.log('\n=== Query Results ===');
      console.log('Columns:', result.columns.map(c => `${c.name} (${c.type})`).join(', '));
      console.log('Row count:', result.rowCount);
      console.log('Data:');
      result.rows.forEach((row, i) => {
        console.log(`Row ${i + 1}:`, row);
      });
      console.log('=====================');
    }
    
    console.log('\n✅ Test completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    
    if (error instanceof Error && error.message.includes('JDBC setup incomplete')) {
      console.log('\n📝 Setup Instructions:');
      console.log('1. Download Redshift JDBC driver: node jdbc/install-jdbc.js');
      console.log('2. Ensure Java 8+ is installed: java -version');
      console.log('3. Run setup: npm run setup-jdbc');
    }
    
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(console.error);
}
