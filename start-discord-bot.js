// Discord bot version using JavaScript (no TypeScript compilation issues)
const axios = require('axios');
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const chalk = require('chalk');
const moment = require('moment');
const path = require('path');
const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, REST, Routes } = require('discord.js');
require('dotenv').config();

// Simple logger
class Logger {
  static logInfo(message) {
    console.log(chalk.blue(`[INFO] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logSuccess(message) {
    console.log(chalk.green(`[SUCCESS] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logError(message) {
    console.log(chalk.red(`[ERROR] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logWarning(message) {
    console.log(chalk.yellow(`[WARNING] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static formatNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
  }

  static formatPrice(price) {
    if (price >= 1) return `$${price.toFixed(2)}`;
    return `$${price.toFixed(6)}`;
  }

  static formatPercentage(percentage) {
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(2)}%`;
  }

  static logCoinList(coins, title = 'Current Trending Coins') {
    console.log(chalk.cyan(`\n=== ${title} ===`));
    console.log(chalk.cyan('Score | Name (Symbol) | Price | 24h Change | Volume | Market Cap | Rank'));
    console.log(chalk.cyan('─'.repeat(100)));
    
    coins.forEach((coin, index) => {
      const score = coin.score.toString().padStart(5);
      const name = `${coin.name} (${coin.symbol})`.padEnd(25);
      const price = this.formatPrice(coin.price).padStart(10);
      const change24h = this.formatPercentage(coin.priceChange24h).padStart(10);
      const volume = this.formatNumber(coin.volume24h).padStart(10);
      const marketCap = this.formatNumber(coin.marketCap).padStart(12);
      const rank = coin.rank.toString().padStart(4);
      
      console.log(`${score} | ${name} | ${price} | ${change24h} | ${volume} | ${marketCap} | ${rank}`);
    });
    console.log(chalk.cyan('─'.repeat(100)) + '\n');
  }

  static logChanges(changes) {
    if (changes.added.length > 0) {
      console.log(chalk.green.bold('\n🟢 ADDED COINS:'));
      changes.added.forEach(coin => {
        console.log(chalk.green(`  + ${coin.name} (${coin.symbol}) - ${this.formatPrice(coin.price)}`));
      });
    }

    if (changes.removed.length > 0) {
      console.log(chalk.red.bold('\n🔴 REMOVED COINS:'));
      changes.removed.forEach(coin => {
        console.log(chalk.red(`  - ${coin.name} (${coin.symbol}) - ${this.formatPrice(coin.price)}`));
      });
    }

    if (changes.replaced.length > 0) {
      console.log(chalk.yellow.bold('\n🔄 REPLACED COINS:'));
      changes.replaced.forEach(({ old, new: newCoin }) => {
        console.log(chalk.yellow(`  ${old.name} (${old.symbol}) → ${newCoin.name} (${newCoin.symbol})`));
      });
    }

    if (changes.updated.length > 0) {
      console.log(chalk.blue.bold('\n📊 UPDATED COINS:'));
      changes.updated.forEach(({ coin, changes: coinChanges }) => {
        console.log(chalk.blue(`  ${coin.name} (${coin.symbol}):`));
        coinChanges.forEach(change => {
          console.log(chalk.blue(`    ${change}`));
        });
      });
    }
  }

  static logAlert(alertData) {
    console.log(chalk.magenta.bold('\n🚨 ALERT: Changes detected in trending crypto!'));
    console.log(chalk.magenta(`Timestamp: ${moment(alertData.timestamp).format('YYYY-MM-DD HH:mm:ss')}`));
    this.logChanges(alertData.changes);
  }
}

// CoinGecko API service
class CoinGeckoService {
  constructor() {
    this.baseUrl = 'https://api.coingecko.com/api/v3';
    this.trendingUrl = 'https://api.coingecko.com/api/v3/search/trending';
  }

  async getTrendingCoins() {
    try {
      // Get trending coins list - this already contains all the data we need
      const trendingResponse = await axios.get(this.trendingUrl);
      const trendingCoins = trendingResponse.data.coins;
      
      // The API already returns coins in the correct order with score field
      return trendingCoins.map((coinData, index) => {
        const coin = coinData.item;
        const data = coinData.item.data;
        
        // Parse the price change percentages from the nested structure
        const priceChange24h = data.price_change_percentage_24h?.usd || 0;
        
        // Parse volume and market cap, removing currency symbols and commas
        const volume24h = parseFloat(data.total_volume?.replace(/[$,]/g, '') || '0');
        const marketCap = parseFloat(data.market_cap?.replace(/[$,]/g, '') || '0');
        
        return {
          id: coin.id,
          name: coin.name,
          symbol: coin.symbol.toUpperCase(),
          price: data.price,
          priceChange1h: priceChange24h,
          priceChange24h: priceChange24h,
          priceChange7d: priceChange24h,
          volume24h: volume24h,
          marketCap: marketCap,
          image: coin.thumb,
          rank: coin.market_cap_rank || index + 1,
          score: coinData.score || index + 1
        };
      });
    } catch (error) {
      console.error('Error fetching trending coins:', error);
      throw new Error('Failed to fetch trending coins from CoinGecko');
    }
  }
}

// Change detector
class ChangeDetector {
  detectChanges(oldList, newList) {
    const changes = {
      added: [],
      removed: [],
      replaced: [],
      updated: []
    };

    // Create maps for easier comparison
    const oldMap = new Map(oldList.map(coin => [coin.id, coin]));
    const newMap = new Map(newList.map(coin => [coin.id, coin]));

    // Find added coins (in new but not in old)
    for (const newCoin of newList) {
      if (!oldMap.has(newCoin.id)) {
        changes.added.push(newCoin);
      }
    }

    // Find removed coins (in old but not in new)
    for (const oldCoin of oldList) {
      if (!newMap.has(oldCoin.id)) {
        changes.removed.push(oldCoin);
      }
    }

    // Find updated coins (same ID but different data)
    for (const newCoin of newList) {
      const oldCoin = oldMap.get(newCoin.id);
      if (oldCoin) {
        const coinChanges = [];
        
        if (Math.abs(newCoin.price - oldCoin.price) > 0.01) {
          coinChanges.push(`Price: $${oldCoin.price.toFixed(2)} → $${newCoin.price.toFixed(2)}`);
        }
        
        if (Math.abs(newCoin.priceChange24h - oldCoin.priceChange24h) > 0.01) {
          coinChanges.push(`24h: ${oldCoin.priceChange24h.toFixed(2)}% → ${newCoin.priceChange24h.toFixed(2)}%`);
        }
        
        if (Math.abs(newCoin.volume24h - oldCoin.volume24h) > 1000) {
          coinChanges.push(`Volume: $${Logger.formatNumber(oldCoin.volume24h)} → $${Logger.formatNumber(newCoin.volume24h)}`);
        }
        
        if (Math.abs(newCoin.marketCap - oldCoin.marketCap) > 1000000) {
          coinChanges.push(`Market Cap: $${Logger.formatNumber(oldCoin.marketCap)} → $${Logger.formatNumber(newCoin.marketCap)}`);
        }

        if (coinChanges.length > 0) {
          changes.updated.push({
            coin: newCoin,
            changes: coinChanges
          });
        }
      }
    }

    // Detect replacements
    if (changes.added.length > 0 && changes.removed.length > 0) {
      for (const addedCoin of changes.added) {
        for (const removedCoin of changes.removed) {
          if (Math.abs(addedCoin.rank - removedCoin.rank) <= 2) {
            changes.replaced.push({
              old: removedCoin,
              new: addedCoin
            });
            const addedIndex = changes.added.findIndex(coin => coin.id === addedCoin.id);
            const removedIndex = changes.removed.findIndex(coin => coin.id === removedCoin.id);
            if (addedIndex !== -1) changes.added.splice(addedIndex, 1);
            if (removedIndex !== -1) changes.removed.splice(removedIndex, 1);
          }
        }
      }
    }

    return changes;
  }

  hasChanges(changes) {
    return changes.added.length > 0 || 
           changes.removed.length > 0 || 
           changes.replaced.length > 0 || 
           changes.updated.length > 0;
  }
}

// Discord Bot
class DiscordBot {
  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds
      ]
    });

    this.isReady = false;
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.client.once('ready', () => {
      this.isReady = true;
      Logger.logSuccess(`Discord bot logged in as ${this.client.user?.tag}!`);
    });

    this.client.on('error', (error) => {
      Logger.logError(`Discord bot error: ${error.message}`);
    });
  }

  async login(token) {
    try {
      await this.client.login(token);
    } catch (error) {
      Logger.logError(`Failed to login to Discord: ${error}`);
      throw error;
    }
  }

  async registerCommands(clientId, guildId) {
    const commands = [
      new SlashCommandBuilder()
        .setName('trending')
        .setDescription('Get current trending crypto coins'),
      
      new SlashCommandBuilder()
        .setName('showlist')
        .setDescription('Show current trending crypto list'),
      
      new SlashCommandBuilder()
        .setName('updatelist')
        .setDescription('Manually trigger an update and show changes'),
      
      new SlashCommandBuilder()
        .setName('updatenow')
        .setDescription('Show current changes: Added, Removed, Updated coins'),
      
      new SlashCommandBuilder()
        .setName('status')
        .setDescription('Check bot status and last update time'),
      
      new SlashCommandBuilder()
        .setName('help')
        .setDescription('Show available commands')
    ];

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);

    try {
      Logger.logInfo('Started refreshing application (/) commands.');
      
      await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: commands }
      );
      
      Logger.logSuccess('Successfully reloaded application (/) commands.');
    } catch (error) {
      Logger.logError(`Error registering commands: ${error}`);
    }
  }

  async handleCommand(interaction, currentCoins, lastUpdate, triggerUpdate) {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    try {
      switch (commandName) {
        case 'trending':
          await this.handleTrendingCommand(interaction, currentCoins);
          break;
        case 'showlist':
          await this.handleShowListCommand(interaction, currentCoins);
          break;
        case 'updatelist':
          await this.handleUpdateListCommand(interaction, triggerUpdate);
          break;
        case 'updatenow':
          await this.handleUpdateNowCommand(interaction, currentCoins);
          break;
        case 'status':
          await this.handleStatusCommand(interaction, lastUpdate);
          break;
        case 'help':
          await this.handleHelpCommand(interaction);
          break;
        default:
          await interaction.reply({ content: 'Unknown command!', ephemeral: true });
      }
    } catch (error) {
      Logger.logError(`Error handling command ${commandName}: ${error}`);
      await interaction.reply({ content: 'An error occurred while processing the command.', ephemeral: true });
    }
  }

  async handleTrendingCommand(interaction, coins) {
    const embed = new EmbedBuilder()
      .setTitle('🔥 Current Trending Crypto')
      .setColor(0x00ff00)
      .setTimestamp()
      .setFooter({ text: 'Data from CoinGecko' });

    if (coins.length === 0) {
      embed.setDescription('No trending data available at the moment.');
    } else {
      const description = coins.slice(0, 10).map((coin, index) => {
        const change24h = coin.priceChange24h >= 0 ? `+${coin.priceChange24h.toFixed(2)}%` : `${coin.priceChange24h.toFixed(2)}%`;
        
        return `**${index + 1}.** ${coin.name} (${coin.symbol})\n` +
               `💰 Price: $${coin.price.toFixed(2)} | 📊 24h: ${change24h}\n` +
               `📈 Volume: $${this.formatNumber(coin.volume24h)} | Market Cap: $${this.formatNumber(coin.marketCap)}\n`;
      }).join('\n');

      embed.setDescription(description);
    }

    await interaction.reply({ embeds: [embed] });
  }

  async handleShowListCommand(interaction, coins) {
    const embed = new EmbedBuilder()
      .setTitle('📈 Current Trending Crypto List')
      .setColor(0x0099ff)
      .setTimestamp()
      .setFooter({ text: 'Data from CoinGecko' });

    if (coins.length === 0) {
      embed.setDescription('No trending data available at the moment.');
    } else {
      const description = coins.slice(0, 15).map((coin, index) => {
        const change24h = coin.priceChange24h >= 0 ? `+${coin.priceChange24h.toFixed(2)}%` : `${coin.priceChange24h.toFixed(2)}%`;
        
        return `**${index + 1}.** ${coin.name} (${coin.symbol})\n` +
               `💰 Price: $${coin.price.toFixed(2)} | 📊 24h: ${change24h}\n` +
               `📈 Volume: $${this.formatNumber(coin.volume24h)} | Market Cap: $${this.formatNumber(coin.marketCap)}\n`;
      }).join('\n');

      embed.setDescription(description);
    }

    await interaction.reply({ embeds: [embed] });
  }

  async handleUpdateListCommand(interaction, triggerUpdate) {
    await interaction.deferReply();
    
    try {
      if (triggerUpdate) {
        await triggerUpdate();
        await interaction.editReply({ content: '✅ Update triggered! Check for new messages for any changes detected.' });
      } else {
        await interaction.editReply({ content: '❌ Update function not available.' });
      }
    } catch (error) {
      await interaction.editReply({ content: '❌ Error triggering update. Please try again.' });
    }
  }

  async handleUpdateNowCommand(interaction, currentCoins) {
    const embed = new EmbedBuilder()
      .setTitle('📊 Current Trending Crypto Status')
      .setColor(0x0099ff)
      .setTimestamp()
      .setDescription('Here are the current trending cryptocurrencies:');

    if (currentCoins.length === 0) {
      embed.setDescription('No trending data available at the moment.');
    } else {
      const description = currentCoins.slice(0, 10).map((coin, index) => {
        const change24h = coin.priceChange24h >= 0 ? `+${coin.priceChange24h.toFixed(2)}%` : `${coin.priceChange24h.toFixed(2)}%`;
        
        return `**${index + 1}.** ${coin.name} (${coin.symbol})\n` +
               `💰 Price: $${coin.price.toFixed(2)} | 📊 24h: ${change24h}\n` +
               `📈 Volume: $${this.formatNumber(coin.volume24h)} | Market Cap: $${this.formatNumber(coin.marketCap)}\n`;
      }).join('\n');

      embed.setDescription(description);
    }

    await interaction.reply({ embeds: [embed] });
  }

  async handleStatusCommand(interaction, lastUpdate) {
    const embed = new EmbedBuilder()
      .setTitle('🤖 Bot Status')
      .setColor(0x0099ff)
      .setTimestamp()
      .addFields(
        { name: 'Status', value: '🟢 Online', inline: true },
        { name: 'Last Update', value: `<t:${Math.floor(lastUpdate.getTime() / 1000)}:R>`, inline: true },
        { name: 'Uptime', value: this.getUptime(), inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  }

  async handleHelpCommand(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('📚 Available Commands')
      .setColor(0xff9900)
      .setDescription('Here are all the available commands:')
      .addFields(
        { name: '/trending', value: 'Get current trending crypto coins (compact view)', inline: false },
        { name: '/showlist', value: 'Show detailed current trending crypto list', inline: false },
        { name: '/updatelist', value: 'Manually trigger an update and show changes', inline: false },
        { name: '/updatenow', value: 'Show current trending crypto status', inline: false },
        { name: '/status', value: 'Check bot status and last update time', inline: false },
        { name: '/help', value: 'Show this help message', inline: false }
      )
      .setFooter({ text: 'Bot monitors trending crypto every 15 minutes and posts updates automatically' });

    await interaction.reply({ embeds: [embed] });
  }

  async sendAlert(channelId, alertData) {
    try {
      const channel = await this.client.channels.fetch(channelId);
      if (!channel) {
        Logger.logError(`Channel with ID ${channelId} not found`);
        return;
      }

      if (!channel.isTextBased()) {
        Logger.logError(`Channel ${channelId} is not a text channel`);
        return;
      }

      const embed = new EmbedBuilder()
        .setTitle('🚨 Trending Crypto Alert!')
        .setColor(0xff0000)
        .setTimestamp(alertData.timestamp)
        .setDescription('Changes detected in the trending crypto list!');

      const changes = alertData.changes;
      let changeText = '';

      if (changes.added.length > 0) {
        changeText += '**🟢 Added:**\n';
        changes.added.forEach(coin => {
          changeText += `• ${coin.name} (${coin.symbol}) - $${coin.price.toFixed(2)}\n`;
        });
        changeText += '\n';
      }

      if (changes.removed.length > 0) {
        changeText += '**🔴 Removed:**\n';
        changes.removed.forEach(coin => {
          changeText += `• ${coin.name} (${coin.symbol}) - $${coin.price.toFixed(2)}\n`;
        });
        changeText += '\n';
      }

      if (changes.replaced.length > 0) {
        changeText += '**🔄 Replaced:**\n';
        changes.replaced.forEach(({ old, new: newCoin }) => {
          changeText += `• ${old.name} → ${newCoin.name} (${newCoin.symbol})\n`;
        });
        changeText += '\n';
      }

      if (changes.updated.length > 0) {
        changeText += '**📊 Updated:**\n';
        changes.updated.forEach(({ coin, changes: coinChanges }) => {
          changeText += `• ${coin.name} (${coin.symbol}): ${coinChanges.join(', ')}\n`;
        });
      }

      if (changeText) {
        // Split long messages if needed
        if (changeText.length > 2000) {
          const chunks = this.splitMessage(changeText, 2000);
          embed.addFields({ name: 'Changes', value: chunks[0] });
          
          await channel.send({ embeds: [embed] });
          
          // Send additional chunks if needed
          for (let i = 1; i < chunks.length; i++) {
            const followUpEmbed = new EmbedBuilder()
              .setColor(0xff0000)
              .setDescription(chunks[i]);
            await channel.send({ embeds: [followUpEmbed] });
          }
        } else {
          embed.addFields({ name: 'Changes', value: changeText });
          await channel.send({ embeds: [embed] });
        }
      } else {
        embed.setDescription('No specific changes detected, but the list has been updated.');
        await channel.send({ embeds: [embed] });
      }

      Logger.logSuccess('Alert sent to Discord channel');
    } catch (error) {
      Logger.logError(`Failed to send Discord alert: ${error.message}`);
      Logger.logError(`Channel ID: ${channelId}`);
    }
  }

  splitMessage(text, maxLength) {
    const chunks = [];
    let currentChunk = '';
    
    const lines = text.split('\n');
    for (const line of lines) {
      if (currentChunk.length + line.length + 1 > maxLength) {
        if (currentChunk.length > 0) {
          chunks.push(currentChunk.trim());
          currentChunk = line;
        } else {
          chunks.push(line);
        }
      } else {
        currentChunk += (currentChunk ? '\n' : '') + line;
      }
    }
    
    if (currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }

  formatNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
  }

  getUptime() {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }

  getClient() {
    return this.client;
  }

  isBotReady() {
    return this.isReady;
  }
}

// Web Server
class WebServer {
  constructor() {
    this.app = express();
    this.currentCoins = [];
    this.lastUpdate = new Date();
    this.changes = { added: [], removed: [], replaced: [], updated: [] };
    this.alerts = [];
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../public')));
  }

  setupRoutes() {
    this.app.get('/api/current', (req, res) => {
      res.json({
        coins: this.currentCoins,
        lastUpdate: this.lastUpdate,
        count: this.currentCoins.length
      });
    });

    this.app.get('/api/changes', (req, res) => {
      res.json({
        changes: this.changes,
        hasChanges: this.hasChanges()
      });
    });

    this.app.get('/api/alerts', (req, res) => {
      res.json({
        alerts: this.alerts,
        count: this.alerts.length
      });
    });

    this.app.get('/api/status', (req, res) => {
      res.json({
        status: 'online',
        lastUpdate: this.lastUpdate,
        uptime: process.uptime(),
        currentCoinsCount: this.currentCoins.length,
        alertsCount: this.alerts.length
      });
    });

    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, '../public/index.html'));
    });
  }

  updateData(coins, changes, alertData) {
    this.currentCoins = coins;
    this.changes = changes;
    this.lastUpdate = new Date();
    
    if (alertData) {
      this.alerts.unshift(alertData);
      if (this.alerts.length > 50) {
        this.alerts = this.alerts.slice(0, 50);
      }
    }
  }

  hasChanges() {
    return this.changes.added.length > 0 || 
           this.changes.removed.length > 0 || 
           this.changes.replaced.length > 0 || 
           this.changes.updated.length > 0;
  }

  start(port) {
    this.app.listen(port, () => {
      console.log(`Web server running on http://localhost:${port}`);
    });
  }
}

// Main application
class CryptoTrendingTracker {
  constructor() {
    this.coingeckoService = new CoinGeckoService();
    this.changeDetector = new ChangeDetector();
    this.discordBot = new DiscordBot();
    this.webServer = new WebServer();
    this.currentCoins = [];
    this.lastUpdate = new Date();
    this.isInitialized = false;
  }

  async initialize() {
    try {
      Logger.logInfo('Initializing Crypto Trending Tracker with Discord Bot...');

      // Validate environment variables
      this.validateEnvironment();

      // Initialize Discord bot
      await this.discordBot.login(process.env.DISCORD_BOT_TOKEN);
      
      // Register Discord commands
      await this.discordBot.registerCommands(
        process.env.DISCORD_CLIENT_ID,
        process.env.DISCORD_GUILD_ID
      );

      // Set up Discord command handler
      this.setupDiscordCommands();

      // Start web server
      const port = parseInt(process.env.PORT || '3001');
      this.webServer.start(port);

      // Initial data fetch
      await this.fetchAndProcessData();

      // Set up cron job for 15-minute intervals
      this.setupCronJob();

      this.isInitialized = true;
      Logger.logSuccess('Crypto Trending Tracker with Discord Bot initialized successfully!');
      Logger.logInfo(`Web UI available at: http://localhost:${port}`);
      Logger.logInfo('Bot is monitoring trending crypto every 15 minutes...');

    } catch (error) {
      Logger.logError(`Failed to initialize: ${error}`);
      process.exit(1);
    }
  }

  validateEnvironment() {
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
        await this.discordBot.handleCommand(
          interaction,
          this.currentCoins,
          this.lastUpdate,
          () => this.fetchAndProcessData()
        );
      }
    });
  }

  setupCronJob() {
    // Run every 15 minutes
    cron.schedule('*/15 * * * *', async () => {
      Logger.logInfo('Running scheduled data fetch...');
      await this.fetchAndProcessData();
    });

    Logger.logInfo('Cron job scheduled for every 15 minutes');
  }

  async fetchAndProcessData() {
    try {
      Logger.logInfo('Fetching trending crypto data...');
      
      const newCoins = await this.coingeckoService.getTrendingCoins();
      
      if (this.currentCoins.length === 0) {
        // First run - just store the data
        this.currentCoins = newCoins;
        this.lastUpdate = new Date();
        this.webServer.updateData(newCoins, { added: [], removed: [], replaced: [], updated: [] });
        
        Logger.logSuccess('Initial data loaded successfully');
        Logger.logCoinList(newCoins, 'Initial Trending Coins');
        return;
      }

      // Compare with previous data
      const changes = this.changeDetector.detectChanges(this.currentCoins, newCoins);
      
      if (this.changeDetector.hasChanges(changes)) {
        const alertData = {
          timestamp: new Date(),
          changes,
          currentList: newCoins
        };

        Logger.logAlert(alertData);

        // Send Discord alert if channel is configured
        const alertChannelId = process.env.DISCORD_ALERT_CHANNEL_ID;
        if (alertChannelId) {
          await this.discordBot.sendAlert(alertChannelId, alertData);
        }

        // Update web server with alert data
        this.webServer.updateData(newCoins, changes, alertData);
      } else {
        Logger.logInfo('No changes detected in trending crypto list');
        this.webServer.updateData(newCoins, changes);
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

module.exports = app;
