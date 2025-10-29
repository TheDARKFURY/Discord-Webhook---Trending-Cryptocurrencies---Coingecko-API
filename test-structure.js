// Test script to understand the CoinGecko API structure
const axios = require('axios');

async function testStructure() {
  try {
    console.log('🧪 Testing CoinGecko API structure...\n');
    
    const response = await axios.get('https://api.coingecko.com/api/v3/search/trending');
    const data = response.data;
    
    console.log('📊 API Response Structure:');
    console.log('- Total coins:', data.coins.length);
    console.log('- First coin structure:');
    console.log(JSON.stringify(data.coins[0], null, 2));
    
    console.log('\n🔍 Analyzing first coin data:');
    const firstCoin = data.coins[0];
    console.log('- Coin ID:', firstCoin.item.id);
    console.log('- Coin Name:', firstCoin.item.name);
    console.log('- Coin Symbol:', firstCoin.item.symbol);
    console.log('- Score:', firstCoin.score);
    console.log('- Market Cap Rank:', firstCoin.item.market_cap_rank);
    console.log('- Price:', firstCoin.item.data.price);
    console.log('- 24h Change:', firstCoin.item.data.price_change_percentage_24h?.usd);
    console.log('- Volume:', firstCoin.item.data.total_volume);
    console.log('- Market Cap:', firstCoin.item.data.market_cap);
    
    console.log('\n📈 All coins in order:');
    data.coins.forEach((coin, index) => {
      console.log(`${index + 1}. ${coin.item.name} (${coin.item.symbol}) - Score: ${coin.score} - Price: $${coin.item.data.price}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testStructure();
