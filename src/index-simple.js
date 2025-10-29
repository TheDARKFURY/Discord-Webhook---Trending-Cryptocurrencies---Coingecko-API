const axios = require('axios');
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const chalk = require('chalk');
const moment = require('moment');
const path = require('path');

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
      // We don't need to fetch additional data, just format what we have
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
          priceChange1h: priceChange24h, // Using 24h as 1h data might not be available in trending API
          priceChange24h: priceChange24h,
          priceChange7d: priceChange24h, // Using 24h as 7d data might not be available in trending API
          volume24h: volume24h,
          marketCap: marketCap,
          image: coin.thumb,
          rank: coin.market_cap_rank || index + 1,
          score: coinData.score || index + 1 // Keep the original score for ordering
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
        
        if (Math.abs(newCoin.priceChange1h - oldCoin.priceChange1h) > 0.01) {
          coinChanges.push(`1h: ${oldCoin.priceChange1h.toFixed(2)}% → ${newCoin.priceChange1h.toFixed(2)}%`);
        }
        
        if (Math.abs(newCoin.priceChange24h - oldCoin.priceChange24h) > 0.01) {
          coinChanges.push(`24h: ${oldCoin.priceChange24h.toFixed(2)}% → ${newCoin.priceChange24h.toFixed(2)}%`);
        }
        
        if (Math.abs(newCoin.priceChange7d - oldCoin.priceChange7d) > 0.01) {
          coinChanges.push(`7d: ${oldCoin.priceChange7d.toFixed(2)}% → ${newCoin.priceChange7d.toFixed(2)}%`);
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

    // Detect replacements (when a coin is removed and a new one is added at similar position)
    if (changes.added.length > 0 && changes.removed.length > 0) {
      for (const addedCoin of changes.added) {
        for (const removedCoin of changes.removed) {
          // Check if they're at similar positions (within 2 ranks)
          if (Math.abs(addedCoin.rank - removedCoin.rank) <= 2) {
            changes.replaced.push({
              old: removedCoin,
              new: addedCoin
            });
            // Remove from added/removed lists since they're replacements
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

// Main application
class CryptoTrendingTracker {
  constructor() {
    this.coingeckoService = new CoinGeckoService();
    this.changeDetector = new ChangeDetector();
    this.currentCoins = [];
    this.lastUpdate = new Date();
    this.changes = { added: [], removed: [], replaced: [], updated: [] };
    this.alerts = [];
    this.app = express();
    this.setupWebServer();
  }

  setupWebServer() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../public')));

    // API Routes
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

    // Serve the main HTML file
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, '../public/index.html'));
    });
  }

  hasChanges() {
    return this.changes.added.length > 0 || 
           this.changes.removed.length > 0 || 
           this.changes.replaced.length > 0 || 
           this.changes.updated.length > 0;
  }

  async fetchAndProcessData() {
    try {
      Logger.logInfo('Fetching trending crypto data...');
      
      const newCoins = await this.coingeckoService.getTrendingCoins();
      
      if (this.currentCoins.length === 0) {
        // First run - just store the data
        this.currentCoins = newCoins;
        this.lastUpdate = new Date();
        this.changes = { added: [], removed: [], replaced: [], updated: [] };
        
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
        this.alerts.unshift(alertData);
        
        // Keep only last 50 alerts
        if (this.alerts.length > 50) {
          this.alerts = this.alerts.slice(0, 50);
        }
      } else {
        Logger.logInfo('No changes detected in trending crypto list');
      }

      // Update current data
      this.currentCoins = newCoins;
      this.changes = changes;
      this.lastUpdate = new Date();

      // Log current list
      Logger.logCoinList(newCoins, 'Current Trending Coins');

    } catch (error) {
      Logger.logError(`Error fetching or processing data: ${error}`);
    }
  }

  async initialize() {
    try {
      Logger.logInfo('Initializing Crypto Trending Tracker...');

      // Start web server
      const port = process.env.PORT || 3000;
      this.app.listen(port, () => {
        Logger.logSuccess(`Web server running on http://localhost:${port}`);
      });

      // Initial data fetch
      await this.fetchAndProcessData();

      // Set up cron job for 15-minute intervals
      cron.schedule('*/15 * * * *', async () => {
        Logger.logInfo('Running scheduled data fetch...');
        await this.fetchAndProcessData();
      });

      Logger.logSuccess('Crypto Trending Tracker initialized successfully!');
      Logger.logInfo('Bot is monitoring trending crypto every 15 minutes...');

    } catch (error) {
      Logger.logError(`Failed to initialize: ${error}`);
      process.exit(1);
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
