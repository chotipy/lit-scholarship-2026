public final class StockPosition {
    private final String symbol;
    private final int shares;
    private final double averagePrice;
    private final double currentPrice;

    public StockPosition(String symbol, int shares, double price) {
        this(symbol, shares, price, price);
    }

    private StockPosition(String symbol, int shares, double averagePrice, double currentPrice) {
        this.symbol = symbol;
        this.shares = shares;
        this.averagePrice = averagePrice;
        this.currentPrice = currentPrice;
    }

    public StockPosition updatePosition(int newShares, double newPrice) {
        int totalShares = this.shares + newShares;

        if (totalShares < 0) {
            throw new IllegalArgumentException(
                "cannot sell " + -newShares + " shares of " + symbol + ", only " + shares + " owned");
        }
        if (totalShares == 0) {
            return null;
        }
        if (newShares < 0) {
            return new StockPosition(symbol, totalShares, averagePrice, currentPrice);
        }

        double totalCost = (this.shares * this.averagePrice) + (newShares * newPrice);
        return new StockPosition(symbol, totalShares, totalCost / totalShares, currentPrice);
    }

    public StockPosition withCurrentPrice(double newPrice) {
        return new StockPosition(symbol, shares, averagePrice, newPrice);
    }

    public int getShares() {
        return shares;
    }

    public double getAveragePrice() {
        return averagePrice;
    }

    public double getCurrentPrice() {
        return currentPrice;
    }

    public double getCurrentValue() {
        return shares * currentPrice;
    }

    public double getProfit() {
        return (currentPrice - averagePrice) * shares;
    }
}
