const YahooFinance = require('yahoo-finance2').default;

async function test() {
  try {
    const yahooFinance = new YahooFinance();
    const result = await yahooFinance.search('AAPL', { quotesCount: 0, newsCount: 5 });
    console.log("Yahoo Search for AAPL:");
    result.news.forEach(n => {
      console.log(`- ${n.title}`);
      console.log(`  Tickers: ${n.relatedTickers?.join(', ')}`);
    });

    const result2 = await yahooFinance.search('RELIANCE.NS', { quotesCount: 0, newsCount: 5 });
    console.log("\nYahoo Search for RELIANCE.NS:");
    result2.news.forEach(n => {
      console.log(`- ${n.title}`);
      console.log(`  Tickers: ${n.relatedTickers?.join(', ')}`);
    });
  } catch(e) {
    console.error(e);
  }
}
test();
