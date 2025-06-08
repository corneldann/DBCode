# VS Code Redshift Extension - Git Workflow Automation
# Automated Add, Commit, and Push with Status Display
# Web Documentation Best Practices Implementation

param(
    [string]$Message = "feat(framework): automated git workflow with status display - web documentation best practices"
)

Write-Host "=== VS Code Redshift Extension - Git Workflow ===" -ForegroundColor Cyan
Write-Host "Web Documentation Best Practices Implementation" -ForegroundColor Green
Write-Host ""

# Show comprehensive git status first
Write-Host "Current Git Status:" -ForegroundColor Yellow
Write-Host "==================" -ForegroundColor Yellow

# Get current branch
$currentBranch = git branch --show-current 2>$null
Write-Host "Current Branch: $currentBranch" -ForegroundColor Green

# Get upstream branch info
$upstreamBranch = git rev-parse --abbrev-ref --symbolic-full-name "@{u}" 2>$null
if ($upstreamBranch) {
    $aheadBehind = git rev-list --left-right --count HEAD...$upstreamBranch 2>$null
    if ($aheadBehind) {
        $ahead, $behind = $aheadBehind -split '\s+'
        if ($ahead -gt 0 -or $behind -gt 0) {
            Write-Host "Remote Status: $ahead ahead, $behind behind origin/$currentBranch" -ForegroundColor Yellow
        } else {
            Write-Host "Remote Status: Up to date with origin/$currentBranch" -ForegroundColor Green
        }
    }
}

# Check for uncommitted changes
$gitStatus = git status --porcelain
if (-not $gitStatus) {
    Write-Host "Working Directory: Clean (no changes to commit)" -ForegroundColor Green
    exit 0
}

Write-Host ""
Write-Host "Changes detected:" -ForegroundColor Yellow
git status --short

# Add all changes
Write-Host ""
Write-Host "Adding all changes..." -ForegroundColor Yellow
git add .

# Check what's staged
$stagedChanges = git diff --cached --name-only
if (-not $stagedChanges) {
    Write-Host "No staged changes to commit" -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "Files staged for commit:" -ForegroundColor Green
$stagedChanges | ForEach-Object { Write-Host "   * $_" -ForegroundColor Gray }

# Generate timestamp for commit message
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$fullMessage = "$Message`n`nAuto-commit on $timestamp"

# Commit changes
Write-Host ""
Write-Host "Creating commit..." -ForegroundColor Yellow
Write-Host "Commit Message: $Message" -ForegroundColor Gray
Write-Host "Timestamp: $timestamp" -ForegroundColor Gray

git commit -m $fullMessage

if ($LASTEXITCODE -eq 0) {
    Write-Host "Commit successful!" -ForegroundColor Green
    
    # Show commit info
    $commitHash = git rev-parse --short HEAD
    Write-Host "Commit Hash: $commitHash" -ForegroundColor Gray
    
    # Push to remote
    Write-Host ""
    Write-Host "Pushing to remote..." -ForegroundColor Yellow
    git push origin $currentBranch
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "=== SUCCESS ===" -ForegroundColor Green
        Write-Host "Git workflow completed successfully!" -ForegroundColor Cyan
        Write-Host "All changes have been committed and pushed to origin/$currentBranch" -ForegroundColor Green
        
        # Show final status
        Write-Host ""
        Write-Host "Final Status:" -ForegroundColor Yellow
        git status --short
    } else {
        Write-Host ""
        Write-Host "Push failed" -ForegroundColor Red
        Write-Host "Your commit was successful but push failed. You may need to pull first." -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "Commit failed" -ForegroundColor Red
    exit 1
}
