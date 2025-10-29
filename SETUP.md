# Quick Setup Guide

## Prerequisites

You need Node.js installed to run this application. Here are the installation options:

### Option 1: Install Node.js directly
1. Go to [nodejs.org](https://nodejs.org/)
2. Download and install the LTS version
3. Verify installation: `node --version` and `npm --version`

### Option 2: Install using Homebrew (macOS)
```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node
```

### Option 3: Install using nvm (Node Version Manager)
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal or run: source ~/.bashrc
# Install and use Node.js
nvm install node
nvm use node
```

## After Node.js is installed:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the application:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   - Go to `http://localhost:3000`
   - You'll see the web dashboard with 3 sections:
     - Current Trending Coins
     - Recent Changes
     - Alerts History

## Features Working:

✅ **Backend API**: Fetches data from CoinGecko every 15 minutes  
✅ **Web Dashboard**: Beautiful UI showing current trends and changes  
✅ **Change Detection**: Detects additions, removals, replacements, updates  
✅ **CLI Logging**: Color-coded console output  
✅ **Real-time Updates**: Dashboard auto-refreshes every 30 seconds  

## API Endpoints:

- `GET /api/current` - Current trending coins
- `GET /api/changes` - Recent changes detected  
- `GET /api/alerts` - Alert history
- `GET /api/status` - Application status

## Discord Bot (Optional):

The Discord bot functionality is available in the TypeScript version. To use it:

1. Set up your Discord bot credentials in `.env`
2. Run: `npm run dev:ts` (requires TypeScript setup)

For now, the simple JavaScript version focuses on the core functionality without Discord integration.
