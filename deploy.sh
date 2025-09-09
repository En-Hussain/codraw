#!/bin/bash

# Codraw Deployment Script
# This script automates the deployment process

echo "🚀 Starting Codraw deployment process..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📁 Initializing git repository..."
    git init
fi

# Add all files
echo "📦 Adding files to git..."
git add .

# Commit changes
echo "💾 Committing changes..."
git commit -m "Deploy: Codraw v1.0.0 - $(date)"

# Check if remote origin exists
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "🔗 Adding remote origin..."
    git remote add origin https://github.com/En-Hussain/codraw.git
fi

# Push to GitHub
echo "⬆️ Pushing to GitHub..."
git push -u origin main

# Check if user is logged in to npm
if ! npm whoami > /dev/null 2>&1; then
    echo "🔐 Please log in to npm first:"
    echo "   npm login"
    exit 1
fi

# Publish to npm
echo "📤 Publishing to npm..."
npm publish

echo "✅ Deployment completed successfully!"
echo "🌐 GitHub: https://github.com/En-Hussain/codraw"
echo "📦 NPM: https://www.npmjs.com/package/codraw"
echo "📧 Support: hsn.nati3@gmail.com"
