import { CoinData, ChangeDetection, AlertData } from '../types';
export declare class WebServer {
    private app;
    private currentCoins;
    private lastUpdate;
    private changes;
    private alerts;
    constructor();
    private setupMiddleware;
    private setupRoutes;
    updateData(coins: CoinData[], changes: ChangeDetection, alertData?: AlertData): void;
    private hasChanges;
    start(port: number): void;
}
//# sourceMappingURL=server.d.ts.map