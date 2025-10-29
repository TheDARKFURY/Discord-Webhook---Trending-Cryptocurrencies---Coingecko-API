# 🚀 Crypto Trending Tracker - Complete Setup Guide

## 🎯 **What This Application Does:**

- **Monitors CoinGecko trending crypto** every 15 minutes
- **Detects changes**: additions, removals, replacements, updates
- **Web Dashboard**: Beautiful UI with live data
- **Discord Bot**: Slash commands and automatic alerts
- **CLI Logging**: Color-coded console output

## 📁 **Project Structure:**
```
discord bot bungee/
├── src/
│   ├── index-simple.js      # Backend + UI only (JavaScript)
│   ├── index.ts             # TypeScript version with Discord bot
│   └── services/            # Core logic
├── start-discord-bot.js     # Discord bot (JavaScript, no TypeScript issues)
├── public/
│   └── index.html           # Web dashboard
├── demo.html               # Demo page
├── package.json            # Dependencies and scripts
└── .env                    # Environment variables
```

## 🚀 **Quick Start Options:**

### Option 1: Backend + UI Only (No Discord)
```bash
# Install dependencies
npm install

# Run the application
npm run dev

# Open web dashboard
# http://localhost:3000
```

### Option 2: Full Discord Bot + Backend + UI
```bash
# Install dependencies
npm install

# Set up Discord bot credentials in .env file
# (See Discord Setup section below)

# Run Discord bot
npm run discord

# Or with auto-reload
npm run dev:discord
```

## 🤖 **Discord Bot Setup:**

### Step 1: Create Discord Application
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Give it a name (e.g., "Crypto Trending Tracker")
4. Click "Create"

### Step 2: Create Bot
1. Go to "Bot" section
2. Click "Add Bot"
3. Copy the "Token" → `DISCORD_BOT_TOKEN`
4. Copy "Application ID" → `DISCORD_CLIENT_ID`

### Step 3: Get Server ID
1. In Discord, right-click your server name
2. Click "Copy Server ID" (enable Developer Mode first)
3. This is your `DISCORD_GUILD_ID`

### Step 4: Create Alert Channel (Optional)
1. Create a channel (e.g., `#crypto-updates`)
2. Right-click channel → "Copy Channel ID"
3. This is your `DISCORD_ALERT_CHANNEL_ID`

### Step 5: Invite Bot to Server
1. Go to OAuth2 > URL Generator
2. Select "bot" and "applications.commands" scopes
3. Select permissions:
   - Send Messages
   - Use Slash Commands
   - Embed Links
   - Read Message History
4. Copy the generated URL and open it to invite the bot

### Step 6: Configure Environment
Create `.env` file:
```bash
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_server_id_here
DISCORD_ALERT_CHANNEL_ID=your_channel_id_here
PORT=3001
```

## 📋 **Discord Bot Commands:**

- `/trending` - Get current trending crypto (compact view)
- `/showlist` - Show detailed current trending crypto list
- `/updatelist` - Manually trigger an update and show changes
- `/updatenow` - Show current trending crypto status
- `/status` - Check bot status and last update time
- `/help` - Show all available commands

## 🔔 **Automatic Features:**

### Every 15 Minutes:
- ✅ Fetches latest trending crypto from CoinGecko
- ✅ Compares with previous data
- ✅ Detects changes: Added, Removed, Replaced, Updated
- ✅ Posts alerts to Discord channel (if configured)
- ✅ Updates web dashboard
- ✅ Logs changes to CLI

### Real-time Web Dashboard:
- **Current Trending**: Live list of trending cryptocurrencies
- **Recent Changes**: Detected changes with color coding
- **Alerts History**: Historical record of all alerts
- Auto-refreshes every 30 seconds

## 🖥️ **Server Deployment:**

### Option 1: Using PM2 (Recommended)
```bash
# Install PM2 globally
npm install -g pm2

# Install dependencies
npm install

# Start the application
pm2 start start-discord-bot.js --name "crypto-tracker"

# Save PM2 configuration
pm2 save
pm2 startup

# Monitor
pm2 status
pm2 logs crypto-tracker
```

### Option 2: Using Docker
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3001

CMD ["node", "start-discord-bot.js"]
```

```bash
# Build and run
docker build -t crypto-tracker .
docker run -d --name crypto-tracker -p 3001:3001 --env-file .env crypto-tracker
```

### Option 3: Using systemd (Linux)
```bash
# Create service file
sudo nano /etc/systemd/system/crypto-tracker.service
```

```ini
[Unit]
Description=Crypto Trending Tracker
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/path/to/discord-bot-bungee
ExecStart=/usr/bin/node start-discord-bot.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start
sudo systemctl daemon-reload
sudo systemctl enable crypto-tracker
sudo systemctl start crypto-tracker
sudo systemctl status crypto-tracker
```

## 🔧 **Available Scripts:**

```bash
# Backend + UI only
npm run dev              # Development with auto-reload
npm start                # Production

# Discord Bot (JavaScript - no TypeScript issues)
npm run discord          # Start Discord bot
npm run dev:discord      # Discord bot with auto-reload

# TypeScript versions (may have compilation issues)
npm run dev:ts           # TypeScript development
npm run build            # Build TypeScript
npm run start:ts         # Run built TypeScript

# Testing
node test-api.js         # Test CoinGecko API connection
```

## 🌐 **Web Dashboard Features:**

### URL: `http://localhost:3001` (or your server IP)

**Three Main Sections:**
1. **Current Trending**: Live list of trending cryptocurrencies
2. **Recent Changes**: Detected changes with highlighting
3. **Alerts History**: Historical record of all alerts

**API Endpoints:**
- `GET /api/current` - Current trending coins
- `GET /api/changes` - Recent changes detected
- `GET /api/alerts` - Alert history
- `GET /api/status` - Application status

## 📊 **What You'll See:**

### CLI Output:
```
=== Current Trending Coins ===
Score | Name (Symbol) | Price | 24h Change | Volume | Market Cap | Rank
────────────────────────────────────────────────────────────────────────
    0 | Aster (ASTER) | $1.10 | -9.26% | $618.22M | $2.22B | 62
    1 | Bitcoin (BTC) | $107753.26 | -2.70% | $58.95B | $2.15T | 1
    ...
```

### Discord Alerts:
```
🚨 Trending Crypto Alert!
Changes detected in the trending crypto list!

🟢 Added:
• NewCoin (NEW) - $1.23

🔴 Removed:
• OldCoin (OLD) - $0.45

📊 Updated:
• Bitcoin (BTC): Price: $107000 → $107753
```

## 🚨 **Troubleshooting:**

### Common Issues:

1. **"node not found"**: Install Node.js from [nodejs.org](https://nodejs.org/)
2. **"npm not found"**: Node.js installation includes npm
3. **Discord bot not responding**: Check bot token and permissions
4. **Slash commands not showing**: Restart the bot and wait a few minutes
5. **API errors**: Check internet connection and CoinGecko API status
6. **Port already in use**: Change PORT in .env file

### Check Installation:
```bash
node --version    # Should show version number
npm --version     # Should show version number
```

### Discord Bot Issues:
- Verify bot is online in your server
- Check that slash commands are registered
- Ensure bot has proper permissions
- Check console for error messages

## 🎉 **You're Ready!**

### For Backend + UI Only:
```bash
npm run dev
# Open http://localhost:3000
```

### For Full Discord Bot:
```bash
npm run discord
# Test with /help command in Discord
# Open http://localhost:3001 for web dashboard
```

The application will:
- ✅ Monitor CoinGecko trending crypto every 15 minutes
- ✅ Detect and alert on changes
- ✅ Provide beautiful web dashboard
- ✅ Respond to Discord slash commands
- ✅ Post automatic updates to Discord channel
- ✅ Log everything to CLI with color coding

## 📞 **Support:**

- Check the console logs for detailed error messages
- Verify your `.env` file has all required variables
- Ensure Discord bot has proper permissions
- Test API connection with `node test-api.js`

Happy tracking! 🚀📈
