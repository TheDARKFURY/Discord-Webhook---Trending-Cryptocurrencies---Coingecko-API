export interface CoinData {
    id: string;
    name: string;
    symbol: string;
    price: number;
    priceChange1h: number;
    priceChange24h: number;
    priceChange7d: number;
    volume24h: number;
    marketCap: number;
    image: string;
    rank: number;
}
export interface TrendingResponse {
    coins: Array<{
        item: {
            id: string;
            name: string;
            symbol: string;
            thumb: string;
            market_cap_rank: number;
            data?: {
                price: number;
                price_change_percentage_24h?: {
                    usd?: number;
                };
                total_volume?: string;
                market_cap?: string;
            };
        };
    }>;
}
export interface CoinGeckoCoinData {
    id: string;
    name: string;
    symbol: string;
    current_price: number;
    price_change_percentage_1h_in_currency: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d_in_currency: number;
    total_volume: number;
    market_cap: number;
    image: string;
    market_cap_rank: number;
}
export interface ChangeDetection {
    added: CoinData[];
    removed: CoinData[];
    replaced: Array<{
        old: CoinData;
        new: CoinData;
    }>;
    updated: Array<{
        coin: CoinData;
        changes: string[];
    }>;
}
export interface AlertData {
    timestamp: Date;
    changes: ChangeDetection;
    currentList: CoinData[];
}
//# sourceMappingURL=index.d.ts.map