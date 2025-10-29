declare class CryptoTrendingTracker {
    private coingeckoService;
    private changeDetector;
    private discordBot?;
    private webServer?;
    private webhookService?;
    private currentCoins;
    private lastUpdate;
    private isInitialized;
    constructor();
    initialize(): Promise<void>;
    private validateEnvironment;
    private setupDiscordCommands;
    private setupCronJob;
    private fetchAndProcessData;
    triggerUpdate(): Promise<void>;
    getStatus(): {
        isInitialized: boolean;
        currentCoinsCount: number;
        lastUpdate: Date;
        discordBotReady: boolean;
    };
}
declare const app: CryptoTrendingTracker;
export default app;
//# sourceMappingURL=index.d.ts.map