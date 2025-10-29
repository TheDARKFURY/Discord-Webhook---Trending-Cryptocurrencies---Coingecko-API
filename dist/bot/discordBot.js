"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscordBot = void 0;
const discord_js_1 = require("discord.js");
const logger_1 = require("../services/logger");
class DiscordBot {
    constructor() {
        this.isReady = false;
        this.client = new discord_js_1.Client({
            intents: [
                discord_js_1.GatewayIntentBits.Guilds,
                discord_js_1.GatewayIntentBits.GuildMessages,
                discord_js_1.GatewayIntentBits.MessageContent
            ]
        });
        this.setupEventHandlers();
    }
    setupEventHandlers() {
        this.client.once('ready', () => {
            this.isReady = true;
            logger_1.Logger.logSuccess(`Discord bot logged in as ${this.client.user?.tag}!`);
        });
        this.client.on('error', (error) => {
            logger_1.Logger.logError(`Discord bot error: ${error.message}`);
        });
    }
    async login(token) {
        try {
            await this.client.login(token);
        }
        catch (error) {
            logger_1.Logger.logError(`Failed to login to Discord: ${error}`);
            throw error;
        }
    }
    async registerCommands(clientId, guildId) {
        const commands = [
            new discord_js_1.SlashCommandBuilder()
                .setName('trending')
                .setDescription('Get current trending crypto coins'),
            new discord_js_1.SlashCommandBuilder()
                .setName('showlist')
                .setDescription('Show current trending crypto list'),
            new discord_js_1.SlashCommandBuilder()
                .setName('updatelist')
                .setDescription('Manually trigger an update and show changes'),
            new discord_js_1.SlashCommandBuilder()
                .setName('status')
                .setDescription('Check bot status and last update time'),
            new discord_js_1.SlashCommandBuilder()
                .setName('help')
                .setDescription('Show available commands')
        ];
        const rest = new discord_js_1.REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);
        try {
            logger_1.Logger.logInfo('Started refreshing application (/) commands.');
            await rest.put(discord_js_1.Routes.applicationGuildCommands(clientId, guildId), { body: commands });
            logger_1.Logger.logSuccess('Successfully reloaded application (/) commands.');
        }
        catch (error) {
            logger_1.Logger.logError(`Error registering commands: ${error}`);
        }
    }
    async handleCommand(interaction, currentCoins, lastUpdate, triggerUpdate) {
        if (!interaction.isChatInputCommand())
            return;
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
                case 'status':
                    await this.handleStatusCommand(interaction, lastUpdate);
                    break;
                case 'help':
                    await this.handleHelpCommand(interaction);
                    break;
                default:
                    await interaction.reply({ content: 'Unknown command!', ephemeral: true });
            }
        }
        catch (error) {
            logger_1.Logger.logError(`Error handling command ${commandName}: ${error}`);
            await interaction.reply({ content: 'An error occurred while processing the command.', ephemeral: true });
        }
    }
    async handleTrendingCommand(interaction, coins) {
        const embed = new discord_js_1.EmbedBuilder()
            .setTitle('🔥 Current Trending Crypto')
            .setColor(0x00ff00)
            .setTimestamp()
            .setFooter({ text: 'Data from CoinGecko' });
        if (coins.length === 0) {
            embed.setDescription('No trending data available at the moment.');
        }
        else {
            const description = coins.slice(0, 10).map((coin, index) => {
                const change1h = coin.priceChange1h >= 0 ? `+${coin.priceChange1h.toFixed(2)}%` : `${coin.priceChange1h.toFixed(2)}%`;
                const change24h = coin.priceChange24h >= 0 ? `+${coin.priceChange24h.toFixed(2)}%` : `${coin.priceChange24h.toFixed(2)}%`;
                const change7d = coin.priceChange7d >= 0 ? `+${coin.priceChange7d.toFixed(2)}%` : `${coin.priceChange7d.toFixed(2)}%`;
                return `**${index + 1}.** ${coin.name} (${coin.symbol})\n` +
                    `💰 Price: $${coin.price.toFixed(2)}\n` +
                    `📊 1h: ${change1h} | 24h: ${change24h} | 7d: ${change7d}\n` +
                    `📈 Volume: $${this.formatNumber(coin.volume24h)} | Market Cap: $${this.formatNumber(coin.marketCap)}\n`;
            }).join('\n');
            embed.setDescription(description);
        }
        await interaction.reply({ embeds: [embed] });
    }
    async handleStatusCommand(interaction, lastUpdate) {
        const embed = new discord_js_1.EmbedBuilder()
            .setTitle('🤖 Bot Status')
            .setColor(0x0099ff)
            .setTimestamp()
            .addFields({ name: 'Status', value: '🟢 Online', inline: true }, { name: 'Last Update', value: `<t:${Math.floor(lastUpdate.getTime() / 1000)}:R>`, inline: true }, { name: 'Uptime', value: this.getUptime(), inline: true });
        await interaction.reply({ embeds: [embed] });
    }
    async handleShowListCommand(interaction, coins) {
        const embed = new discord_js_1.EmbedBuilder()
            .setTitle('📈 Current Trending Crypto List')
            .setColor(0x0099ff)
            .setTimestamp()
            .setFooter({ text: 'Data from CoinGecko' });
        if (coins.length === 0) {
            embed.setDescription('No trending data available at the moment.');
        }
        else {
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
            }
            else {
                await interaction.editReply({ content: '❌ Update function not available.' });
            }
        }
        catch (error) {
            await interaction.editReply({ content: '❌ Error triggering update. Please try again.' });
        }
    }
    async handleHelpCommand(interaction) {
        const embed = new discord_js_1.EmbedBuilder()
            .setTitle('📚 Available Commands')
            .setColor(0xff9900)
            .setDescription('Here are all the available commands:')
            .addFields({ name: '/trending', value: 'Get current trending crypto coins (compact view)', inline: false }, { name: '/showlist', value: 'Show detailed current trending crypto list', inline: false }, { name: '/updatelist', value: 'Manually trigger an update and show changes', inline: false }, { name: '/status', value: 'Check bot status and last update time', inline: false }, { name: '/help', value: 'Show this help message', inline: false })
            .setFooter({ text: 'Bot monitors trending crypto every 15 minutes and posts updates automatically' });
        await interaction.reply({ embeds: [embed] });
    }
    async sendAlert(channelId, alertData) {
        try {
            const channel = await this.client.channels.fetch(channelId);
            if (!channel || !channel.isTextBased()) {
                logger_1.Logger.logError('Invalid channel for alerts');
                return;
            }
            const embed = new discord_js_1.EmbedBuilder()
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
                embed.addFields({ name: 'Changes', value: changeText });
            }
            // channel is text-based here; loosen typing for compatibility across channel kinds
            await channel.send({ embeds: [embed] });
            logger_1.Logger.logSuccess('Alert sent to Discord channel');
        }
        catch (error) {
            logger_1.Logger.logError(`Failed to send Discord alert: ${error}`);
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
exports.DiscordBot = DiscordBot;
//# sourceMappingURL=discordBot.js.map