# Kingdom Clash - Customer Package Script (Windows PowerShell)

$VERSION = "1.0.0"
$PACKAGE_NAME = "kingdom-clash-v$VERSION"
$OUTPUT_DIR = "release"

Write-Host "📦 Packaging Kingdom Clash v$VERSION..." -ForegroundColor Green

# Create output directory
New-Item -ItemType Directory -Force -Path $OUTPUT_DIR | Out-Null
New-Item -ItemType Directory -Force -Path "$OUTPUT_DIR\$PACKAGE_NAME" | Out-Null

Write-Host "📄 Copying files..." -ForegroundColor Yellow

# Copy essential files
Copy-Item -Path "backend" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\backend" -Recurse -Force
Copy-Item -Path "frontend" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\frontend" -Recurse -Force
Copy-Item -Path "docker-compose.yml" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force
Copy-Item -Path "docker-compose.prod.yml" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force
Copy-Item -Path "ENV_TEMPLATE.txt" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\.env.example" -Force
Copy-Item -Path "README.md" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force
Copy-Item -Path "DEPLOYMENT_GUIDE.md" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force
Copy-Item -Path "CUSTOMER_SETUP.md" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force
Copy-Item -Path "LEADERBOARD_IMPLEMENTATION.md" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force
Copy-Item -Path "BACKEND_TESTING.md" -Destination "$OUTPUT_DIR\$PACKAGE_NAME\" -Force

Write-Host "🧹 Cleaning up development files..." -ForegroundColor Yellow

# Remove development files
Remove-Item -Path "$OUTPUT_DIR\$PACKAGE_NAME\frontend\node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$OUTPUT_DIR\$PACKAGE_NAME\frontend\dist" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$OUTPUT_DIR\$PACKAGE_NAME\backend\main" -Force -ErrorAction SilentlyContinue

# Remove git files
Remove-Item -Path "$OUTPUT_DIR\$PACKAGE_NAME\.git" -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "📝 Creating README for customer..." -ForegroundColor Yellow

$startHereContent = @"
# 🎮 Kingdom Clash - Quick Start

## Installation (2 Minutes)

1. Install Docker Desktop:
   - Windows: https://docs.docker.com/desktop/install/windows-install/
   - Mac: https://docs.docker.com/desktop/install/mac-install/
   - Linux: https://docs.docker.com/desktop/install/linux-install/

2. Extract this package to a folder

3. Copy .env.example to .env:
   ``````powershell
   Copy-Item .env.example .env
   ``````

4. Generate secure password (PowerShell):
   ``````powershell
   -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]`$_})
   ``````
   
   Update ``.env`` file with this password:
   - Replace CHANGE_THIS_SECURE_PASSWORD
   - Replace CHANGE_THIS_TO_SECURE_RANDOM_STRING

5. Start the game:
   ``````powershell
   docker-compose up -d
   ``````

6. Open browser to http://localhost

7. Register an account and play! 🎮

## Need Help?

- See CUSTOMER_SETUP.md for detailed instructions
- See DEPLOYMENT_GUIDE.md for production deployment
- Check logs: ``docker-compose logs -f``

## What's Included

✅ Full tower defense game with 3 levels
✅ User authentication & save system
✅ Global leaderboard
✅ Animated sprites & effects
✅ PostgreSQL database
✅ Redis caching
✅ Production-ready Docker setup

Enjoy! 👑⚔️
"@

$startHereContent | Out-File -FilePath "$OUTPUT_DIR\$PACKAGE_NAME\START_HERE.md" -Encoding UTF8

Write-Host "🗜️ Creating archive..." -ForegroundColor Yellow

# Create ZIP archive
Compress-Archive -Path "$OUTPUT_DIR\$PACKAGE_NAME" -DestinationPath "$OUTPUT_DIR\$PACKAGE_NAME.zip" -Force

$SIZE = (Get-Item "$OUTPUT_DIR\$PACKAGE_NAME.zip").Length / 1MB
$SIZE_FORMATTED = "{0:N2} MB" -f $SIZE

Write-Host ""
Write-Host "✅ Created $PACKAGE_NAME.zip" -ForegroundColor Green
Write-Host "📊 Package size: $SIZE_FORMATTED" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎉 Package complete!" -ForegroundColor Green
Write-Host "📁 Location: $OUTPUT_DIR\" -ForegroundColor Cyan
Write-Host ""
Write-Host "📦 Deliverable:" -ForegroundColor Yellow
Write-Host "   - $PACKAGE_NAME.zip" -ForegroundColor White
Write-Host ""
Write-Host "🚀 Ready to deliver to customer!" -ForegroundColor Green


