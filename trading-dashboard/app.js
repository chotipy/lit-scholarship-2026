const STORAGE_KEY = "tradingWatchlist";
const REFRESH_INTERVAL = 30000;

class TradingDashboard {
    constructor() {
        this.watchlist = this.loadWatchlist();
        this.init();
    }

    init() {
        this.showAvailableSymbols();
        this.renderWatchlist();
        this.attachEventListeners();
        this.startAutoRefresh();
    }

    showAvailableSymbols() {
        const symbols = getAvailableSymbols();
        document.getElementById("symbol-list").innerHTML =
            symbols.map(symbol => `<option value="${symbol}"></option>`).join("");
        document.getElementById("symbol-hint").textContent = `Available: ${symbols.join(", ")}`;
    }

    attachEventListeners() {
        document.getElementById("add-stock-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            const form = e.target;
            const button = form.querySelector("button");
            const symbol = form.symbol.value.trim().toUpperCase();

            button.disabled = true;
            const added = await this.addToWatchlist(symbol);
            button.disabled = false;

            if (added) {
                form.reset();
            }
            form.symbol.focus();
        });

        document.getElementById("stock-container").addEventListener("click", (e) => {
            const button = e.target.closest(".remove-button");
            if (button) {
                this.removeFromWatchlist(button.dataset.symbol);
            }
        });
    }

    async addToWatchlist(symbol) {
        if (symbol === "") {
            this.showMessage("Please enter a stock symbol.", true);
            return false;
        }

        if (this.watchlist.some(stock => stock.symbol === symbol)) {
            this.showMessage(`${symbol} is already in your watchlist.`, true);
            return false;
        }

        try {
            this.showMessage(`Adding ${symbol}...`);
            const priceData = await fetchStockPrice(symbol);
            this.watchlist.push(priceData);
            this.saveWatchlist();
            this.renderWatchlist();
            this.showMessage(`${symbol} added.`);
            return true;
        } catch (error) {
            this.showMessage(`Failed to add ${symbol}: ${error.message}.`, true);
            return false;
        }
    }

    removeFromWatchlist(symbol) {
        this.watchlist = this.watchlist.filter(stock => stock.symbol !== symbol);
        this.saveWatchlist();
        this.renderWatchlist();
        this.showMessage(`${symbol} removed.`);
        document.getElementById("symbol").focus();
    }

    loadWatchlist() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (!Array.isArray(saved)) {
                return [];
            }
            return saved.filter(stock =>
                stock &&
                getAvailableSymbols().includes(stock.symbol) &&
                Number.isFinite(stock.price) &&
                Number.isFinite(stock.change)
            );
        } catch (error) {
            return [];
        }
    }

    saveWatchlist() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.watchlist));
        } catch (error) {
            console.error("Could not save the watchlist:", error);
        }
    }

    renderWatchlist() {
        const container = document.getElementById("stock-container");
        const focusedSymbol = document.activeElement.dataset.symbol;

        if (this.watchlist.length === 0) {
            container.innerHTML = `<p class="empty">Your watchlist is empty. Add a stock to start.</p>`;
            return;
        }

        container.innerHTML = this.watchlist.map(stock => `
            <article class="stock-card">
                <h3>${stock.symbol}</h3>
                <p class="price">$${stock.price.toFixed(2)}</p>
                <p class="change ${stock.change >= 0 ? "positive" : "negative"}">
                    ${stock.change >= 0 ? "+" : ""}${stock.change.toFixed(2)} today
                </p>
                <button type="button" class="remove-button" data-symbol="${stock.symbol}" aria-label="Remove ${stock.symbol}">Remove</button>
            </article>
        `).join("");

        if (focusedSymbol) {
            container.querySelector(`[data-symbol="${focusedSymbol}"]`)?.focus();
        }
    }

    async refreshPrices() {
        if (this.watchlist.length === 0) {
            return;
        }

        const symbols = this.watchlist.map(stock => stock.symbol);
        const results = await Promise.allSettled(symbols.map(symbol => fetchStockPrice(symbol)));
        const updated = results
            .filter(result => result.status === "fulfilled")
            .map(result => result.value);

        this.watchlist = this.watchlist.map(stock =>
            updated.find(item => item.symbol === stock.symbol) || stock
        );
        this.saveWatchlist();
        this.renderWatchlist();

        const failed = results.find(result => result.status === "rejected");
        if (failed) {
            this.refreshFailed = true;
            this.showMessage(`Could not refresh prices: ${failed.reason.message}. Showing the last saved prices.`, true);
            return;
        }

        if (this.refreshFailed) {
            this.refreshFailed = false;
            this.showMessage("Prices are updating again.");
        }
        document.getElementById("last-updated").textContent =
            `Last updated ${new Date().toLocaleTimeString()}`;
    }

    startAutoRefresh() {
        this.refreshPrices();
        setInterval(() => this.refreshPrices(), REFRESH_INTERVAL);
    }

    showMessage(text, isError = false) {
        const message = document.getElementById("message");
        message.textContent = text;
        message.classList.toggle("error", isError);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new TradingDashboard();
});
