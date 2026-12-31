function executeTradingStrategy(portfolio, marketData) {
    let actions = [];

    for (let stock of portfolio) {
        let price = marketData[stock.symbol];

        if (price === undefined) {
            console.log(`${stock.symbol}: no market price, skipped`);
            continue;
        }

        let change = ((price - stock.averagePrice) / stock.averagePrice) * 100;

        if (change > 5 && stock.shares > 0) {
            actions.push({ symbol: stock.symbol, action: "SELL", price: price });
        } else if (change < -3 && stock.shares === 0) {
            actions.push({ symbol: stock.symbol, action: "BUY", price: price });
        } else if (change > 2 && stock.shares > 0) {
            actions.push({ symbol: stock.symbol, action: "PARTIAL_SELL", price: price, percentage: 0.5 });
        }
    }

    return actions;
}

let portfolio = [
    { symbol: "AAPL", shares: 100, averagePrice: 140.00 },
    { symbol: "GOOGL", shares: 50, averagePrice: 2800.00 },
    { symbol: "MSFT", shares: 200, averagePrice: 300.00 },
    { symbol: "TSLA", shares: 0, averagePrice: 250.00 },
    { symbol: "NFLX", shares: 10, averagePrice: 400.00 }
];

let marketData = {
    AAPL: 150.25,
    GOOGL: 2850.00,
    MSFT: 310.50,
    TSLA: 235.00
};

let actions = executeTradingStrategy(portfolio, marketData);

for (let item of actions) {
    let note = item.action === "PARTIAL_SELL" ? ` (${item.percentage * 100}% of shares)` : "";
    console.log(`${item.symbol}: ${item.action} at $${item.price.toFixed(2)}${note}`);
}
