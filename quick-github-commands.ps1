# Quick GitHub Repository Setup Commands

# After GitHub CLI authentication is complete, run these commands:

# 1. Create the repository on GitHub
gh repo create vscode-redshift-driver --public --description "VS Code extension for Amazon Redshift with DBeaver SSO compatibility and OAuth 2.0 support"

# 2. Add the remote origin
git remote add origin https://github.com/YOUR_USERNAME/vscode-redshift-driver.git

# 3. Push the code to GitHub
git push -u origin release

# 4. Create and push main branch
git checkout -b main
git push -u origin main

# 5. Create the first release
git tag v1.0.0
git push origin v1.0.0

Write-Host "🎉 Repository created successfully!"
Write-Host "📍 Repository URL: https://github.com/YOUR_USERNAME/vscode-redshift-driver"
Write-Host "🚀 Your VS Code Redshift Driver is now live on GitHub!"
