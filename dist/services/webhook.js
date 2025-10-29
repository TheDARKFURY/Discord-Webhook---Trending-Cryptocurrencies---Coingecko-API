"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscordWebhookService = void 0;
const axios_1 = __importDefault(require("axios"));
class DiscordWebhookService {
    constructor(webhookUrl) {
        this.webhookUrl = webhookUrl;
    }
    async sendAlert(alertData) {
        const embed = this.buildEmbed(alertData);
        try {
            // eslint-disable-next-line no-console
            console.log('[WEBHOOK] Sending alert embed...');
            await axios_1.default.post(this.webhookUrl, {
                embeds: [embed]
            });
            // eslint-disable-next-line no-console
            console.log('[WEBHOOK] Alert embed sent successfully.');
        }
        catch (error) {
            // eslint-disable-next-line no-console
            console.error('Failed to send Discord webhook alert:', error);
        }
    }
    async sendSnapshot(coins) {
        if (coins.length === 0) {
            const embed = {
                title: '📈 Current Trending Crypto',
                description: 'No trending data available at the moment.',
                color: 0x0099ff,
                timestamp: new Date().toISOString(),
                footer: { text: 'Data from CoinGecko' }
            };
            try {
                await axios_1.default.post(this.webhookUrl, {
                    embeds: [embed]
                });
            }
            catch (error) {
                // eslint-disable-next-line no-console
                console.error('Failed to send Discord webhook snapshot:', error);
            }
            return;
        }
        // Discord allows max 25 fields per embed, so split into multiple embeds if needed
        const maxFieldsPerEmbed = 25;
        const embeds = [];
        for (let i = 0; i < coins.length; i += maxFieldsPerEmbed) {
            const chunk = coins.slice(i, i + maxFieldsPerEmbed);
            const fields = chunk.map((coin, index) => {
                const change24h = coin.priceChange24h >= 0 ? `+${coin.priceChange24h.toFixed(2)}%` : `${coin.priceChange24h.toFixed(2)}%`;
                const value = `💰 Price: $${coin.price.toFixed(2)}\n📊 24h: ${change24h}\n📈 Volume: $${this.formatNumber(coin.volume24h)}`;
                return {
                    name: `${i + index + 1}. ${coin.name} (${coin.symbol})`,
                    value: value,
                    inline: true
                };
            });
            const embed = {
                title: i === 0 ? `📈 Current Trending Crypto (${coins.length} coins)` : `📈 Trending Crypto (continued)`,
                color: 0x0099ff,
                timestamp: new Date().toISOString(),
                footer: { text: 'Data from CoinGecko' },
                fields: fields
            };
            embeds.push(embed);
        }
        try {
            // eslint-disable-next-line no-console
            console.log(`[WEBHOOK] Sending snapshot: ${coins.length} coins`);
            // Discord allows max 10 embeds per message, so send in batches if needed
            const maxEmbedsPerMessage = 10;
            for (let i = 0; i < embeds.length; i += maxEmbedsPerMessage) {
                const embedChunk = embeds.slice(i, i + maxEmbedsPerMessage);
                await axios_1.default.post(this.webhookUrl, {
                    embeds: embedChunk
                });
                // eslint-disable-next-line no-console
                console.log(`[WEBHOOK] Sent snapshot batch ${Math.floor(i / maxEmbedsPerMessage) + 1}/${Math.ceil(embeds.length / maxEmbedsPerMessage)}`);
            }
            // eslint-disable-next-line no-console
            console.log('[WEBHOOK] Snapshot send complete.');
        }
        catch (error) {
            // eslint-disable-next-line no-console
            console.error('Failed to send Discord webhook snapshot:', error);
        }
    }
    formatNumber(num) {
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
    buildEmbed(alertData) {
        const { changes, timestamp } = alertData;
        const fields = [];
        const MAX_FIELD_VALUE = 1024; // Discord limit
        if (changes.added.length > 0) {
            const value = this.formatCoinList(changes.added);
            fields.push({
                name: '🟢 Added',
                value: this.truncateField(value, MAX_FIELD_VALUE)
            });
        }
        if (changes.removed.length > 0) {
            const value = this.formatCoinList(changes.removed);
            fields.push({
                name: '🔴 Removed',
                value: this.truncateField(value, MAX_FIELD_VALUE)
            });
        }
        if (changes.replaced.length > 0) {
            const text = changes.replaced
                .map(({ old: oldCoin, new: newCoin }) => `• ${oldCoin.name} → ${newCoin.name} (${newCoin.symbol})`)
                .join('\n');
            fields.push({ name: '🔄 Replaced', value: this.truncateField(text, MAX_FIELD_VALUE) });
        }
        // Note: intentionally omitting detailed "Updated" fields per user request
        return {
            title: '🚨 Trending Crypto Alert!',
            description: 'Changes detected in the trending crypto list!',
            color: 0xff0000,
            timestamp: timestamp.toISOString(),
            footer: { text: 'Data from CoinGecko' },
            fields
        };
    }
    truncateField(value, maxLength) {
        if (value.length <= maxLength)
            return value;
        return value.substring(0, maxLength - 3) + '...';
    }
    formatCoinList(list) {
        if (list.length === 0)
            return 'None';
        return list
            .map((coin) => `• ${coin.name} (${coin.symbol}) - $${coin.price.toFixed(2)}`)
            .join('\n');
    }
}
exports.DiscordWebhookService = DiscordWebhookService;
//# sourceMappingURL=webhook.js.map