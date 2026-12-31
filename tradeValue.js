const TRADING_FEE = 0.001;

function calculateTradeValue(symbol, shares, price, fee = TRADING_FEE) {
    if (typeof shares !== "number" || typeof price !== "number" ||
        Number.isNaN(shares) || Number.isNaN(price)) {
        throw new Error("Shares and price must be numbers");
    }
    if (shares <= 0 || price <= 0) {
        throw new Error("Shares and price must be positive");
    }

    let grossValue = shares * price;
    let feeAmount = Math.round(grossValue * fee * 100) / 100;
    let netValue = grossValue + feeAmount;

    return {
        symbol: symbol,
        shares: shares,
        price: price,
        grossValue: grossValue,
        feeAmount: feeAmount,
        netValue: netValue
    };
}

let trades = [
    { symbol: "AAPL", shares: 100, price: 150.25 },
    { symbol: "GOOGL", shares: "50", price: 2850.00 },
    { symbol: "MSFT", shares: -10, price: 310.50 },
    { symbol: "TSLA", shares: 20, price: NaN }
];

for (let trade of trades) {
    try {
        let result = calculateTradeValue(trade.symbol, trade.shares, trade.price);
        console.log(`${result.symbol}: ${result.shares} shares at $${result.price.toFixed(2)}`);
        console.log(`  Gross value: $${result.grossValue.toFixed(2)}`);
        console.log(`  Fee:         $${result.feeAmount.toFixed(2)}`);
        console.log(`  Net value:   $${result.netValue.toFixed(2)}`);
    } catch (error) {
        console.log(`${trade.symbol}: Error - ${error.message}`);
    }
}
