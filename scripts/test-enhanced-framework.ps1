# Enhanced Copilot Framework Test Script
# Tests new features and validates framework enhancements

Write-Host "=== Enhanced GitHub Copilot Framework Validation ===" -ForegroundColor Cyan
Write-Host "Framework Version: 2.1.0" -ForegroundColor Green
Write-Host "Testing new features and enhancements..." -ForegroundColor Yellow

# Test 1: Validate new instruction files exist
Write-Host "`n📋 Testing New Instruction Files..." -ForegroundColor Cyan

$newInstructionFiles = @(
    ".github\instructions\copilot-model-selection.instructions.md",
    ".github\instructions\prompt-engineering-patterns.instructions.md", 
    ".github\instructions\copilot-spaces-integration.instructions.md"
)

foreach ($file in $newInstructionFiles) {
    if (Test-Path $file) {
        Write-Host "✅ Found: $file" -ForegroundColor Green
    } else {
        Write-Host "❌ Missing: $file" -ForegroundColor Red
    }
}

# Test 2: Validate enhanced prompt templates
Write-Host "`n🚀 Testing Enhanced Prompt Templates..." -ForegroundColor Cyan

$enhancedPrompts = @(
    ".github\prompts\enhanced-framework-validation.prompt.md"
)

foreach ($prompt in $enhancedPrompts) {
    if (Test-Path $prompt) {
        Write-Host "✅ Found: $prompt" -ForegroundColor Green
    } else {
        Write-Host "❌ Missing: $prompt" -ForegroundColor Red
    }
}

# Test 3: Check VS Code settings enhancements
Write-Host "`n⚙️ Testing VS Code Settings..." -ForegroundColor Cyan

$settingsPath = ".vscode\settings.json"
if (Test-Path $settingsPath) {
    $settingsContent = Get-Content $settingsPath -Raw
    
    $requiredSettings = @(
        "github.copilot.chat.codeGeneration.useInstructionFiles",
        "github.copilot.editor.enableCodeActions",
        "github.copilot.enable"
    )
    
    foreach ($setting in $requiredSettings) {
        if ($settingsContent -match $setting) {
            Write-Host "✅ Found setting: $setting" -ForegroundColor Green
        } else {
            Write-Host "❌ Missing setting: $setting" -ForegroundColor Red
        }
    }
} else {
    Write-Host "❌ Settings file not found: $settingsPath" -ForegroundColor Red
}

# Test 4: Validate framework map updates
Write-Host "`n🗺️ Testing Framework Map..." -ForegroundColor Cyan

$frameworkMapPath = ".github\copilot-framework-map.md"
if (Test-Path $frameworkMapPath) {
    $mapContent = Get-Content $frameworkMapPath -Raw
    
    if ($mapContent -match "Framework Version.*2\.1\.0") {
        Write-Host "✅ Framework version updated to 2.1.0" -ForegroundColor Green
    } else {
        Write-Host "❌ Framework version not updated" -ForegroundColor Red
    }
    
    if ($mapContent -match "Total Files.*43") {
        Write-Host "✅ File count updated to 43" -ForegroundColor Green
    } else {
        Write-Host "❌ File count not updated" -ForegroundColor Red
    }
    
    $newFeatures = @("model selection", "prompt engineering", "Copilot Spaces")
    foreach ($feature in $newFeatures) {
        if ($mapContent -match $feature) {
            Write-Host "✅ Found new feature: $feature" -ForegroundColor Green
        } else {
            Write-Host "❌ Missing new feature: $feature" -ForegroundColor Red
        }
    }
} else {
    Write-Host "❌ Framework map not found: $frameworkMapPath" -ForegroundColor Red
}

# Test 5: Count total files
Write-Host "`n📊 File Count Validation..." -ForegroundColor Cyan

$instructionFiles = Get-ChildItem ".github\instructions\" -Filter "*.instructions.md" | Measure-Object
$promptFiles = Get-ChildItem ".github\prompts\" -Filter "*.prompt.md" | Measure-Object

$totalFiles = $instructionFiles.Count + $promptFiles.Count

Write-Host "Instruction Files: $($instructionFiles.Count)" -ForegroundColor Yellow
Write-Host "Prompt Files: $($promptFiles.Count)" -ForegroundColor Yellow
Write-Host "Total Files: $totalFiles" -ForegroundColor Yellow

if ($totalFiles -eq 43) {
    Write-Host "✅ File count matches expected (43)" -ForegroundColor Green
} else {
    Write-Host "❌ File count mismatch. Expected: 43, Found: $totalFiles" -ForegroundColor Red
}

# Summary
Write-Host "`n=== Validation Summary ===" -ForegroundColor Cyan
Write-Host "Enhanced GitHub Copilot Framework validation completed." -ForegroundColor Green
Write-Host "New features: Model Selection, Prompt Engineering, Copilot Spaces Integration" -ForegroundColor Green
Write-Host "Framework ready for enhanced AI-powered development workflows." -ForegroundColor Green

Write-Host "`n🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Test new features with: /enhanced-framework-validation" -ForegroundColor White
Write-Host "2. Apply model selection strategies for different tasks" -ForegroundColor White  
Write-Host "3. Use prompt engineering patterns for better results" -ForegroundColor White
Write-Host "4. Explore team collaboration with Copilot Spaces" -ForegroundColor White
