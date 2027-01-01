# Trading Dashboard

A stock watchlist that runs in the browser. Add a stock, see its price and daily change, and the prices refresh every 30 seconds. Final project for the LIT Scholarship 2026 Full Stack track.

**The prices are simulated.** `api.js` imitates a stock API with a short delay and random price moves, so no API key is needed.

## Features

- **Semantic HTML:** `header`, `main`, `section`, `article` and `footer`, with a labelled form.
- **Responsive design:** one column on phones, two on tablets, three on desktops.
- **Live prices:** all prices refresh every 30 seconds with `setInterval`.
- **Saved watchlist:** `localStorage` keeps your stocks after you close the page.
- **Error handling:** unknown symbols, duplicates and being offline show a message, and the last saved prices stay on screen.

## Run it

Open `index.html` in a browser. There is nothing to install.

Available symbols: AAPL, AMZN, GOOGL, META, MSFT, NFLX, NVDA, TSLA.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `dashboard.css` | Styling and responsive layout |
| `app.js` | `TradingDashboard` class: watchlist, rendering and auto-refresh |
| `api.js` | Simulated stock price API |
