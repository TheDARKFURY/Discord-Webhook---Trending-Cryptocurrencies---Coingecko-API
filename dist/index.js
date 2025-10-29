"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const node_cron_1 = __importDefault(require("node-cron"));
const coingecko_1 = require("./services/coingecko");
const changeDetector_1 = require("./services/changeDetector");
const logger_1 = require("./services/logger");
const discordBot_1 = require("./bot/discordBot");
const server_1 = require("./web/server");
const webhook_1 = require("./services/webhook");
dotenv_1.default.config();
class CryptoTrendingTracker {
    constructor() {
        this.currentCoins = [];
        this.lastUpdate = new Date();
        this.isInitialized = false;
        this.coingeckoService = new coingecko_1.CoinGeckoService();
        this.changeDetector = new changeDetector_1.ChangeDetector();
        // Initialize in the selected mode
        if (process.env.DISCORD_WEBHOOK_URL) {
            this.webhookService = new webhook_1.DiscordWebhookService(process.env.DISCORD_WEBHOOK_URL);
        }
        else {
            this.discordBot = new discordBot_1.DiscordBot();
            this.webServer = new server_1.WebServer();
        }
    }
    async initialize() {
        try {
            logger_1.Logger.logInfo('Initializing Crypto Trending Tracker...');
            // Determine mode
            const webhookMode = Boolean(process.env.DISCORD_WEBHOOK_URL);
            if (webhookMode) {
                this.validateEnvironment(true);
                logger_1.Logger.logInfo('Starting in Webhook mode (no bot/server).');
            }
            else {
                this.validateEnvironment(false);
                // Initialize Discord bot
                await this.discordBot.login(process.env.DISCORD_BOT_TOKEN);
                // Register Discord commands
                await this.discordBot.registerCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_GUILD_ID);
                // Set up Discord command handler
                this.setupDiscordCommands();
                // Start web server
                const port = parseInt(process.env.PORT || '3000');
                this.webServer.start(port);
                logger_1.Logger.logInfo(`Web UI available at: http://localhost:${port}`);
            }
            // Initial data fetch
            await this.fetchAndProcessData();
            // Set up cron job for 15-minute intervals
            this.setupCronJob();
            this.isInitialized = true;
            logger_1.Logger.logSuccess('Crypto Trending Tracker initialized successfully!');
            logger_1.Logger.logInfo('Monitoring trending crypto every 15 minutes...');
        }
        catch (error) {
            logger_1.Logger.logError(`Failed to initialize: ${error}`);
            process.exit(1);
        }
    }
    validateEnvironment(webhookMode) {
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
    setupDiscordCommands() {
        this.discordBot.getClient().on('interactionCreate', async (interaction) => {
            if (interaction.isChatInputCommand()) {
                await this.discordBot.handleCommand(interaction, this.currentCoins, this.lastUpdate, () => this.fetchAndProcessData());
            }
        });
    }
    setupCronJob() {
        // Run every 15 minutes
        node_cron_1.default.schedule('*/15 * * * *', async () => {
            logger_1.Logger.logInfo('Cron tick: starting scheduled data fetch...');
            await this.fetchAndProcessData();
            logger_1.Logger.logSuccess('Cron tick: scheduled data fetch completed.');
        });
        logger_1.Logger.logInfo('Cron job scheduled for every 15 minutes');
    }
    async fetchAndProcessData() {
        try {
            logger_1.Logger.logInfo('Fetching trending crypto data...');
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
                logger_1.Logger.logSuccess('Initial data loaded successfully');
                logger_1.Logger.logCoinList(newCoins, 'Initial Trending Coins');
                return;
            }
            // Compare with previous data
            const changes = this.changeDetector.detectChanges(this.currentCoins, newCoins);
            if (this.changeDetector.hasChanges(changes)) {
                logger_1.Logger.logAlert({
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
                }
                else if (this.discordBot && process.env.DISCORD_ALERT_CHANNEL_ID) {
                    await this.discordBot.sendAlert(process.env.DISCORD_ALERT_CHANNEL_ID, alertPayload);
                }
                // Update web server with alert data if server enabled
                if (this.webServer) {
                    this.webServer.updateData(newCoins, changes, alertPayload);
                }
            }
            else {
                logger_1.Logger.logInfo('No changes detected in trending crypto list');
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
            logger_1.Logger.logCoinList(newCoins, 'Current Trending Coins');
        }
        catch (error) {
            logger_1.Logger.logError(`Error fetching or processing data: ${error}`);
        }
    }
    // Manual trigger for testing
    async triggerUpdate() {
        logger_1.Logger.logInfo('Manual update triggered');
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
    logger_1.Logger.logInfo('Shutting down gracefully...');
    process.exit(0);
});
process.on('SIGTERM', () => {
    logger_1.Logger.logInfo('Shutting down gracefully...');
    process.exit(0);
});
// Start the application
app.initialize().catch((error) => {
    logger_1.Logger.logError(`Application failed to start: ${error}`);
    process.exit(1);
});
exports.default = app;
//# sourceMappingURL=index.js.map