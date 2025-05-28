# Project Purpose

This project is a production-ready VS Code extension to connect to Amazon Redshift using OAuth authentication, integrated with the dbcode extension, and designed for use with the GitHub Copilot agent. It provides secure, automated, and AI-assisted database workflows.

# Steps to Build, Package, and Use the Custom dbcode Redshift Driver Extension

0. **Zscaler Certificate Setup (if behind a corporate proxy)**
   - If you encounter TLS/SSL errors (e.g., `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`), ensure the `.env` file contains:
     ```
     NODE_EXTRA_CA_CERTS=.github\zscaler.cer
     ```
   - Restart VS Code and your terminal after updating the `.env` file.
   - See `.github/zscaler-certificate-instructions.md` for troubleshooting if issues persist.

1. **Install Prerequisites**
   - Ensure you have [Node.js](https://nodejs.org/) and [VS Code](https://code.visualstudio.com/) installed.
   - Install the [dbcode extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode.dbcode) in VS Code.

2. **Install Dependencies**
   - In this project folder, run:
     ```powershell
     npm install
     ```

3. **Explore the Extension Structure**
   - Main logic is in `src/extension.ts`.
   - The extension registers a custom Redshift driver with dbcode (when available) and uses VS Code SecretStorage for secure credential handling.
   - All Redshift driver methods are fully implemented and query Redshift live.

4. **Driver Logic**
   - The extension uses the pure JavaScript `pg` (node-postgres) client for Redshift/Postgres connections.
   - The driver automates the OAuth flow:
     - Opens a browser for user login/consent
     - Listens for the OAuth code on a local port
     - Exchanges the code for a token and stores it securely
   - The connection config is managed via VS Code settings:
     - `host`, `port`, `database`, `user`
     - `oauthClientId`, `oauthClientSecret`, `oauthAuthUrl`, `oauthTokenUrl`, `oauthScope` (optional)
   - Metadata methods (schemas, tables, columns) now query Redshift live.
   - All other dbcode driver methods are implemented for compatibility.

5. **Build, Test, and Package the Extension**
   - Build:
     ```powershell
     npm run compile
     ```
   - Test:
     ```powershell
     npm test
     ```
   - Lint:
     ```powershell
     npm run lint
     ```
   - Package:
     ```powershell
     npx vsce package
     ```
   - The `.env` file is excluded from the package for security.

6. **Install the Packaged Extension**
   - In VS Code, open the Extensions view (Ctrl+Shift+X).
   - Click the `...` menu and select `Install from VSIX...`.
   - Select the generated `.vsix` file (e.g., `custom-dbcode-redshift-driver-0.0.1.vsix`).

---

# Troubleshooting dbcode Not Detected

If you see the message "dbcode extension is not installed. Custom Redshift driver not registered.":

- Make sure you are in the Extension Development Host (the special VS Code window launched by F5).
- Open the Extensions view (Ctrl+Shift+X) and confirm dbcode is installed and enabled in the Extension Development Host.
- Open the dbcode panel (search for "dbcode: Open Panel" in the Command Palette) to force dbcode activation.
- Only after the dbcode panel is open and active, run your Redshift driver command (e.g., "Hello World from Custom dbcode Redshift Driver").
- If you still see the message, ensure dbcode is enabled for "this workspace" in the Extension Development Host.

# Project Status

- All major features, error handling, and tests are complete.
- The extension is fully packaged and ready for distribution.
- `.env` is excluded from the package for security.

---

**Note:**
- This project does not require forking or modifying the dbcode source code.
- You must maintain this extension as dbcode evolves and its API changes.
- TypeScript/Node.js development skills are required.
