import chalk from 'chalk';
import moment from 'moment';
import { CoinData, ChangeDetection, AlertData } from '../types';

export class Logger {
  private static formatNumber(num: number): string {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
  }

  private static formatPrice(price: number): string {
    if (price >= 1) return `$${price.toFixed(2)}`;
    return `$${price.toFixed(6)}`;
  }

  private static formatPercentage(percentage: number): string {
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(2)}%`;
  }

  static logInfo(message: string): void {
    console.log(chalk.blue(`[INFO] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logSuccess(message: string): void {
    console.log(chalk.green(`[SUCCESS] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logError(message: string): void {
    console.log(chalk.red(`[ERROR] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logWarning(message: string): void {
    console.log(chalk.yellow(`[WARNING] ${moment().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
  }

  static logCoinList(coins: CoinData[], title: string = 'Current Trending Coins'): void {
    console.log(chalk.cyan(`\n=== ${title} ===`));
    console.log(chalk.cyan('Rank | Name (Symbol) | Price | 1h | 24h | 7d | Volume | Market Cap'));
    console.log(chalk.cyan('─'.repeat(100)));
    
    coins.forEach((coin, index) => {
      const rank = (index + 1).toString().padStart(4);
      const name = `${coin.name} (${coin.symbol})`.padEnd(25);
      const price = this.formatPrice(coin.price).padStart(10);
      const change1h = this.formatPercentage(coin.priceChange1h).padStart(6);
      const change24h = this.formatPercentage(coin.priceChange24h).padStart(6);
      const change7d = this.formatPercentage(coin.priceChange7d).padStart(6);
      const volume = this.formatNumber(coin.volume24h).padStart(10);
      const marketCap = this.formatNumber(coin.marketCap).padStart(12);
      
      console.log(`${rank} | ${name} | ${price} | ${change1h} | ${change24h} | ${change7d} | ${volume} | ${marketCap}`);
    });
    console.log(chalk.cyan('─'.repeat(100)) + '\n');
  }

  static logChanges(changes: ChangeDetection): void {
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

  static logAlert(alertData: AlertData): void {
    console.log(chalk.magenta.bold('\n🚨 ALERT: Changes detected in trending crypto!'));
    console.log(chalk.magenta(`Timestamp: ${moment(alertData.timestamp).format('YYYY-MM-DD HH:mm:ss')}`));
    this.logChanges(alertData.changes);
  }

  static logSeparator(): void {
    console.log(chalk.gray('═'.repeat(80)));
  }
}
