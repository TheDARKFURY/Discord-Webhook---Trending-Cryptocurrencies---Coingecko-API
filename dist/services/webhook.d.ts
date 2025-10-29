import { AlertData, CoinData } from '../types';
export declare class DiscordWebhookService {
    private webhookUrl;
    constructor(webhookUrl: string);
    sendAlert(alertData: AlertData): Promise<void>;
    sendSnapshot(coins: CoinData[]): Promise<void>;
    private formatNumber;
    private buildEmbed;
    private truncateField;
    private formatCoinList;
}
//# sourceMappingURL=webhook.d.ts.map