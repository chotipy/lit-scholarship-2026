const STARTING_CAPITAL = 10000;
const TRADING_DAYS = 30;
const STARTING_PRICE = 100;

function generateDailyPrices(days) {
    let prices = [];
    let price = STARTING_PRICE;

    for (let day = 1; day <= days; day++) {
        let changePercent = Math.random() * 6 - 3;
        price = price * (1 + changePercent / 100);
        price = Math.round(price * 100) / 100;
        prices.push(price);
    }

    return prices;
}

function shouldBuy(price, averagePrice) {
    return price < averagePrice * 0.98;
}

function shouldSell(price, averagePrice) {
    return price > averagePrice * 1.03;
}

function calculatePortfolioValue(capital, shares, price) {
    return capital + shares * price;
}

function simulateTradingAlgorithm() {
    let capital = STARTING_CAPITAL;
    let shares = 0;
    let totalPrices = 0;
    let prices = generateDailyPrices(TRADING_DAYS);

    console.log(`Starting capital: $${capital.toFixed(2)}`);

    for (let i = 0; i < prices.length; i++) {
        let price = prices[i];
        let action = "HOLD";

        totalPrices += price;
        let averagePrice = totalPrices / (i + 1);

        if (shares === 0 && shouldBuy(price, averagePrice)) {
            shares = Math.floor(capital / price);
            capital -= shares * price;
            action = `BUY ${shares} shares`;
        } else if (shares > 0 && shouldSell(price, averagePrice)) {
            capital += shares * price;
            action = `SELL ${shares} shares`;
            shares = 0;
        }

        let value = calculatePortfolioValue(capital, shares, price);
        console.log(
            `Day ${i + 1}: price $${price.toFixed(2)}, average $${averagePrice.toFixed(2)}, ` +
            `${action}, portfolio $${value.toFixed(2)}`
        );
    }

    let lastPrice = prices[prices.length - 1];
    let finalValue = calculatePortfolioValue(capital, shares, lastPrice);
    let profit = finalValue - STARTING_CAPITAL;
    let profitPercent = (profit / STARTING_CAPITAL) * 100;
    let result = profit < 0 ? "Loss" : "Profit";

    console.log(`Shares still held: ${shares}`);
    console.log(`Final portfolio value: $${finalValue.toFixed(2)}`);
    console.log(`${result}: $${Math.abs(profit).toFixed(2)} (${profitPercent.toFixed(2)}%)`);
}

simulateTradingAlgorithm();
