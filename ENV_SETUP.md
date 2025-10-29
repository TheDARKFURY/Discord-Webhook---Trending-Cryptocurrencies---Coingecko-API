# Environment Variables Setup

## Required for Discord Bot (Optional)

Create a `.env` file in the project root with the following variables:

```bash
# Discord Bot Configuration (Optional - only needed for Discord bot features)
DISCORD_BOT_TOKEN=your_discord_bot_token_here
DISCORD_CLIENT_ID=your_discord_client_id_here
DISCORD_GUILD_ID=your_discord_server_id_here
DISCORD_ALERT_CHANNEL_ID=your_alert_channel_id_here

# Web Server Configuration
PORT=3001
```

## How to Get Discord Bot Credentials

### 1. Create Discord Application
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Give it a name (e.g., "Crypto Trending Tracker")
4. Click "Create"

### 2. Get Bot Token
1. Go to "Bot" section in your application
2. Click "Add Bot"
3. Copy the "Token" and paste it as `DISCORD_BOT_TOKEN`

### 3. Get Client ID
1. Go to "General Information" section
2. Copy the "Application ID" and paste it as `DISCORD_CLIENT_ID`

### 4. Get Server ID
1. In Discord, right-click on your server name
2. Click "Copy Server ID" (you need Developer Mode enabled)
3. Paste it as `DISCORD_GUILD_ID`

### 5. Get Channel ID (Optional)
1. Right-click on the channel where you want alerts
2. Click "Copy Channel ID" (you need Developer Mode enabled)
3. Paste it as `DISCORD_ALERT_CHANNEL_ID`

### 6. Invite Bot to Server
1. Go to OAuth2 > URL Generator
2. Select "bot" and "applications.commands" scopes
3. Select these permissions:
   - Send Messages
   - Use Slash Commands
   - Embed Links
   - Read Message History
4. Copy the generated URL and open it to invite the bot

## For Backend + UI Only (No Discord)

If you only want the backend and web UI without Discord bot:

1. **Skip the .env file** - the application will work without it
2. **Run the application**: `npm run dev`
3. **Access the web UI**: `http://localhost:3000`

The application will:
- ✅ Fetch trending crypto data every 15 minutes
- ✅ Show changes in CLI logs
- ✅ Display data in web dashboard
- ❌ No Discord alerts (bot features disabled)

## Testing

After setting up the .env file:

1. **Test the application**: `npm run dev`
2. **Check CLI output**: You should see trending crypto data
3. **Open web dashboard**: `http://localhost:3000`
4. **Test Discord bot**: Use `/trending`, `/status`, `/help` commands

## Troubleshooting

### "Invalid Bot Token"
- Check that you copied the token correctly
- Make sure there are no extra spaces
- Regenerate the token if needed

### "Missing Access"
- Check that the bot has proper permissions
- Re-invite the bot with correct permissions

### "Unknown Application"
- Check that `DISCORD_CLIENT_ID` is correct
- Make sure the application exists in Discord Developer Portal

### Bot Not Responding
- Check that the bot is online in your server
- Verify slash commands are registered
- Check console for error messages
