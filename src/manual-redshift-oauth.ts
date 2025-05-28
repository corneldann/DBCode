// Manual OAuth 2.0 Authorization Code Flow for Redshift/Azure AD SSO (DBeaver-style)
// Requirements: npm install express open axios

import express, { Request, Response } from 'express';
import axios from 'axios';
import { runRedshiftQueryWithIAM } from './redshift-oauth-tool';
import crypto from 'crypto';

const tenantId = 'a428b46f-c29b-4a6c-85f1-8e05c10b6671';
const clientId = '1a94da56-e32a-4220-859c-7609072f3bc2';
const redirectUri = 'http://localhost:7890/redshift/';
const scope = 'openid api://1a94da56-e32a-4220-859c-7609072f3bc2/jdbc_login';
const authority = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize`;
const tokenEndpoint = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;

async function main() {
  // Use dynamic import for open (ESM)
  const open = (await import('open')).default;

  // 1. Start local server to receive the auth code
  const app = express();
  app.use(express.urlencoded({ extended: true }));
  const server = app.listen(7890);

  // Generate a DBeaver-style random state: 10 lowercase letters
  function randomState(length = 10) {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
  const state = randomState(10);
  // DBeaver-style: scope first, + for spaces, all params in DBeaver order
  const scopeParam = 'openid+api%3A%2F%2F1a94da56-e32a-4220-859c-7609072f3bc2%2Fjdbc_login';
  const authUrl = `${authority}?scope=${scopeParam}` +
    `&response_type=code` +
    `&response_mode=form_post` +
    `&client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&state=${state}`;

  // Print all login info for debugging
  console.log('--- Azure AD/Redshift SSO Debug Info ---');
  console.log('tenantId:', tenantId);
  console.log('clientId:', clientId);
  console.log('redirectUri:', redirectUri);
  console.log('scope:', scope);
  console.log('state:', state);
  console.log('authority:', authority);
  console.log('tokenEndpoint:', tokenEndpoint);
  console.log('Redshift host:', 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03.cr4obcuqmexu.eu-west-1.redshift.amazonaws.com');
  console.log('Redshift port:', 5439);
  console.log('Redshift database:', 'edw');
  console.log('Redshift region:', 'eu-west-1');
  console.log('Redshift clusterId:', 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03');
  console.log('Redshift user: (will be extracted after login)');
  console.log('----------------------------------------');
  // Prompt to continue
  await new Promise<void>(resolve => {
    process.stdout.write('Press Enter to continue with browser login...');
    process.stdin.once('data', () => resolve());
  });

  console.log('Opening browser for Azure AD login...');
  await open(authUrl);

  // 2. Wait for POST to /redshift/ with the code
  const code: string = await new Promise((resolve, reject) => {
    app.post('/redshift/', (req: Request, res: Response) => {
      const code = req.body.code;
      if (code) {
        res.send('<h2>Authentication successful. You may close this window.</h2>');
        resolve(code);
        server.close();
      } else {
        res.send('<h2>Authentication failed. No code received.</h2>');
        reject(new Error('No code received'));
        server.close();
      }
    });
  });

  // 3. Exchange code for token
  const tokenResp = await axios.post(tokenEndpoint, new URLSearchParams({
    client_id: clientId,
    scope,
    code,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  const azureToken = tokenResp.data.access_token;

  // Print the raw Azure AD access token and its length for comparison
  console.log('--- Raw Azure AD Access Token ---');
  console.log(azureToken);
  console.log('Token length:', azureToken.length);
  console.log('-----------------------------');

  // Manual JWT payload decoder (no dependencies)
  function decodeJwtPayload(token: string): any {
    const payload = token.split('.')[1];
    const decoded = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    return JSON.parse(decoded);
  }

  let upn: string | undefined;
  let decoded: any;
  try {
    decoded = decodeJwtPayload(azureToken);
    upn = decoded.preferred_username || decoded.upn || decoded.email;
  } catch (e) {
    throw new Error('Failed to decode Azure AD token to extract UPN: ' + e);
  }
  // Print the decoded Azure AD token claims for comparison
  console.log('--- Decoded Azure AD Token Claims ---');
  console.log(JSON.stringify(decoded, null, 2));
  console.log('-----------------------------');

  // Write token info to C:\temp\DBC\script_token.txt
  const fs = require('fs');
  const outPath = 'C:/temp/DBC/script_token.txt';
  const outData = [
    '--- Raw Azure AD Access Token ---',
    azureToken,
    '',
    'Token length: ' + azureToken.length,
    '',
    '--- Decoded Azure AD Token Claims ---',
    JSON.stringify(decoded, null, 2),
    '-----------------------------'
  ].join('\r\n');
  try {
    fs.mkdirSync('C:/temp/DBC', { recursive: true });
    fs.writeFileSync(outPath, outData, 'utf8');
    console.log('Token info written to', outPath);
  } catch (e) {
    console.error('Failed to write token info to file:', e);
  }

  const redshiftUser = `aad:${upn}`;
  console.log('Azure AD token acquired. Using Redshift user:', redshiftUser);

  // Prompt to continue after browser session and before Redshift login
  await new Promise<void>(resolve => {
    process.stdout.write('Press Enter to continue with Redshift login...');
    process.stdin.once('data', () => resolve());
  });

  // More debug output for Redshift connection config
  console.log('--- Redshift Connection Config ---');
  console.log({
    host: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03.cr4obcuqmexu.eu-west-1.redshift.amazonaws.com',
    port: 5439,
    database: 'edw',
    user: redshiftUser,
    region: 'eu-west-1',
    clusterId: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03',
    sql: 'SELECT 1',
    password: '[REDACTED]',
  });
  console.log('-----------------------------');

  // 4. Run Redshift query (no empty AWS credential fields)
  const result = await runRedshiftQueryWithIAM({
    host: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03.cr4obcuqmexu.eu-west-1.redshift.amazonaws.com',
    port: 5439,
    database: 'edw',
    user: redshiftUser, // Set user as aad:<upn>
    region: 'eu-west-1',
    clusterId: 'r-452139212248-npr-ds-daentdw-redshift-redcap-dc03',
    sql: 'SELECT 1',
    password: azureToken,
    awsAccessKeyId: '',
    awsSecretAccessKey: ''
  });
  console.log('Query result:', JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
