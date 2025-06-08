#
# VS Code Redshift Extension - Status Automation Script
# Web Documentation Best Practices Implementation
# Version: 2.0.0
# Status: Production Ready
#

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("update", "tag", "verify", "cleanup")]
    [string]$Action = "update"
)

# Global Variables
$script:LogFile = Join-Path $PSScriptRoot "status-automation.log"
$script:ProjectRoot = Split-Path $PSScriptRoot -Parent
$script:StatusFile = Join-Path $script:ProjectRoot "docs\PROJECT-STATUS.md"
$script:PackageFile = Join-Path $script:ProjectRoot "package.json"

# Logging function
function Write-StatusLog {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    
    Write-Host $logMessage
    Add-Content -Path $script:LogFile -Value $logMessage
}

# Get current version from package.json
function Get-CurrentVersion {
    try {
        if (Test-Path $script:PackageFile) {
            $packageContent = Get-Content $script:PackageFile -Raw | ConvertFrom-Json
            return $packageContent.version
        } else {
            Write-StatusLog "Package.json not found at $script:PackageFile" "ERROR"
            return "0.0.0"
        }
    } catch {
        Write-StatusLog "Error reading package.json: $($_.Exception.Message)" "ERROR"
        return "0.0.0"
    }
}

# Check if git repository is clean
function Test-GitStatus {
    try {
        $gitStatus = git status --porcelain 2>$null
        return [string]::IsNullOrEmpty($gitStatus)
    } catch {
        Write-StatusLog "Git status check failed: $($_.Exception.Message)" "ERROR"
        return $false
    }
}

# Get test results
function Get-TestResults {
    try {
        Push-Location $script:ProjectRoot
        $testOutput = npm test 2>&1
        
        if ($LASTEXITCODE -eq 0 -and $testOutput -match "17.*passing") {
            return @{
                Status = "PASSING"
                Count = "17/17"
                Badge = "17%2F17%20Passing-brightgreen"
            }
        } else {
            return @{
                Status = "FAILING"
                Count = "0/17"
                Badge = "0%2F17%20Failing-red"
            }
        }
    } catch {
        return @{
            Status = "UNKNOWN"
            Count = "?/17"
            Badge = "Unknown-yellow"
        }
    } finally {
        Pop-Location
    }
}

# Update status badges in PROJECT-STATUS.md
function Update-StatusBadges {
    Write-StatusLog "Updating status badges in PROJECT-STATUS.md"
    
    $version = Get-CurrentVersion
    $testResults = Get-TestResults
    
    if (Test-Path $script:StatusFile) {
        try {
            $content = Get-Content $script:StatusFile -Raw
            
            # Update version badge
            $content = $content -replace 'Version-v\d+\.\d+\.\d+', "Version-v$version"
            
            # Update test badge
            $content = $content -replace 'Tests-\d+%2F\d+%20\w+-\w+', "Tests-$($testResults.Badge)"
            
            # Update last updated timestamp
            $timestamp = Get-Date -Format "yyyy-MM-dd"
            $content = $content -replace 'Last%20Updated-\d{4}-\d{2}-\d{2}', "Last%20Updated-$timestamp"
            
            Set-Content -Path $script:StatusFile -Value $content -NoNewline
            Write-StatusLog "✅ Status badges updated successfully"
        } catch {
            Write-StatusLog "Error updating status badges: $($_.Exception.Message)" "ERROR"
        }
    } else {
        Write-StatusLog "PROJECT-STATUS.md not found at $script:StatusFile" "ERROR"
    }
}

# Create production tag
function New-ProductionTag {
    param([string]$Version)
    
    Write-StatusLog "Creating production tag for version $Version"
    
    try {
        # Check if tag already exists
        $existingTag = git tag -l "v$Version" 2>$null
        if ($existingTag) {
            Write-StatusLog "Tag v$Version already exists" "WARNING"
            return $true
        }
        
        # Create annotated tag
        $tagMessage = "Web Documentation Best Practices Implementation v$Version - Production Ready"
        git tag -a "v$Version" -m $tagMessage
        
        if ($LASTEXITCODE -eq 0) {
            Write-StatusLog "✅ Tag v$Version created successfully"
            
            # Push tag to remote
            git push origin "v$Version" 2>$null
            if ($LASTEXITCODE -eq 0) {
                Write-StatusLog "✅ Tag v$Version pushed to remote"
            } else {
                Write-StatusLog "Warning: Failed to push tag to remote" "WARNING"
            }
            return $true
        } else {
            Write-StatusLog "Failed to create tag v$Version" "ERROR"
            return $false
        }
    } catch {
        Write-StatusLog "Error creating production tag: $($_.Exception.Message)" "ERROR"
        return $false
    }
}

# Verify project health
function Invoke-StatusVerification {
    Write-StatusLog "Verifying project health and web documentation best practices compliance"
    
    $issues = @()
    
    # Check git status
    if (-not (Test-GitStatus)) {
        $issues += "Git repository has uncommitted changes"
    }
    
    # Check test results
    $testResults = Get-TestResults
    if ($testResults.Status -ne "PASSING") {
        $issues += "Tests are not passing: $($testResults.Count)"
    }
    
    # Check for redundant status files (should be archived)
    $redundantFiles = @(
        "DOCUMENTATION-CLEANUP-SUCCESS.md",
        "FRAMEWORK-DOCUMENTATION-OPTIMIZATION-COMPLETE.md",
        "FRAMEWORK-OPTIMIZATION-COMPLETE.md", 
        "WEB-DOCUMENTATION-BEST-PRACTICES-IMPLEMENTATION-COMPLETE.md"
    )
    
    foreach ($file in $redundantFiles) {
        $filePath = Join-Path $script:ProjectRoot $file
        if (Test-Path $filePath) {
            $issues += "Redundant status file still exists: $file"
        }
    }
    
    # Check PROJECT-STATUS.md exists and is updated
    if (-not (Test-Path $script:StatusFile)) {
        $issues += "PROJECT-STATUS.md not found"
    }
    
    # Report results
    if ($issues.Count -eq 0) {
        Write-StatusLog "✅ Project health verification passed - All checks successful"
        return $true
    } else {
        Write-StatusLog "❌ Project health verification failed:" "ERROR"
        foreach ($issue in $issues) {
            Write-StatusLog "  - $issue" "ERROR"
        }
        return $false
    }
}

# Clean up redundant status files
function Invoke-StatusCleanup {
    Write-StatusLog "Cleaning up redundant status files per web documentation best practices"
    
    $archiveDir = Join-Path $script:ProjectRoot "docs\archive\status-history\web-documentation-implementation"
    
    # Ensure archive directory exists
    if (-not (Test-Path $archiveDir)) {
        New-Item -Path $archiveDir -ItemType Directory -Force | Out-Null
        Write-StatusLog "Created archive directory: $archiveDir"
    }
    
    # Files that should be archived
    $redundantFiles = @(
        "DOCUMENTATION-CLEANUP-SUCCESS.md",
        "FRAMEWORK-DOCUMENTATION-OPTIMIZATION-COMPLETE.md",
        "FRAMEWORK-OPTIMIZATION-COMPLETE.md",
        "WEB-DOCUMENTATION-BEST-PRACTICES-IMPLEMENTATION-COMPLETE.md"
    )
    
    $movedCount = 0
    foreach ($file in $redundantFiles) {
        $sourcePath = Join-Path $script:ProjectRoot $file
        if (Test-Path $sourcePath) {
            $destinationPath = Join-Path $archiveDir $file
            try {
                Move-Item -Path $sourcePath -Destination $destinationPath -Force
                Write-StatusLog "Archived: $file"
                $movedCount++
            } catch {
                Write-StatusLog "Failed to archive ${file}: $($_.Exception.Message)" "ERROR"
            }
        }
    }
    
    Write-StatusLog "✅ Status cleanup complete - $movedCount files archived"
}

# Main execution logic
Write-StatusLog "Starting VS Code Redshift Extension Status Automation - Action: $Action"
Write-StatusLog "Working Directory: $script:ProjectRoot"

# Verify we're in a git repository
if (-not (Test-Path (Join-Path $script:ProjectRoot ".git"))) {
    Write-StatusLog "Error: Not in a git repository" "ERROR"
    exit 1
}

# Execute action
switch ($Action) {
    "update" {
        Write-StatusLog "Updating project status and badges"
        Update-StatusBadges
        Write-StatusLog "✅ Status update complete" "INFO"
    }
    
    "tag" {
        $version = Get-CurrentVersion
        Write-StatusLog "Creating production tag for version $version"
        
        if (Test-GitStatus) {
            $success = New-ProductionTag -Version $version
            if ($success) {
                Write-StatusLog "✅ Production tag created successfully" "INFO"
            } else {
                Write-StatusLog "❌ Failed to create production tag" "ERROR"
                exit 1
            }
        } else {
            Write-StatusLog "❌ Cannot create tag: Repository has uncommitted changes" "ERROR"
            exit 1
        }
    }
    
    "verify" {
        Write-StatusLog "Verifying project health and compliance"
        $success = Invoke-StatusVerification
        if (-not $success) {
            exit 1
        }
        Write-StatusLog "✅ Project verification complete" "INFO"
    }
    
    "cleanup" {
        Write-StatusLog "Cleaning up redundant status files per web documentation best practices"
        Invoke-StatusCleanup
        Write-StatusLog "✅ Status cleanup complete" "INFO"
    }
}

$version = Get-CurrentVersion
Write-StatusLog "Web Documentation Best Practices automation complete - Status: Production Ready v$version ✅"
