// Session 7 hands-on: trading portfolio calculator
// Run with: node tradingCalculator.js

// 1. Store: multiple stocks with their data
let portfolio = [
    { symbol: "AAPL", shares: 100, buyPrice: 140.00, currentPrice: 150.25 },
    { symbol: "GOOGL", shares: 50, buyPrice: 2800.00, currentPrice: 2850.00 },
    { symbol: "MSFT", shares: 200, buyPrice: 300.00, currentPrice: 310.50 }
];

// Stop bad data before it reaches the calculations
function validateStock(stock) {
    if (typeof stock.shares !== "number" ||
        typeof stock.buyPrice !== "number" ||
        typeof stock.currentPrice !== "number") {
        throw new Error(`${stock.symbol}: shares and prices must be numbers`);
    }
    if (stock.shares <= 0 || stock.buyPrice <= 0 || stock.currentPrice <= 0) {
        throw new Error(`${stock.symbol}: shares and prices must be positive`);
    }
}

// Same rules as the strategy slide, but only for stocks we already hold
function getAction(changePercent) {
    if (changePercent > 5) {
        return "SELL";
    } else if (changePercent > 2) {
        return "PARTIAL_SELL";
    } else {
        return "HOLD";
    }
}

// 1025 -> "$1,025.00", -1025 -> "-$1,025.00"
function formatMoney(amount) {
    let sign = amount < 0 ? "-" : "";
    let digits = Math.abs(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    return `${sign}$${digits}`;
}

function printReport(portfolio) {
    // Check every stock first, so we never print half a report
    for (let stock of portfolio) {
        validateStock(stock);
    }

    let totalCost = 0;
    let totalValue = 0;
    const line = "-".repeat(70);

    console.log("TRADING PORTFOLIO REPORT");
    console.log(line);
    // padEnd and padStart add spaces so the columns line up
    console.log(
        "Symbol".padEnd(8) + "Shares".padStart(8) + "Value".padStart(15) +
        "Profit/Loss".padStart(15) + "Change".padStart(9) + "  Action"
    );
    console.log(line);

    for (let stock of portfolio) {
        // 3. Per stock: profit or loss
        let cost = stock.shares * stock.buyPrice;
        let value = stock.shares * stock.currentPrice;
        let profit = value - cost;
        let changePercent = (profit / cost) * 100;

        // 2. Total: add this stock to the running totals
        totalCost += cost;
        totalValue += value;

        console.log(
            stock.symbol.padEnd(8) +
            String(stock.shares).padStart(8) +
            formatMoney(value).padStart(15) +
            formatMoney(profit).padStart(15) +
            `${changePercent.toFixed(2)}%`.padStart(9) +
            `  ${getAction(changePercent)}`
        );
    }

    // 4. Overall: performance of the whole portfolio
    let totalProfit = totalValue - totalCost;
    let totalPercent = (totalProfit / totalCost) * 100;

    // 5. Report: summary
    console.log(line);
    console.log(`Total invested:      ${formatMoney(totalCost)}`);
    console.log(`Total value:         ${formatMoney(totalValue)}`);
    console.log(`Overall profit/loss: ${formatMoney(totalProfit)} (${totalPercent.toFixed(2)}%)`);
}

try {
    printReport(portfolio);
} catch (error) {
    console.log(`Error: ${error.message}`);
}
