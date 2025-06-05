# Automated Git Add, Commit, and Push Script for VS Code Redshift Extension
# This script combines git add, commit, and push into a single operation
# Usage: 
#   .\git-commit-push.ps1                                    # Uses default message
#   .\git-commit-push.ps1 -Message "custom message"         # Uses custom message
#   .\git-commit-push.ps1 "custom message"                  # Uses custom message (positional)

param(
    [Parameter(Mandatory=$false, Position=0)]
    [string]$Message = "feat: automated commit from VS Code development session"
)

Write-Host "🔄 Starting automated git workflow..." -ForegroundColor Cyan

# Check if we're in a git repository
if (-not (Test-Path ".git")) {
    Write-Host "❌ Error: Not in a git repository" -ForegroundColor Red
    exit 1
}

# Check git status
Write-Host "📊 Checking git status..." -ForegroundColor Yellow
$gitStatus = git status --porcelain
if (-not $gitStatus) {
    Write-Host "✅ No changes to commit. Repository is up to date." -ForegroundColor Green
    exit 0
}

# Show what will be committed
Write-Host "📝 Changes to be committed:" -ForegroundColor Yellow
git status --short

# Add all changes
Write-Host "➕ Adding all changes..." -ForegroundColor Yellow
git add .

# Check if there are changes to commit after staging
$stagedChanges = git diff --cached --name-only
if (-not $stagedChanges) {
    Write-Host "⚠️  No staged changes to commit" -ForegroundColor Yellow
    exit 0
}

# Generate timestamp for commit message
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$fullMessage = "$Message`n`nAuto-commit on $timestamp"

# Commit changes
Write-Host "💾 Committing changes..." -ForegroundColor Yellow
Write-Host "Message: $Message" -ForegroundColor Gray
git commit -m "$fullMessage"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Commit failed" -ForegroundColor Red
    exit 1
}

# Push to remote
Write-Host "🚀 Pushing to remote repository..." -ForegroundColor Yellow
git push

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Successfully pushed changes to remote repository!" -ForegroundColor Green
    Write-Host "🎉 Git workflow completed successfully!" -ForegroundColor Cyan
} else {
    Write-Host "❌ Push failed" -ForegroundColor Red
    exit 1
}
