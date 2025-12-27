# PowerShell script to upload project to GitHub
# Repository: https://github.com/Bandzuka/Kingdom-Clone.git

Write-Host "=== GitHub Upload Script ===" -ForegroundColor Cyan
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version 2>&1
    Write-Host "✓ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git first:" -ForegroundColor Yellow
    Write-Host "  1. Download from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "  2. Or run: winget install Git.Git" -ForegroundColor Yellow
    Write-Host "  3. Restart PowerShell after installation" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "Step 1: Initializing Git repository..." -ForegroundColor Cyan

# Initialize git if not already done
if (-not (Test-Path .git)) {
    git init
    Write-Host "✓ Repository initialized" -ForegroundColor Green
} else {
    Write-Host "✓ Repository already initialized" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 2: Adding remote origin..." -ForegroundColor Cyan

# Remove existing origin if it exists, then add new one
git remote remove origin 2>$null
git remote add origin https://github.com/Bandzuka/Kingdom-Clone.git
Write-Host "✓ Remote origin set to: https://github.com/Bandzuka/Kingdom-Clone.git" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Adding all files..." -ForegroundColor Cyan
git add .
Write-Host "✓ Files staged" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Creating initial commit..." -ForegroundColor Cyan
git commit -m "Initial commit: Kingdom Clash Web game" 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Commit created" -ForegroundColor Green
} else {
    Write-Host "⚠ No changes to commit (or commit already exists)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 5: Setting branch to main..." -ForegroundColor Cyan
git branch -M main 2>&1 | Out-Null
Write-Host "✓ Branch set to main" -ForegroundColor Green

Write-Host ""
Write-Host "Step 6: Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "⚠ You will be prompted for GitHub credentials" -ForegroundColor Yellow
Write-Host ""

# Push to GitHub
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓✓✓ Successfully uploaded to GitHub! ✓✓✓" -ForegroundColor Green
    Write-Host ""
    Write-Host "Repository URL: https://github.com/Bandzuka/Kingdom-Clone" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "✗ Push failed. Common issues:" -ForegroundColor Red
    Write-Host "  - Authentication failed: Use Personal Access Token instead of password" -ForegroundColor Yellow
    Write-Host "  - Repository doesn't exist or you don't have access" -ForegroundColor Yellow
    Write-Host "  - Network connection issues" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To create a Personal Access Token:" -ForegroundColor Cyan
    Write-Host "  1. Go to: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "  2. Generate new token (classic)" -ForegroundColor White
    Write-Host "  3. Select 'repo' scope" -ForegroundColor White
    Write-Host "  4. Use token as password when prompted" -ForegroundColor White
}

