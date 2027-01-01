import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class Portfolio {
    private final ConcurrentHashMap<String, StockPosition> positions = new ConcurrentHashMap<>();
    private final ReadWriteLock portfolioLock = new ReentrantReadWriteLock();
    private final AtomicReference<Double> totalValue = new AtomicReference<>(0.0);
    private final ExecutorService valueExecutor = Executors.newFixedThreadPool(2);

    public void updatePosition(String symbol, int quantity, double price) {
        if (symbol == null || symbol.isBlank()) {
            throw new IllegalArgumentException("symbol is missing");
        }
        if (quantity == 0) {
            throw new IllegalArgumentException("quantity for " + symbol + " cannot be zero");
        }
        validatePrice(symbol, price);

        portfolioLock.writeLock().lock();
        try {
            positions.compute(symbol, (key, position) -> {
                if (position != null) {
                    return position.updatePosition(quantity, price);
                }
                if (quantity < 0) {
                    throw new IllegalArgumentException("cannot sell " + symbol + ", none owned");
                }
                return new StockPosition(symbol, quantity, price);
            });
        } finally {
            portfolioLock.writeLock().unlock();
        }

        valueExecutor.execute(this::recalculateTotalValue);
    }

    public void updatePrice(String symbol, double price) {
        validatePrice(symbol, price);

        portfolioLock.writeLock().lock();
        try {
            positions.computeIfPresent(symbol, (key, position) -> position.withCurrentPrice(price));
        } finally {
            portfolioLock.writeLock().unlock();
        }

        valueExecutor.execute(this::recalculateTotalValue);
    }

    private void recalculateTotalValue() {
        portfolioLock.readLock().lock();
        try {
            double newTotal = positions.values().stream()
                .mapToDouble(StockPosition::getCurrentValue)
                .sum();
            totalValue.set(newTotal);
        } finally {
            portfolioLock.readLock().unlock();
        }
    }

    private void validatePrice(String symbol, double price) {
        if (!Double.isFinite(price) || price <= 0) {
            throw new IllegalArgumentException("price for " + symbol + " must be a positive number");
        }
    }

    public double getTotalValue() {
        return totalValue.get();
    }

    public Map<String, StockPosition> getPositions() {
        portfolioLock.readLock().lock();
        try {
            return new TreeMap<>(positions);
        } finally {
            portfolioLock.readLock().unlock();
        }
    }

    public boolean shutdown() throws InterruptedException {
        valueExecutor.shutdown();
        return valueExecutor.awaitTermination(10, TimeUnit.SECONDS);
    }
}
