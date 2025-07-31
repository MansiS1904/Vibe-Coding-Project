#!/bin/bash

# Deploy script for Angular application to development environment
# Usage: ./deploy-dev.sh <build-number> <server> <deploy-path>

set -e

BUILD_NUMBER=$1
DEV_SERVER=$2
DEV_PATH=$3
APP_NAME="user-management-app"

echo "🚀 Starting deployment to development environment..."
echo "Build Number: $BUILD_NUMBER"
echo "Server: $DEV_SERVER"
echo "Path: $DEV_PATH"

# Validate parameters
if [ -z "$BUILD_NUMBER" ] || [ -z "$DEV_SERVER" ] || [ -z "$DEV_PATH" ]; then
    echo "❌ Error: Missing required parameters"
    echo "Usage: $0 <build-number> <server> <deploy-path>"
    exit 1
fi

# Check if dist directory exists
if [ ! -d "dist/$APP_NAME" ]; then
    echo "❌ Error: Build directory not found. Run 'npm run build' first."
    exit 1
fi

# Create deployment package
echo "📦 Creating deployment package..."
cd dist
tar -czf "${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz" "$APP_NAME/"
cd ..

echo "📋 Package created: ${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz"
echo "📊 Package size: $(du -h dist/${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz | cut -f1)"

# Create backup of current deployment (if exists)
echo "💾 Creating backup of current deployment..."
ssh "user@$DEV_SERVER" "
    if [ -d '$DEV_PATH' ] && [ \"\$(ls -A $DEV_PATH)\" ]; then
        sudo tar -czf /tmp/${APP_NAME}-backup-\$(date +%Y%m%d-%H%M%S).tar.gz -C '$DEV_PATH' . || true
        echo 'Backup created successfully'
    else
        echo 'No existing deployment to backup'
    fi
"

# Upload and deploy
echo "🔄 Uploading package to server..."
scp "dist/${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz" "user@$DEV_SERVER:/tmp/"

echo "🔧 Deploying application..."
ssh "user@$DEV_SERVER" "
    # Stop web server
    sudo systemctl stop nginx || echo 'Nginx not running'
    
    # Clear deployment directory
    sudo mkdir -p '$DEV_PATH'
    sudo rm -rf '$DEV_PATH'/*
    
    # Extract new deployment
    sudo tar -xzf '/tmp/${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz' -C '$DEV_PATH' --strip-components=1
    
    # Set permissions
    sudo chown -R www-data:www-data '$DEV_PATH'
    sudo chmod -R 755 '$DEV_PATH'
    
    # Start web server
    sudo systemctl start nginx
    sudo systemctl status nginx --no-pager
    
    # Clean up
    rm -f '/tmp/${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz'
    
    echo 'Deployment completed successfully!'
"

# Cleanup local files
rm -f "dist/${APP_NAME}-dev-${BUILD_NUMBER}.tar.gz"

echo "✅ Deployment completed successfully!"
echo "🌐 Application should be available at: http://$DEV_SERVER" 