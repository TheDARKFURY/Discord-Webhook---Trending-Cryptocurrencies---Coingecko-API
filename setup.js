#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Crypto Trending Tracker Bot...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from template');
    console.log('📝 Please edit .env file with your Discord bot credentials\n');
  } else {
    console.log('❌ env.example file not found');
  }
} else {
  console.log('✅ .env file already exists');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  const { execSync } = require('child_process');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully\n');
  } catch (error) {
    console.log('❌ Failed to install dependencies');
    console.log('Please run: npm install\n');
  }
} else {
  console.log('✅ Dependencies already installed\n');
}

console.log('🎉 Setup complete! Next steps:');
console.log('1. Edit .env file with your Discord bot credentials');
console.log('2. Run: npm run dev (for development) or npm start (for production)');
console.log('3. Visit http://localhost:3000 for the web dashboard');
console.log('\n📚 See README.md for detailed setup instructions');
