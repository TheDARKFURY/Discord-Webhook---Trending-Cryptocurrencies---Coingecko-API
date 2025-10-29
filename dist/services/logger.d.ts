import { CoinData, ChangeDetection, AlertData } from '../types';
export declare class Logger {
    private static formatNumber;
    private static formatPrice;
    private static formatPercentage;
    static logInfo(message: string): void;
    static logSuccess(message: string): void;
    static logError(message: string): void;
    static logWarning(message: string): void;
    static logCoinList(coins: CoinData[], title?: string): void;
    static logChanges(changes: ChangeDetection): void;
    static logAlert(alertData: AlertData): void;
    static logSeparator(): void;
}
//# sourceMappingURL=logger.d.ts.map