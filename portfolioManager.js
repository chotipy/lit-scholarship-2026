class PortfolioManager {
    constructor() {
        this.stocks = [];
        this.initialInvestment = 0;
    }

    addStock(symbol, shares, buyPrice, currentPrice) {
        for (let number of [shares, buyPrice, currentPrice]) {
            if (!Number.isFinite(number) || number <= 0) {
                console.log(`Cannot add ${symbol}: shares and prices must be positive numbers`);
                return false;
            }
        }

        if (this.stocks.some(stock => stock.symbol === symbol)) {
            console.log(`Cannot add ${symbol}: it is already in the portfolio`);
            return false;
        }

        this.stocks.push({ symbol, shares, buyPrice, currentPrice });
        this.initialInvestment += shares * buyPrice;
        console.log(`Added ${shares} shares of ${symbol}`);
        return true;
    }

    removeStock(symbol) {
        let index = this.stocks.findIndex(stock => stock.symbol === symbol);

        if (index === -1) {
            console.log(`Cannot remove ${symbol}: it is not in the portfolio`);
            return false;
        }

        let stock = this.stocks[index];
        this.initialInvestment -= stock.shares * stock.buyPrice;
        this.stocks.splice(index, 1);
        console.log(`Removed ${symbol}`);
        return true;
    }

    calculateTotalValue() {
        let total = 0;
        for (let stock of this.stocks) {
            total += stock.shares * stock.currentPrice;
        }
        return total;
    }

    calculateStockProfit(stock) {
        let profit = (stock.currentPrice - stock.buyPrice) * stock.shares;
        let percent = ((stock.currentPrice - stock.buyPrice) / stock.buyPrice) * 100;
        return { profit, percent };
    }

    calculatePerformance() {
        if (this.stocks.length === 0) {
            return { profit: 0, percent: 0 };
        }
        let profit = this.calculateTotalValue() - this.initialInvestment;
        let percent = (profit / this.initialInvestment) * 100;
        return { profit, percent };
    }

    generateReport() {
        console.log("\n=== PORTFOLIO REPORT ===");

        if (this.stocks.length === 0) {
            console.log("The portfolio is empty");
            return;
        }

        for (let stock of this.stocks) {
            let value = stock.shares * stock.currentPrice;
            let { profit, percent } = this.calculateStockProfit(stock);
            console.log(
                `${stock.symbol}: ${stock.shares} shares, value ${formatMoney(value)}, ` +
                `profit/loss ${formatMoney(profit)} (${percent.toFixed(2)}%)`
            );
        }

        let overall = this.calculatePerformance();
        console.log("------------------------");
        console.log(`Initial investment: ${formatMoney(this.initialInvestment)}`);
        console.log(`Total value: ${formatMoney(this.calculateTotalValue())}`);
        console.log(`Overall profit/loss: ${formatMoney(overall.profit)} (${overall.percent.toFixed(2)}%)\n`);
    }
}

function formatMoney(amount) {
    let sign = amount < 0 ? "-" : "";
    return `${sign}$${Math.abs(amount).toFixed(2)}`;
}

let portfolio = new PortfolioManager();

portfolio.addStock("AAPL", 100, 140.00, 150.25);
portfolio.addStock("GOOGL", 50, 2800.00, 2850.00);
portfolio.addStock("MSFT", 200, 300.00, 310.50);
portfolio.addStock("TSLA", 20, 250.00, 235.00);
portfolio.generateReport();

portfolio.removeStock("GOOGL");
portfolio.generateReport();
