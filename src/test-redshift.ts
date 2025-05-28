import { runRedshiftQueryWithIAM } from './redshift-oauth-tool';
import { VisualStudioCodeCredential, AzureCliCredential, InteractiveBrowserCredential } from '@azure/identity';

async function main() {
  // Azure AD OAuth parameters
  const tenantId = 'a428b46f-c29b-4a6c-85f1-8e05c10b6671';
  const clientId = '1a94da56-e32a-4220-859c-7609072f3bc2';
  // Use the same scope and clientId as DBeaver
  const scope = 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login';

  // Only use the DBeaver-style browser flow for now
  const credential = new InteractiveBrowserCredential({
    tenantId,
    clientId,
    redirectUri: 'http://localhost:7890/redshift/'
  });
  const tokenResponse = await credential.getToken(scope);
  const azureToken = tokenResponse.token;

  // Fill in the Redshift connection details
  const result = await runRedshiftQueryWithIAM({
    host: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03.cr4obcuqmexu.eu-west-1.redshift.amazonaws.com',
    port: 5439,
    database: 'edw',
    user: 'aad:cornelusdannhauser@capitecbank.co.za',
    region: 'eu-west-1',
    clusterId: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03',
    awsAccessKeyId: '',
    awsSecretAccessKey: '',
    sql: 'SELECT 1',
    password: azureToken
  });
  console.log(result);
}

main().catch(console.error);
