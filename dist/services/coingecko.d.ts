import { CoinData } from '../types';
export declare class CoinGeckoService {
    private readonly baseUrl;
    private readonly trendingUrl;
    getTrendingCoins(): Promise<CoinData[]>;
    getCoinDetails(coinId: string): Promise<CoinData | null>;
}
//# sourceMappingURL=coingecko.d.ts.map