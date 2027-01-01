const API_DELAY = 500;
const STARTING_PRICES = { AAPL: 150.25, GOOGL: 2850.00, MSFT: 310.50 };

function wait(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

class StockPriceFetcher {
    constructor() {
        this.cache = {};
        this.observers = [];
        this.timer = null;
    }

    async fetchPrice(symbol) {
        await wait(API_DELAY);

        if (!Object.hasOwn(STARTING_PRICES, symbol)) {
            throw new Error(`No price found for ${symbol}`);
        }

        let lastPrice = this.cache[symbol] ? this.cache[symbol].price : STARTING_PRICES[symbol];
        let changePercent = Math.random() * 2 - 1;
        let price = Math.round(lastPrice * (1 + changePercent / 100) * 100) / 100;

        let data = { symbol: symbol, price: price, time: new Date().toLocaleTimeString() };
        this.cache[symbol] = data;
        return data;
    }

    async fetchMultiplePrices(symbols) {
        return Promise.all(symbols.map(symbol => this.fetchPrice(symbol)));
    }

    subscribe(observer) {
        this.observers.push(observer);
    }

    startUpdates(symbols, interval) {
        this.stopUpdates();

        let timer = setInterval(async () => {
            try {
                let prices = await this.fetchMultiplePrices(symbols);
                if (this.timer === timer) {
                    this.observers.forEach(observer => observer(prices));
                }
            } catch (error) {
                console.log(`Update failed: ${error.message}`);
            }
        }, interval);

        this.timer = timer;
    }

    stopUpdates() {
        clearInterval(this.timer);
        this.timer = null;
    }
}

function formatPrices(prices) {
    return prices.map(item => `${item.symbol} $${item.price.toFixed(2)}`).join(", ");
}

async function main() {
    let fetcher = new StockPriceFetcher();

    let apple = await fetcher.fetchPrice("AAPL");
    console.log(`One price: ${formatPrices([apple])}`);

    let prices = await fetcher.fetchMultiplePrices(["AAPL", "GOOGL", "MSFT"]);
    console.log(`Many prices: ${formatPrices(prices)}`);

    try {
        await fetcher.fetchPrice("XYZ");
    } catch (error) {
        console.log(`Error: ${error.message}`);
    }

    let updateCount = 0;
    fetcher.subscribe(prices => {
        updateCount++;
        console.log(`Update ${updateCount} at ${prices[0].time}: ${formatPrices(prices)}`);

        if (updateCount === 3) {
            fetcher.stopUpdates();
            console.log("Updates stopped");
        }
    });

    fetcher.startUpdates(["AAPL", "GOOGL", "MSFT"], 2000);
}

main();
