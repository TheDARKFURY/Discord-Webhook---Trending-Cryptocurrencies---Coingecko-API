import { Client, ChatInputCommandInteraction } from 'discord.js';
import { CoinData, AlertData } from '../types';
export declare class DiscordBot {
    private client;
    private isReady;
    constructor();
    private setupEventHandlers;
    login(token: string): Promise<void>;
    registerCommands(clientId: string, guildId: string): Promise<void>;
    handleCommand(interaction: ChatInputCommandInteraction, currentCoins: CoinData[], lastUpdate: Date, triggerUpdate?: () => Promise<void>): Promise<void>;
    private handleTrendingCommand;
    private handleStatusCommand;
    private handleShowListCommand;
    private handleUpdateListCommand;
    private handleHelpCommand;
    sendAlert(channelId: string, alertData: AlertData): Promise<void>;
    private formatNumber;
    private getUptime;
    getClient(): Client;
    isBotReady(): boolean;
}
//# sourceMappingURL=discordBot.d.ts.map