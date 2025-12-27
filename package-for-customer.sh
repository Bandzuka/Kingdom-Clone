#!/bin/bash
# Kingdom Clash - Customer Package Script

VERSION="1.0.0"
PACKAGE_NAME="kingdom-clash-v${VERSION}"
OUTPUT_DIR="release"

echo "📦 Packaging Kingdom Clash v${VERSION}..."

# Create output directory
mkdir -p ${OUTPUT_DIR}

# Create package directory
mkdir -p ${OUTPUT_DIR}/${PACKAGE_NAME}

echo "📄 Copying files..."

# Copy essential files
cp -r backend ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp -r frontend ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp docker-compose.yml ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp docker-compose.prod.yml ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp ENV_TEMPLATE.txt ${OUTPUT_DIR}/${PACKAGE_NAME}/.env.example
cp README.md ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp DEPLOYMENT_GUIDE.md ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp CUSTOMER_SETUP.md ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp LEADERBOARD_IMPLEMENTATION.md ${OUTPUT_DIR}/${PACKAGE_NAME}/
cp BACKEND_TESTING.md ${OUTPUT_DIR}/${PACKAGE_NAME}/

echo "🧹 Cleaning up development files..."

# Remove development files
rm -rf ${OUTPUT_DIR}/${PACKAGE_NAME}/frontend/node_modules
rm -rf ${OUTPUT_DIR}/${PACKAGE_NAME}/frontend/dist
rm -rf ${OUTPUT_DIR}/${PACKAGE_NAME}/backend/main

# Remove git files
rm -rf ${OUTPUT_DIR}/${PACKAGE_NAME}/.git
rm -rf ${OUTPUT_DIR}/${PACKAGE_NAME}/**/.git

echo "📝 Creating README for customer..."

cat > ${OUTPUT_DIR}/${PACKAGE_NAME}/START_HERE.md << 'EOF'
# 🎮 Kingdom Clash - Quick Start

## Installation (2 Minutes)

1. Install Docker Desktop:
   - Windows: https://docs.docker.com/desktop/install/windows-install/
   - Mac: https://docs.docker.com/desktop/install/mac-install/
   - Linux: https://docs.docker.com/desktop/install/linux-install/

2. Extract this package to a folder

3. Copy ENV_TEMPLATE.txt to .env:
   ```bash
   cp ENV_TEMPLATE.txt .env
   ```

4. Generate secure password:
   ```bash
   openssl rand -base64 32
   ```
   
   Update `.env` file with this password:
   - Replace CHANGE_THIS_SECURE_PASSWORD
   - Replace CHANGE_THIS_TO_SECURE_RANDOM_STRING

5. Start the game:
   ```bash
   docker-compose up -d
   ```

6. Open browser to http://localhost

7. Register an account and play! 🎮

## Need Help?

- See CUSTOMER_SETUP.md for detailed instructions
- See DEPLOYMENT_GUIDE.md for production deployment
- Check logs: `docker-compose logs -f`

## What's Included

✅ Full tower defense game with 3 levels
✅ User authentication & save system
✅ Global leaderboard
✅ Animated sprites & effects
✅ PostgreSQL database
✅ Redis caching
✅ Production-ready Docker setup

Enjoy! 👑⚔️
EOF

echo "🗜️ Creating archive..."

# Create tar.gz archive
cd ${OUTPUT_DIR}
tar -czf ${PACKAGE_NAME}.tar.gz ${PACKAGE_NAME}

# Create zip archive (for Windows users)
if command -v zip &> /dev/null; then
    zip -r ${PACKAGE_NAME}.zip ${PACKAGE_NAME}
    echo "✅ Created ${PACKAGE_NAME}.zip"
fi

echo "✅ Created ${PACKAGE_NAME}.tar.gz"

# Calculate sizes
SIZE_TAR=$(du -h ${PACKAGE_NAME}.tar.gz | cut -f1)
if [ -f ${PACKAGE_NAME}.zip ]; then
    SIZE_ZIP=$(du -h ${PACKAGE_NAME}.zip | cut -f1)
    echo "📊 Package sizes: TAR.GZ=${SIZE_TAR}, ZIP=${SIZE_ZIP}"
else
    echo "📊 Package size: TAR.GZ=${SIZE_TAR}"
fi

echo ""
echo "🎉 Package complete!"
echo "📁 Location: ${OUTPUT_DIR}/"
echo ""
echo "📦 Deliverables:"
echo "   - ${PACKAGE_NAME}.tar.gz (for Linux/Mac)"
if [ -f ${PACKAGE_NAME}.zip ]; then
    echo "   - ${PACKAGE_NAME}.zip (for Windows)"
fi
echo ""
echo "🚀 Ready to deliver to customer!"


