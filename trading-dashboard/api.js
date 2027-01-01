const API_DELAY = 500;

const PREVIOUS_CLOSE = {
    AAPL: 150.25,
    AMZN: 178.40,
    GOOGL: 2850.00,
    META: 485.60,
    MSFT: 310.50,
    NFLX: 612.30,
    NVDA: 875.20,
    TSLA: 235.00
};

function getAvailableSymbols() {
    return Object.keys(PREVIOUS_CLOSE);
}

async function fetchStockPrice(symbol) {
    await new Promise(resolve => setTimeout(resolve, API_DELAY));

    if (!navigator.onLine) {
        throw new Error("you are offline");
    }

    if (!Object.hasOwn(PREVIOUS_CLOSE, symbol)) {
        throw new Error("symbol not found");
    }

    const previousClose = PREVIOUS_CLOSE[symbol];
    const movePercent = Math.random() * 4 - 2;
    const price = Math.round(previousClose * (1 + movePercent / 100) * 100) / 100;
    const change = Math.round((price - previousClose) * 100) / 100;

    return { symbol, price, change };
}
