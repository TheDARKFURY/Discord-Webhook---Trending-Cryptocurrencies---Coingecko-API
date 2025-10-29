# Crypto Trending Tracker Bot

A Discord bot that monitors CoinGecko's trending cryptocurrency API and alerts users when changes are detected in the trending list.

## Features

- 🔍 **Real-time Monitoring**: Tracks CoinGecko's trending crypto API every 15 minutes
- 🚨 **Change Detection**: Detects additions, removals, replacements, and updates in the trending list
- 🤖 **Discord Integration**: Sends alerts to Discord channels and responds to slash commands
- 🌐 **Web Dashboard**: Beautiful web UI showing current trends, changes, and alert history
- 📊 **Detailed Logging**: Comprehensive CLI logging with color-coded output
- ⚡ **TypeScript**: Fully typed codebase for better development experience

## Project Structure

```
discord bot bungee/
├── src/
│   ├── types/           # TypeScript type definitions
│   ├── services/        # Core business logic
│   │   ├── coingecko.ts     # CoinGecko API integration
│   │   ├── changeDetector.ts # Change detection logic
│   │   └── logger.ts        # CLI logging system
│   ├── bot/             # Discord bot implementation
│   │   └── discordBot.ts
│   ├── web/             # Web server and UI
│   │   └── server.ts
│   └── index.ts         # Main application entry point
├── public/              # Static web assets
│   └── index.html       # Web dashboard
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `env.example` to `.env` and fill in your Discord bot credentials:
   ```bash
   cp env.example .env
   ```

   Required environment variables:
   - `DISCORD_BOT_TOKEN`: Your Discord bot token
   - `DISCORD_CLIENT_ID`: Your Discord application client ID
   - `DISCORD_GUILD_ID`: Your Discord server ID
   - `DISCORD_ALERT_CHANNEL_ID`: (Optional) Channel ID for alerts
   - `PORT`: (Optional) Web server port (default: 3000)

3. **Create a Discord Bot:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the bot token to your `.env` file
   - Copy the application ID to `DISCORD_CLIENT_ID`
   - Enable "Message Content Intent" in bot settings

4. **Invite the bot to your server:**
   - Go to OAuth2 > URL Generator
   - Select "bot" and "applications.commands" scopes
   - Select necessary permissions (Send Messages, Use Slash Commands, etc.)
   - Use the generated URL to invite the bot

## Usage

### Running the Bot

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

### Discord Commands

- `/trending` - Get current trending crypto coins
- `/status` - Check bot status and last update time
- `/help` - Show available commands

### Web Dashboard

Once running, visit `http://localhost:3000` to access the web dashboard with three sections:

1. **Current Trending**: Live list of trending cryptocurrencies
2. **Recent Changes**: Shows detected changes (additions, removals, replacements, updates)
3. **Alerts History**: Historical record of all alerts

## How It Works

1. **Data Fetching**: Every 15 minutes, the bot fetches trending crypto data from CoinGecko API
2. **Change Detection**: Compares new data with previous data to detect:
   - **Additions**: New coins added to trending list
   - **Removals**: Coins removed from trending list
   - **Replacements**: Coins that replaced others at similar positions
   - **Updates**: Changes in price, volume, or market cap data
3. **Alerting**: When changes are detected:
   - Logs detailed information to CLI
   - Sends Discord alerts (if channel configured)
   - Updates web dashboard
4. **Storage**: Maintains current state and alert history in memory

## API Endpoints

The web server provides these REST endpoints:

- `GET /api/current` - Current trending coins
- `GET /api/changes` - Recent changes detected
- `GET /api/alerts` - Alert history
- `GET /api/status` - Bot status and statistics

## Configuration

### Discord Bot Permissions

The bot needs these permissions:
- Send Messages
- Use Slash Commands
- Embed Links
- Read Message History

### Customization

You can modify the monitoring interval by changing the cron expression in `src/index.ts`:

```typescript
// Change from every 15 minutes to every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  // ...
});
```

## Troubleshooting

### Common Issues

1. **Bot not responding to commands:**
   - Ensure the bot has proper permissions
   - Check that slash commands are registered
   - Verify the bot is online in your server

2. **API rate limits:**
   - CoinGecko has rate limits; the bot includes proper error handling
   - If you hit limits, the bot will retry on the next scheduled run

3. **Web dashboard not loading:**
   - Check that the port is not already in use
   - Ensure all dependencies are installed

### Logs

The bot provides detailed logging with color-coded output:
- 🔵 **INFO**: General information
- 🟢 **SUCCESS**: Successful operations
- 🔴 **ERROR**: Errors and failures
- 🟡 **WARNING**: Warnings and issues

## Development

### Adding New Features

1. **New Discord Commands**: Add to `src/bot/discordBot.ts`
2. **API Integrations**: Add to `src/services/`
3. **Web UI**: Modify `public/index.html`
4. **Types**: Update `src/types/index.ts`

### Testing

The bot includes a manual trigger for testing:
```typescript
// In your code
await app.triggerUpdate();
```

## License

MIT License - feel free to use and modify as needed.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the logs for error messages
3. Ensure all environment variables are set correctly
4. Verify Discord bot permissions and setup
