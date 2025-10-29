"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = void 0;
const chalk_1 = __importDefault(require("chalk"));
const moment_1 = __importDefault(require("moment"));
class Logger {
    static formatNumber(num) {
        if (num >= 1e12)
            return (num / 1e12).toFixed(2) + 'T';
        if (num >= 1e9)
            return (num / 1e9).toFixed(2) + 'B';
        if (num >= 1e6)
            return (num / 1e6).toFixed(2) + 'M';
        if (num >= 1e3)
            return (num / 1e3).toFixed(2) + 'K';
        return num.toFixed(2);
    }
    static formatPrice(price) {
        if (price >= 1)
            return `$${price.toFixed(2)}`;
        return `$${price.toFixed(6)}`;
    }
    static formatPercentage(percentage) {
        const sign = percentage >= 0 ? '+' : '';
        return `${sign}${percentage.toFixed(2)}%`;
    }
    static logInfo(message) {
        console.log(chalk_1.default.blue(`[INFO] ${(0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
    }
    static logSuccess(message) {
        console.log(chalk_1.default.green(`[SUCCESS] ${(0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
    }
    static logError(message) {
        console.log(chalk_1.default.red(`[ERROR] ${(0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
    }
    static logWarning(message) {
        console.log(chalk_1.default.yellow(`[WARNING] ${(0, moment_1.default)().format('YYYY-MM-DD HH:mm:ss')} - ${message}`));
    }
    static logCoinList(coins, title = 'Current Trending Coins') {
        console.log(chalk_1.default.cyan(`\n=== ${title} ===`));
        console.log(chalk_1.default.cyan('Rank | Name (Symbol) | Price | 1h | 24h | 7d | Volume | Market Cap'));
        console.log(chalk_1.default.cyan('─'.repeat(100)));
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
        console.log(chalk_1.default.cyan('─'.repeat(100)) + '\n');
    }
    static logChanges(changes) {
        if (changes.added.length > 0) {
            console.log(chalk_1.default.green.bold('\n🟢 ADDED COINS:'));
            changes.added.forEach(coin => {
                console.log(chalk_1.default.green(`  + ${coin.name} (${coin.symbol}) - ${this.formatPrice(coin.price)}`));
            });
        }
        if (changes.removed.length > 0) {
            console.log(chalk_1.default.red.bold('\n🔴 REMOVED COINS:'));
            changes.removed.forEach(coin => {
                console.log(chalk_1.default.red(`  - ${coin.name} (${coin.symbol}) - ${this.formatPrice(coin.price)}`));
            });
        }
        if (changes.replaced.length > 0) {
            console.log(chalk_1.default.yellow.bold('\n🔄 REPLACED COINS:'));
            changes.replaced.forEach(({ old, new: newCoin }) => {
                console.log(chalk_1.default.yellow(`  ${old.name} (${old.symbol}) → ${newCoin.name} (${newCoin.symbol})`));
            });
        }
        if (changes.updated.length > 0) {
            console.log(chalk_1.default.blue.bold('\n📊 UPDATED COINS:'));
            changes.updated.forEach(({ coin, changes: coinChanges }) => {
                console.log(chalk_1.default.blue(`  ${coin.name} (${coin.symbol}):`));
                coinChanges.forEach(change => {
                    console.log(chalk_1.default.blue(`    ${change}`));
                });
            });
        }
    }
    static logAlert(alertData) {
        console.log(chalk_1.default.magenta.bold('\n🚨 ALERT: Changes detected in trending crypto!'));
        console.log(chalk_1.default.magenta(`Timestamp: ${(0, moment_1.default)(alertData.timestamp).format('YYYY-MM-DD HH:mm:ss')}`));
        this.logChanges(alertData.changes);
    }
    static logSeparator() {
        console.log(chalk_1.default.gray('═'.repeat(80)));
    }
}
exports.Logger = Logger;
//# sourceMappingURL=logger.js.map