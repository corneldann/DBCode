# 🚀 Quick GitHub Setup Commands

Choose your preferred method to set up the GitHub repository:

## Method 1: Automated Setup (Recommended)

### Using GitHub CLI (Fastest)
```powershell
# Run the automated setup script
.\setup-github.ps1 -GitHubUsername "YOUR_USERNAME" -UseGitHubCLI
```

### Manual Setup
```powershell
# Run the setup script for manual repository creation
.\setup-github.ps1 -GitHubUsername "YOUR_USERNAME"
```

## Method 2: Manual Commands

### 1. Update Repository Information
```powershell
# Update package.json with your GitHub username
(Get-Content package.json) -replace 'your-username', 'YOUR_ACTUAL_USERNAME' | Set-Content package.json
```

### 2. Create GitHub Repository
- Go to [GitHub](https://github.com) → New Repository
- Name: `vscode-redshift-driver`
- Description: `VS Code extension for Amazon Redshift with 100% DBeaver SSO compatibility`
- Public repository
- **Don't initialize** with README

### 3. Connect and Push
```powershell
# Add remote origin (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/vscode-redshift-driver.git

# Add all files
git add .

# Create comprehensive initial commit
git commit -m "🎉 Initial release: Complete VS Code Redshift driver with DBeaver SSO compatibility

✨ Features:
- 100% DBeaver SSO compatibility
- Official Amazon Redshift JDBC driver integration
- Automated OAuth flow with Azure AD
- Production-tested with real Redshift clusters
- Comprehensive documentation and test coverage

🏗️ Architecture:
- Node.js VS Code extension frontend
- Java JDBC backend for compatibility
- Secure credential handling
- Real-time metadata discovery"

# Push to GitHub
git push -u origin release
```

### 4. Create First Release
```powershell
# Tag the release
git tag -a v1.0.0 -m "🚀 v1.0.0: Production-ready VS Code Redshift driver

🎉 First stable release featuring:
- Complete DBeaver SSO compatibility
- Production-tested JDBC integration
- Comprehensive documentation
- Full test coverage"

# Push the tag
git push origin v1.0.0
```

## Method 3: One-Liner Setup

For experienced users, here's a one-liner setup (replace YOUR_USERNAME):

```powershell
git remote add origin https://github.com/YOUR_USERNAME/vscode-redshift-driver.git && git add . && git commit -m "🎉 Initial release: Complete VS Code Redshift driver with DBeaver SSO compatibility" && git push -u origin release && git tag -a v1.0.0 -m "🚀 v1.0.0: Production-ready release" && git push origin v1.0.0
```

## 📋 Pre-Setup Checklist

Before running any setup:

- [ ] **Replace YOUR_USERNAME** with your actual GitHub username
- [ ] **Ensure you're in the project root** (where package.json is located)
- [ ] **GitHub account ready** and authenticated
- [ ] **Git configured** with your name and email:
  ```powershell
  git config --global user.name "Your Name"
  git config --global user.email "your.email@example.com"
  ```

## 🔧 Repository Configuration

After creating the repository, configure these settings on GitHub:

### Repository Settings
1. **About section**: Add description and topics
   - Topics: `vscode-extension`, `redshift`, `database`, `oauth`, `dbeaver`, `azure-ad`
2. **Features**: Enable Issues, Discussions, Wiki
3. **Security**: Enable Dependency graph, Dependabot alerts

### GitHub Actions Secrets
Add these secrets for CI/CD workflows:
- `VSCE_TOKEN` - For VS Code Marketplace publishing
- `AZURE_CLIENT_ID` - For automated testing (optional)
- `AZURE_TENANT_ID` - For automated testing (optional)

## 🎯 Post-Setup Tasks

### 1. Create Release on GitHub
1. Go to your repository → Releases → Create a new release
2. Choose tag: `v1.0.0`
3. Release title: `🚀 v1.0.0: Production-Ready VS Code Redshift Driver`
4. Upload the `.vsix` file as an asset
5. Publish release

### 2. Update README Links
After creating the repository, update any remaining placeholder links in documentation.

### 3. Set Up Branch Protection
For production repositories:
1. Go to Settings → Branches
2. Add protection rule for `main` branch
3. Enable: Require pull request reviews, Require status checks

## 🐛 Troubleshooting

### Git Issues
```powershell
# If you get "remote origin already exists"
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/vscode-redshift-driver.git

# If you have permission issues
git config --global credential.helper manager-core

# If you're on the wrong branch
git checkout -b main
git push -u origin main
```

### GitHub CLI Issues
```powershell
# Install GitHub CLI
winget install --id GitHub.cli

# Authenticate
gh auth login

# Check authentication
gh auth status
```

## ✅ Success Indicators

You'll know the setup worked when:
- [ ] Repository visible at `https://github.com/YOUR_USERNAME/vscode-redshift-driver`
- [ ] All files pushed successfully
- [ ] Release v1.0.0 created with `.vsix` file
- [ ] CI/CD workflows visible in Actions tab
- [ ] Issues and discussions enabled

## 🚀 Ready to Share!

Once set up, your repository will be ready for:
- **Community contributions** via Issues and Pull Requests
- **Automated testing** via GitHub Actions
- **Easy installation** via the `.vsix` file
- **Documentation hosting** via GitHub Pages
- **Release management** via GitHub Releases

**🎉 Your VS Code Redshift Driver is now ready for the world!**
