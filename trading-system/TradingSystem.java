import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.logging.Level;
import java.util.logging.Logger;

public class TradingSystem {
    static {
        System.setProperty("java.util.logging.SimpleFormatter.format", "%1$tT %4$s %5$s%6$s%n");
    }

    private static final Logger LOGGER = Logger.getLogger(TradingSystem.class.getName());
    private static final int TRADE_THREADS = 5;
    private static final int TRADE_DELAY = 5;
    private static final int PRICE_INTERVAL = 200;

    private final Portfolio portfolio = new Portfolio();
    private final ExecutorService tradeExecutor = Executors.newFixedThreadPool(TRADE_THREADS);
    private final ScheduledExecutorService priceExecutor = Executors.newSingleThreadScheduledExecutor();
    private final AtomicInteger completedTrades = new AtomicInteger();
    private final AtomicInteger rejectedTrades = new AtomicInteger();

    public void submitTrade(String symbol, int quantity, double price) {
        tradeExecutor.execute(() -> executeTrade(symbol, quantity, price));
    }

    private void executeTrade(String symbol, int quantity, double price) {
        try {
            Thread.sleep(TRADE_DELAY);
            portfolio.updatePosition(symbol, quantity, price);
            completedTrades.incrementAndGet();
        } catch (IllegalArgumentException error) {
            rejectedTrades.incrementAndGet();
            LOGGER.warning("Trade rejected on " + Thread.currentThread().getName() + ": " + error.getMessage());
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            rejectedTrades.incrementAndGet();
            LOGGER.warning("Trade for " + symbol + " was interrupted");
        } catch (RuntimeException error) {
            rejectedTrades.incrementAndGet();
            LOGGER.log(Level.SEVERE, "Unexpected error in trade for " + symbol, error);
        }
    }

    public void startPriceUpdates() {
        priceExecutor.scheduleAtFixedRate(
            this::updateAllPrices, PRICE_INTERVAL, PRICE_INTERVAL, TimeUnit.MILLISECONDS);
    }

    private void updateAllPrices() {
        try {
            portfolio.getPositions().forEach((symbol, position) -> {
                double changePercent = ThreadLocalRandom.current().nextDouble(-1, 1);
                portfolio.updatePrice(symbol, position.getCurrentPrice() * (1 + changePercent / 100));
            });
            LOGGER.info("Prices updated, latest total value " + formatMoney(portfolio.getTotalValue()));
        } catch (RuntimeException error) {
            LOGGER.log(Level.SEVERE, "Price update failed", error);
        }
    }

    public void shutdown() throws InterruptedException {
        tradeExecutor.shutdown();
        boolean tradesFinished = tradeExecutor.awaitTermination(30, TimeUnit.SECONDS);
        priceExecutor.shutdown();
        boolean pricesFinished = priceExecutor.awaitTermination(10, TimeUnit.SECONDS);
        boolean valuesFinished = portfolio.shutdown();

        if (!tradesFinished || !pricesFinished || !valuesFinished) {
            LOGGER.severe("Some jobs did not finish in time");
        }
    }

    public void printReport() {
        System.out.println("\n=== TRADING SYSTEM REPORT ===");
        portfolio.getPositions().forEach((symbol, position) -> System.out.printf(
            "%-6s %d shares, average %s, value %s, profit/loss %s%n",
            symbol, position.getShares(), formatMoney(position.getAveragePrice()),
            formatMoney(position.getCurrentValue()), formatMoney(position.getProfit())));
        System.out.println("Total value: " + formatMoney(portfolio.getTotalValue()));
        System.out.println("Completed trades: " + completedTrades.get());
        System.out.println("Rejected trades: " + rejectedTrades.get());
    }

    private static String formatMoney(double amount) {
        String sign = amount < 0 ? "-" : "";
        return sign + String.format(Locale.US, "$%,.2f", Math.abs(amount));
    }

    public static void main(String[] args) throws InterruptedException {
        String[] symbols = {"AAPL", "GOOGL", "MSFT", "TSLA"};
        double[] prices = {150.25, 2850.00, 310.50, 235.00};
        int startingShares = 1000;
        int buysPerStock = 150;
        int sellsPerStock = 100;

        TradingSystem system = new TradingSystem();

        for (int i = 0; i < symbols.length; i++) {
            system.portfolio.updatePosition(symbols[i], startingShares, prices[i]);
        }

        system.startPriceUpdates();

        for (int round = 0; round < buysPerStock; round++) {
            for (int i = 0; i < symbols.length; i++) {
                system.submitTrade(symbols[i], 1, prices[i]);
                if (round < sellsPerStock) {
                    system.submitTrade(symbols[i], -1, prices[i]);
                }
            }
        }

        system.submitTrade("AAPL", 10, -5.00);
        system.submitTrade("TSLA", -99999, 235.00);
        system.submitTrade("NFLX", -10, 612.30);

        system.shutdown();
        system.printReport();

        int expectedShares = startingShares + buysPerStock - sellsPerStock;
        boolean correct = system.portfolio.getPositions().values().stream()
            .allMatch(position -> position.getShares() == expectedShares);
        System.out.println("Expected " + expectedShares + " shares of each stock: " + (correct ? "correct" : "WRONG"));
    }
}
