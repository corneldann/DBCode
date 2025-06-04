# VS Code Redshift Driver - GitHub Repository Setup Script
# Run this script to set up your GitHub repository

param(
    [Parameter(Mandatory=$true)]
    [string]$GitHubUsername,
    
    [Parameter(Mandatory=$false)]
    [string]$RepositoryName = "vscode-redshift-driver",
    
    [Parameter(Mandatory=$false)]
    [switch]$Private,
    
    [Parameter(Mandatory=$false)]
    [switch]$UseGitHubCLI
)

Write-Host "🚀 Setting up GitHub repository for VS Code Redshift Driver" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green

# Validate we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Error "❌ Please run this script from the VS Code Redshift Driver project root directory"
    exit 1
}

# Update package.json with correct repository information
Write-Host "📝 Updating package.json with repository information..." -ForegroundColor Yellow

$packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
$packageJson.repository.url = "https://github.com/$GitHubUsername/$RepositoryName.git"
$packageJson.bugs.url = "https://github.com/$GitHubUsername/$RepositoryName/issues"
$packageJson.homepage = "https://github.com/$GitHubUsername/$RepositoryName#readme"

$packageJson | ConvertTo-Json -Depth 10 | Set-Content "package.json"

Write-Host "✅ Updated package.json" -ForegroundColor Green

# Check if GitHub CLI should be used
if ($UseGitHubCLI) {
    Write-Host "🔧 Setting up repository using GitHub CLI..." -ForegroundColor Yellow
    
    # Check if GitHub CLI is installed
    try {
        $ghVersion = gh --version
        Write-Host "✅ GitHub CLI found: $($ghVersion.Split([Environment]::NewLine)[0])" -ForegroundColor Green
    }
    catch {
        Write-Error "❌ GitHub CLI not found. Please install it from https://cli.github.com/ or use manual setup"
        exit 1
    }
    
    # Check if user is authenticated
    try {
        $ghUser = gh api user --jq .login
        Write-Host "✅ Authenticated as: $ghUser" -ForegroundColor Green
    }
    catch {
        Write-Host "🔐 Please authenticate with GitHub CLI..." -ForegroundColor Yellow
        gh auth login
    }
    
    # Create repository
    $visibility = if ($Private) { "--private" } else { "--public" }
    $description = "VS Code extension for Amazon Redshift with 100% DBeaver SSO compatibility using official JDBC driver"
    
    Write-Host "📁 Creating GitHub repository..." -ForegroundColor Yellow
    gh repo create $RepositoryName $visibility --description $description --clone=false
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Repository created successfully" -ForegroundColor Green
    } else {
        Write-Error "❌ Failed to create repository"
        exit 1
    }
    
    # Add remote origin
    git remote add origin "https://github.com/$GitHubUsername/$RepositoryName.git"
}
else {
    Write-Host "📋 Manual setup instructions:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Go to https://github.com and create a new repository:" -ForegroundColor Cyan
    Write-Host "   - Repository name: $RepositoryName" -ForegroundColor White
    Write-Host "   - Description: VS Code extension for Amazon Redshift with 100% DBeaver SSO compatibility" -ForegroundColor White
    Write-Host "   - Visibility: $(if ($Private) { 'Private' } else { 'Public' })" -ForegroundColor White
    Write-Host "   - Do NOT initialize with README (we already have one)" -ForegroundColor Red
    Write-Host ""
    Write-Host "2. After creating the repository, run this command:" -ForegroundColor Cyan
    Write-Host "   git remote add origin https://github.com/$GitHubUsername/$RepositoryName.git" -ForegroundColor White
    Write-Host ""
}

# Prepare git repository
Write-Host "🔧 Preparing git repository..." -ForegroundColor Yellow

# Check git status
$gitStatus = git status --porcelain
if ($gitStatus) {
    Write-Host "📦 Adding files to git..." -ForegroundColor Yellow
    
    # Add all files (excluding those in .gitignore)
    git add .
    
    # Create comprehensive initial commit
    $commitMessage = @"
🎉 Initial release: Complete VS Code Redshift driver with DBeaver SSO compatibility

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
- Real-time metadata discovery

🧪 Tested & Verified:
- End-to-end OAuth → JDBC → Query execution flow
- Real production Redshift cluster connectivity
- Cross-platform compatibility (Windows, macOS, Linux)

📚 Complete Documentation:
- Setup guides (JDBC-SETUP.md, azure-ad-setup-guide.md)
- Deployment instructions (DEPLOYMENT-READY.md)
- Troubleshooting and configuration guides

🚀 Ready for Production:
- Packaged as .vsix for easy installation
- Comprehensive test suite
- Secure credential management
- CI/CD workflows included
"@

    git commit -m $commitMessage
    Write-Host "✅ Initial commit created" -ForegroundColor Green
} else {
    Write-Host "✅ Git repository is clean" -ForegroundColor Green
}

# Push to GitHub
if ($UseGitHubCLI -or (git remote get-url origin 2>$null)) {
    Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Yellow
    
    # Push to main branch (or release if that's current)
    $currentBranch = git branch --show-current
    git push -u origin $currentBranch
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
        Write-Host ""
        Write-Host "🎉 Your repository is now available at:" -ForegroundColor Green
        Write-Host "   https://github.com/$GitHubUsername/$RepositoryName" -ForegroundColor Cyan
    } else {
        Write-Error "❌ Failed to push to GitHub"
        exit 1
    }
} else {
    Write-Host "⚠️  Remote origin not configured. Please set it up manually and then run:" -ForegroundColor Yellow
    Write-Host "   git push -u origin $(git branch --show-current)" -ForegroundColor White
}

# Repository configuration suggestions
Write-Host ""
Write-Host "🔧 Recommended repository configuration:" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "1. Repository Settings:" -ForegroundColor Cyan
Write-Host "   - Add topics: vscode-extension, redshift, database, oauth, dbeaver, azure-ad" -ForegroundColor White
Write-Host "   - Enable Issues and Discussions" -ForegroundColor White
Write-Host "   - Enable Dependency graph and Dependabot alerts" -ForegroundColor White
Write-Host ""
Write-Host "2. Branch Protection (for main branch):" -ForegroundColor Cyan
Write-Host "   - Require pull request reviews" -ForegroundColor White
Write-Host "   - Require status checks to pass" -ForegroundColor White
Write-Host "   - Require up-to-date branches" -ForegroundColor White
Write-Host ""
Write-Host "3. GitHub Actions Secrets (for CI/CD):" -ForegroundColor Cyan
Write-Host "   - VSCE_TOKEN (for VS Code Marketplace publishing)" -ForegroundColor White
Write-Host "   - AZURE_CLIENT_ID (for automated testing)" -ForegroundColor White
Write-Host "   - AZURE_TENANT_ID (for automated testing)" -ForegroundColor White
Write-Host ""

# Next steps
Write-Host "🎯 Next Steps:" -ForegroundColor Green
Write-Host "=============" -ForegroundColor Green
Write-Host ""
Write-Host "1. Create your first release:" -ForegroundColor Cyan
Write-Host "   git tag -a v1.0.0 -m 'First stable release'" -ForegroundColor White
Write-Host "   git push origin v1.0.0" -ForegroundColor White
Write-Host ""
Write-Host "2. Set up CI/CD workflows (already included in .github/workflows/)" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Consider publishing to VS Code Marketplace:" -ForegroundColor Cyan
Write-Host "   npm install -g vsce" -ForegroundColor White
Write-Host "   vsce package" -ForegroundColor White
Write-Host "   vsce publish" -ForegroundColor White
Write-Host ""
Write-Host "4. Share your project:" -ForegroundColor Cyan
Write-Host "   - Add to awesome-vscode lists" -ForegroundColor White
Write-Host "   - Share on social media" -ForegroundColor White
Write-Host "   - Write a blog post about the project" -ForegroundColor White
Write-Host ""

Write-Host "🎉 Setup complete! Your VS Code Redshift Driver is ready for the world!" -ForegroundColor Green
