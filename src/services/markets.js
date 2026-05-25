const yahooFinance = require('yahoo-finance2').default;

const TICKERS = {
  'ES=F':  'S&P 500 Futures',
  'NQ=F':  'Nasdaq 100 Futures',
  'YM=F':  'Dow Jones Futures',
  'RTY=F': 'Russell 2000 Futures',
  'CL=F':  'Crude Oil',
  'GC=F':  'Gold',
  'SI=F':  'Silver',
  'NG=F':  'Natural Gas',
  'ZW=F':  'Wheat',
  'ZC=F':  'Corn',
  'ZS=F':  'Soybeans',
};

async function getQuote(ticker) {
  const q = await yahooFinance.quote(ticker, {}, { validateResult: false });
  return {
    ticker,
    name: TICKERS[ticker] || ticker,
    price: q.regularMarketPrice,
    previousClose: q.regularMarketPreviousClose,
    changePercent: q.regularMarketChangePercent,
  };
}

async function getQuotes(tickers) {
  const results = await Promise.allSettled(tickers.map(getQuote));
  const data = {};
  for (const result of results) {
    if (result.status === 'fulfilled') {
      data[result.value.ticker] = result.value;
    } else {
      console.error('Failed to fetch quote:', result.reason?.message);
    }
  }
  return data;
}

module.exports = { getQuote, getQuotes, TICKERS };
