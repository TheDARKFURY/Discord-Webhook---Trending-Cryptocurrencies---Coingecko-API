"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoinGeckoService = void 0;
const axios_1 = __importDefault(require("axios"));
class CoinGeckoService {
    constructor() {
        this.baseUrl = 'https://api.coingecko.com/api/v3';
        this.trendingUrl = 'https://api.coingecko.com/api/v3/search/trending';
    }
    async getTrendingCoins() {
        try {
            // Get trending coins list - this already contains all the data we need
            const trendingResponse = await axios_1.default.get(this.trendingUrl);
            const trendingCoins = trendingResponse.data.coins;
            // The API already returns coins in the correct order with score field
            // We don't need to fetch additional data, just format what we have
            return trendingCoins.map((coinData, index) => {
                const coin = coinData.item;
                const data = coinData.item.data;
                // Handle missing data with defaults
                if (!data) {
                    return {
                        id: coin.id,
                        name: coin.name,
                        symbol: coin.symbol.toUpperCase(),
                        price: 0,
                        priceChange1h: 0,
                        priceChange24h: 0,
                        priceChange7d: 0,
                        volume24h: 0,
                        marketCap: 0,
                        image: coin.thumb,
                        rank: coin.market_cap_rank || index + 1
                    };
                }
                // Parse the price change percentages from the nested structure
                const priceChange24h = data.price_change_percentage_24h?.usd || 0;
                // Parse volume and market cap, removing currency symbols and commas
                const volume24h = parseFloat(data.total_volume?.replace(/[$,]/g, '') || '0');
                const marketCap = parseFloat(data.market_cap?.replace(/[$,]/g, '') || '0');
                return {
                    id: coin.id,
                    name: coin.name,
                    symbol: coin.symbol.toUpperCase(),
                    price: data.price || 0,
                    priceChange1h: priceChange24h, // Using 24h as 1h data might not be available in trending API
                    priceChange24h: priceChange24h,
                    priceChange7d: priceChange24h, // Using 24h as 7d data might not be available in trending API
                    volume24h: volume24h,
                    marketCap: marketCap,
                    image: coin.thumb,
                    rank: coin.market_cap_rank || index + 1
                };
            });
        }
        catch (error) {
            console.error('Error fetching trending coins:', error);
            throw new Error('Failed to fetch trending coins from CoinGecko');
        }
    }
    async getCoinDetails(coinId) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/coins/markets?vs_currency=usd&ids=${coinId}&order=market_cap_desc&per_page=1&page=1&sparkline=false&price_change_percentage=1h%2C24h%2C7d`);
            if (response.data.length === 0)
                return null;
            const coin = response.data[0];
            return {
                id: coin.id,
                name: coin.name,
                symbol: coin.symbol.toUpperCase(),
                price: coin.current_price,
                priceChange1h: coin.price_change_percentage_1h_in_currency || 0,
                priceChange24h: coin.price_change_percentage_24h || 0,
                priceChange7d: coin.price_change_percentage_7d_in_currency || 0,
                volume24h: coin.total_volume,
                marketCap: coin.market_cap,
                image: coin.image,
                rank: coin.market_cap_rank
            };
        }
        catch (error) {
            console.error(`Error fetching coin details for ${coinId}:`, error);
            return null;
        }
    }
}
exports.CoinGeckoService = CoinGeckoService;
//# sourceMappingURL=coingecko.js.map