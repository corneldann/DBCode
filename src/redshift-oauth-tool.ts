/**
 * @tool
 * @name Redshift OAuth Query Tool
 * @description Runs a SQL query on Amazon Redshift using AWS IAM (OAuth-style) authentication.
 * @param {object} options - Connection and query options.
 * @param {string} options.host - Redshift cluster endpoint (host).
 * @param {number} options.port - Redshift port (default: 5439).
 * @param {string} options.database - Database name.
 * @param {string} options.user - Database user.
 * @param {string} options.region - AWS region.
 * @param {string} options.clusterId - Redshift cluster identifier.
 * @param {string} options.awsAccessKeyId - AWS access key.
 * @param {string} options.awsSecretAccessKey - AWS secret key.
 * @param {string} options.sql - SQL query to run.
 * @returns {Promise<object>} Query result from Redshift.
 *
 * Example usage:
 *   const result = await runRedshiftQueryWithIAM({ ... });
 */
import { Client } from 'pg';
import { SignatureV4 } from '@aws-sdk/signature-v4';
import { HttpRequest } from '@aws-sdk/protocol-http';
import { Sha256 } from '@aws-crypto/sha256-js';

export interface RedshiftQueryOptions {
  host: string;
  port: number;
  database: string;
  user?: string; // now optional
  region: string;
  clusterId: string;
  awsAccessKeyId: string;
  awsSecretAccessKey: string;
  sql: string;
  password?: string; // <-- Allow direct password/token injection for OAuth
}

export async function runRedshiftQueryWithIAM(options: RedshiftQueryOptions): Promise<any> {
  // If a password is provided (e.g. Azure AD token), use it directly
  if (options.password) {
    const client = new Client({
      host: options.host,
      port: options.port,
      database: options.database,
      // Only set user if provided
      ...(options.user ? { user: options.user } : {}),
      password: options.password,
      ssl: true,
    });
    await client.connect();
    const result = await client.query(options.sql);
    await client.end();
    return result;
  }
  // 1. Build Redshift IAM auth token URL
  const { host, port, user, region, awsAccessKeyId, awsSecretAccessKey } = options;
  const endpoint = `${host}:${port}`;
  const url = `https://${endpoint}/`; // Redshift expects HTTPS

  // 2. Create AWS SignatureV4 signer
  const signer = new SignatureV4({
    service: 'redshift',
    region,
    credentials: {
      accessKeyId: awsAccessKeyId,
      secretAccessKey: awsSecretAccessKey,
    },
    sha256: Sha256,
  });

  // 3. Create a presigned URL for Redshift IAM authentication
  const request = new HttpRequest({
    protocol: 'https:',
    hostname: host,
    port,
    method: 'GET',
    path: '/',
    query: {
      Action: 'connect',
      ...(user ? { DBUser: user } : {}),
    },
    headers: {},
  });
  const presigned = await signer.presign(request);
  const token = presigned.headers['authorization'];

  // 4. Connect to Redshift using pg with the token as password
  const client = new Client({
    host,
    port,
    database: options.database,
    // Only set user if provided
    ...(options.user ? { user: options.user } : {}),
    password: token,
    ssl: true,
  });
  await client.connect();
  const result = await client.query(options.sql);
  await client.end();
  return result;
}
