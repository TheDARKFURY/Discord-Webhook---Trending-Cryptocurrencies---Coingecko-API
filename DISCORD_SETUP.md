# 🤖 Discord Bot Setup Guide

## ✅ Your Environment is Ready!

Your `.env` file looks correct:
- ✅ `DISCORD_BOT_TOKEN` - Your bot token
- ✅ `DISCORD_CLIENT_ID` - Your application ID  
- ✅ `DISCORD_GUILD_ID` - Your server ID
- ✅ `PORT=3001` - Web server port

## 🚀 How to Start the Bot:

### 1. Start the TypeScript Version (with Discord bot):
```bash
npm run dev:ts
```

### 2. Or build and run:
```bash
npm run build
npm run start:ts
```

## 📋 Discord Commands Available:

Once the bot is running, you'll have these slash commands:

- `/trending` - Get current trending crypto (compact view)
- `/showlist` - Show detailed current trending crypto list  
- `/updatelist` - Manually trigger an update and show changes
- `/status` - Check bot status and last update time
- `/help` - Show all available commands

## 🔔 Automatic Updates:

### To get automatic updates in a Discord channel:

1. **Create a channel** in your Discord server (e.g., `#crypto-updates`)

2. **Get the channel ID**:
   - Right-click on the channel
   - Click "Copy Channel ID" (you need Developer Mode enabled)
   - Add it to your `.env` file:
   ```bash
   DISCORD_ALERT_CHANNEL_ID=your_channel_id_here
   ```

3. **Restart the bot** - it will now automatically post updates when changes are detected!

## 🎯 What the Bot Does:

### Automatic Updates (every 15 minutes):
- ✅ Monitors CoinGecko trending crypto
- ✅ Detects changes: additions, removals, replacements, updates
- ✅ Posts alerts to your Discord channel when changes are found
- ✅ Updates the web dashboard at `http://localhost:3001`

### Manual Commands:
- ✅ `/showlist` - See current trending crypto
- ✅ `/updatelist` - Force an update and check for changes
- ✅ `/status` - Check if bot is working
- ✅ `/help` - See all commands

## 🔧 Troubleshooting:

### "Slash commands not showing":
1. Make sure the bot is online in your server
2. Check that you have the correct `DISCORD_GUILD_ID` in `.env`
3. Try restarting the bot

### "Bot not responding":
1. Check the console for error messages
2. Verify your bot token is correct
3. Make sure the bot has proper permissions

### "No automatic updates":
1. Check that `DISCORD_ALERT_CHANNEL_ID` is set in `.env`
2. Make sure the bot can send messages in that channel
3. Check the console for any errors

## 🎉 You're Ready!

1. **Start the bot**: `npm run dev:ts`
2. **Test commands**: Try `/help` in Discord
3. **Set up alerts**: Add `DISCORD_ALERT_CHANNEL_ID` to `.env`
4. **Watch for updates**: The bot will post changes automatically!

The bot will now:
- ✅ Monitor trending crypto every 15 minutes
- ✅ Post updates to your Discord channel
- ✅ Respond to slash commands
- ✅ Update the web dashboard
