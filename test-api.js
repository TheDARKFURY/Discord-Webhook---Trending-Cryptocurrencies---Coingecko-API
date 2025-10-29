// Simple test script to verify CoinGecko API works
const axios = require('axios');

async function testCoinGeckoAPI() {
  console.log('🧪 Testing CoinGecko API...\n');
  
  try {
    // Test trending endpoint
    console.log('1. Testing trending endpoint...');
    const trendingResponse = await axios.get('https://api.coingecko.com/api/v3/search/trending');
    console.log(`✅ Trending API works! Found ${trendingResponse.data.coins.length} trending coins`);
    
    // Get first few coin IDs
    const coinIds = trendingResponse.data.coins.slice(0, 3).map(coin => coin.item.id);
    console.log(`📊 Sample coin IDs: ${coinIds.join(', ')}`);
    
    // Test detailed data endpoint
    console.log('\n2. Testing detailed data endpoint...');
    const detailedResponse = await axios.get(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coinIds.join(',')}&order=market_cap_desc&per_page=3&page=1&sparkline=false&price_change_percentage=1h%2C24h%2C7d`
    );
    
    console.log(`✅ Detailed API works! Retrieved data for ${detailedResponse.data.length} coins`);
    
    // Show sample data
    console.log('\n📈 Sample coin data:');
    detailedResponse.data.forEach((coin, index) => {
      console.log(`${index + 1}. ${coin.name} (${coin.symbol.toUpperCase()})`);
      console.log(`   Price: $${coin.current_price}`);
      console.log(`   1h: ${coin.price_change_percentage_1h_in_currency || 0}%`);
      console.log(`   24h: ${coin.price_change_percentage_24h || 0}%`);
      console.log(`   7d: ${coin.price_change_percentage_7d_in_currency || 0}%`);
      console.log(`   Volume: $${coin.total_volume}`);
      console.log(`   Market Cap: $${coin.market_cap}\n`);
    });
    
    console.log('🎉 All API tests passed! The application should work correctly.');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testCoinGeckoAPI();
