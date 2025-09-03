# GitHub Copilot Tool Selection Quick Setup Guide
# This script provides instructions for manually selecting all required tools

Write-Host "GitHub Copilot Tool Selection Setup Guide" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""

Write-Host "MANUAL TOOL SELECTION REQUIRED" -ForegroundColor Yellow
Write-Host "VS Code Copilot doesn't reliably persist tool selections through settings."
Write-Host "You need to manually select tools each time you start a new chat session."
Write-Host ""

Write-Host "SETUP STEPS:" -ForegroundColor Cyan
Write-Host "1. Open GitHub Copilot Chat (Ctrl+Alt+I)"
Write-Host "2. Look for the 'Select Tools' button (⚙️) in the chat interface"
Write-Host "3. Click the ⚙️ button to open tool selection"
Write-Host "4. Select ALL the following tools:"
Write-Host ""

$tools = @(
    "codebase", "editor", "terminal", "workspace", "filesystem", 
    "browser", "github", "npm", "git", "shell", "debugger", 
    "extensions", "settings", "tasks", "problems", "search", 
    "references", "symbols", "testing", "coverage", "diagnostics", "intellisense"
)

$counter = 1
foreach ($tool in $tools) {
    Write-Host "   [$counter] $tool" -ForegroundColor White
    $counter++
}

Write-Host ""
Write-Host "5. Click 'Apply' or 'OK' to save tool selection"
Write-Host "6. Now use your 000-main-entry.prompt.md file"
Write-Host ""

Write-Host "TIP: You may need to repeat this process for each new chat session" -ForegroundColor Yellow
Write-Host ""

Write-Host "CURRENT SETTINGS STATUS:" -ForegroundColor Cyan
$settingsPath = "c:\Users\ct300299\DBCode\.vscode\settings.json"
if (Test-Path $settingsPath) {
    Write-Host "✅ Workspace settings.json exists" -ForegroundColor Green
    $settings = Get-Content $settingsPath -Raw
    if ($settings -match "github\.copilot\.chat\.codeGeneration\.useInstructionFiles") {
        Write-Host "✅ Instruction files are enabled" -ForegroundColor Green
    }
    if ($settings -match "github\.copilot\.chat\.promptFilesLocations") {
        Write-Host "✅ Prompt files location is configured" -ForegroundColor Green
    }
} else {
    Write-Host "❌ Settings file not found" -ForegroundColor Red
}

Write-Host ""
Write-Host "TROUBLESHOOTING:" -ForegroundColor Cyan
Write-Host "If tools still get deselected:"
Write-Host "- Restart VS Code completely"
Write-Host "- Check for GitHub Copilot extension updates"
Write-Host "- Try using a simpler prompt file first"
Write-Host "- Report the issue to GitHub Copilot support"
Write-Host ""

Read-Host "Press Enter to continue..."
