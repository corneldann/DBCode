# Zscaler Certificate Setup for Node.js and VS Code

To resolve TLS/SSL errors (such as `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`) when using Node.js or VS Code behind a Zscaler proxy, you must add the Zscaler root certificate to your trusted certificates.

## Steps

1. **Obtain the Zscaler Certificate**
   - The certificate file is located at:
     ```
     .github\zscaler.cer
     ```

2. **Configure the Environment (Recommended: .env file)**
   - This project includes a `.env` file that sets the environment variable automatically for most tools:
     ```
     NODE_EXTRA_CA_CERTS=.github\zscaler.cer
     ```
   - Most Node.js tools (including npm and VS Code tasks) will pick this up automatically.

3. **Restart VS Code and Your Terminal**
   - Close all VS Code windows and terminal sessions, then reopen them to ensure the new certificate is used.

4. **Verify**
   - Run `npm install` or any command that previously failed. The error should be resolved.

---

**Troubleshooting:**
- If you still see certificate errors, try setting the environment variable manually in your terminal before running commands:
  ```powershell
  $env:NODE_EXTRA_CA_CERTS = ".github\zscaler.cer"
  ```
- Never set `strict-ssl=false` in npm config unless absolutely necessary, as it reduces security.
- Always use the official Zscaler certificate provided by your organization.
