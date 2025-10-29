import dotenv from 'dotenv';
import cron from 'node-cron';
import { CoinGeckoService } from './services/coingecko';
import { ChangeDetector } from './services/changeDetector';
import { Logger } from './services/logger';
import { DiscordBot } from './bot/discordBot';
import { WebServer } from './web/server';
import { DiscordWebhookService } from './services/webhook';
import { CoinData } from './types';

dotenv.config();

class CryptoTrendingTracker {
  private coingeckoService: CoinGeckoService;
  private changeDetector: ChangeDetector;
  private discordBot?: DiscordBot;
  private webServer?: WebServer;
  private webhookService?: DiscordWebhookService;
  private currentCoins: CoinData[] = [];
  private lastUpdate: Date = new Date();
  private isInitialized: boolean = false;

  constructor() {
    this.coingeckoService = new CoinGeckoService();
    this.changeDetector = new ChangeDetector();
    // Initialize in the selected mode
    if (process.env.DISCORD_WEBHOOK_URL) {
      this.webhookService = new DiscordWebhookService(process.env.DISCORD_WEBHOOK_URL);
    } else {
      this.discordBot = new DiscordBot();
      this.webServer = new WebServer();
    }
  }

  async initialize(): Promise<void> {
    try {
      Logger.logInfo('Initializing Crypto Trending Tracker...');

      // Determine mode
      const webhookMode = Boolean(process.env.DISCORD_WEBHOOK_URL);

      if (webhookMode) {
        this.validateEnvironment(true);
        Logger.logInfo('Starting in Webhook mode (no bot/server).');
      } else {
        this.validateEnvironment(false);
        // Initialize Discord bot
        await this.discordBot!.login(process.env.DISCORD_BOT_TOKEN!);
        // Register Discord commands
        await this.discordBot!.registerCommands(
          process.env.DISCORD_CLIENT_ID!,
          process.env.DISCORD_GUILD_ID!
        );
        // Set up Discord command handler
        this.setupDiscordCommands();
        // Start web server
        const port = parseInt(process.env.PORT || '3000');
        this.webServer!.start(port);
        Logger.logInfo(`Web UI available at: http://localhost:${port}`);
      }

      // Initial data fetch
      await this.fetchAndProcessData();

      // Set up cron job for 15-minute intervals
      this.setupCronJob();

      this.isInitialized = true;
      Logger.logSuccess('Crypto Trending Tracker initialized successfully!');
      Logger.logInfo('Monitoring trending crypto every 15 minutes...');

    } catch (error) {
      Logger.logError(`Failed to initialize: ${error}`);
      process.exit(1);
    }
  }

  private validateEnvironment(webhookMode: boolean): void {
    if (webhookMode) {
      const requiredEnvVars = ['DISCORD_WEBHOOK_URL'];
      const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
      if (missingVars.length > 0) {
        throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
      }
      return;
    }
    const requiredEnvVars = [
      'DISCORD_BOT_TOKEN',
      'DISCORD_CLIENT_ID',
      'DISCORD_GUILD_ID'
    ];
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
  }

  private setupDiscordCommands(): void {
    this.discordBot!.getClient().on('interactionCreate', async (interaction) => {
      if (interaction.isChatInputCommand()) {
        await this.discordBot!.handleCommand(
          interaction,
          this.currentCoins,
          this.lastUpdate,
          () => this.fetchAndProcessData()
        );
      }
    });
  }

  private setupCronJob(): void {
    // Run every 15 minutes
    cron.schedule('*/15 * * * *', async () => {
      Logger.logInfo('Cron tick: starting scheduled data fetch...');
      await this.fetchAndProcessData();
      Logger.logSuccess('Cron tick: scheduled data fetch completed.');
    });

    Logger.logInfo('Cron job scheduled for every 15 minutes');
  }

  private async fetchAndProcessData(): Promise<void> {
    try {
      Logger.logInfo('Fetching trending crypto data...');
      
      const newCoins = await this.coingeckoService.getTrendingCoins();
      
      if (this.currentCoins.length === 0) {
        // First run - just store the data
        this.currentCoins = newCoins;
        this.lastUpdate = new Date();
        if (this.webServer) {
          this.webServer.updateData(newCoins, { added: [], removed: [], replaced: [], updated: [] });
        }
        // In webhook-only mode, send an immediate snapshot
        if (this.webhookService) {
          await this.webhookService.sendSnapshot(newCoins);
        }
        
        Logger.logSuccess('Initial data loaded successfully');
        Logger.logCoinList(newCoins, 'Initial Trending Coins');
        return;
      }

      // Compare with previous data
      const changes = this.changeDetector.detectChanges(this.currentCoins, newCoins);
      
      if (this.changeDetector.hasChanges(changes)) {
        Logger.logAlert({
          timestamp: new Date(),
          changes,
          currentList: newCoins
        });
        const alertPayload = {
          timestamp: new Date(),
          changes,
          currentList: newCoins
        };
        // Send Discord alert via selected mode
        if (this.webhookService) {
          await this.webhookService.sendAlert(alertPayload);
        } else if (this.discordBot && process.env.DISCORD_ALERT_CHANNEL_ID) {
          await this.discordBot.sendAlert(process.env.DISCORD_ALERT_CHANNEL_ID, alertPayload);
        }
        // Update web server with alert data if server enabled
        if (this.webServer) {
          this.webServer.updateData(newCoins, changes, alertPayload);
        }
      } else {
        Logger.logInfo('No changes detected in trending crypto list');
        if (this.webServer) {
          this.webServer.updateData(newCoins, changes);
        }
      }

      // In webhook-only mode, always post a periodic snapshot every run
      if (this.webhookService) {
        await this.webhookService.sendSnapshot(newCoins);
      }

      // Update current data
      this.currentCoins = newCoins;
      this.lastUpdate = new Date();

      // Log current list
      Logger.logCoinList(newCoins, 'Current Trending Coins');

    } catch (error) {
      Logger.logError(`Error fetching or processing data: ${error}`);
    }
  }

  // Manual trigger for testing
  async triggerUpdate(): Promise<void> {
    Logger.logInfo('Manual update triggered');
    await this.fetchAndProcessData();
  }

  getStatus() {
    return {
      isInitialized: this.isInitialized,
      currentCoinsCount: this.currentCoins.length,
      lastUpdate: this.lastUpdate,
      discordBotReady: this.discordBot ? this.discordBot.isBotReady() : false
    };
  }
}

// Create and start the application
const app = new CryptoTrendingTracker();

// Handle graceful shutdown
process.on('SIGINT', () => {
  Logger.logInfo('Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  Logger.logInfo('Shutting down gracefully...');
  process.exit(0);
});

// Start the application
app.initialize().catch((error) => {
  Logger.logError(`Application failed to start: ${error}`);
  process.exit(1);
});

export default app;
