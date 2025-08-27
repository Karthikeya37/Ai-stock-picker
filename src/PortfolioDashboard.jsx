import React, { useState, useEffect } from "react";

// Replace with your Finnhub API key
const API_KEY = "d27pf51r01qr2iasudg0d27pf51r01qr2iasudgg";

export default function PortfolioDashboard() {
  const [portfolio, setPortfolio] = useState([
    { symbol: "AAPL", quantity: 10, buyPrice: 150 },
    { symbol: "TSLA", quantity: 5, buyPrice: 700 },
  ]);

  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch price for one stock
  const fetchStockPrice = async (symbol) => {
    try {
      const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
      );
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      return data.c; // current price
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Fetch all portfolio prices
  const fetchAllPrices = async () => {
    setLoading(true);
    const newPrices = {};
    for (let stock of portfolio) {
      const price = await fetchStockPrice(stock.symbol);
      if (price) newPrices[stock.symbol] = price;
    }
    setPrices(newPrices);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllPrices();
    const interval = setInterval(fetchAllPrices, 5000);
    return () => clearInterval(interval);
  }, [portfolio]);

  // Add new stock
  const addStock = () => {
    setPortfolio([...portfolio, { symbol: "", quantity: 0, buyPrice: 0 }]);
  };

  // Update stock details
  const updateStock = (index, field, value) => {
    const updated = [...portfolio];
    updated[index][field] = field === "symbol" ? value.toUpperCase() : Number(value);
    setPortfolio(updated);
  };

  // Portfolio totals
  const totals = portfolio.reduce(
    (acc, stock) => {
      const currentPrice = prices[stock.symbol] || 0;
      const invested = stock.quantity * stock.buyPrice;
      const currentValue = stock.quantity * currentPrice;
      const profit = currentValue - invested;

      acc.invested += invested;
      acc.currentValue += currentValue;
      acc.profit += profit;
      return acc;
    },
    { invested: 0, currentValue: 0, profit: 0 }
  );

  const profitPercent = ((totals.profit / totals.invested) * 100).toFixed(2);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white p-6">
      <h1 className="text-4xl font-bold text-center mb-8">
        📊 Multi-Stock Portfolio Dashboard
      </h1>

      {loading && <p className="text-center text-gray-400">Updating prices...</p>}

      {/* Portfolio Grid */}
      <div className="grid gap-6 max-w-6xl mx-auto">
        {portfolio.map((stock, idx) => {
          const currentPrice = prices[stock.symbol] || 0;
          const invested = stock.quantity * stock.buyPrice;
          const currentValue = stock.quantity * currentPrice;
          const profit = currentValue - invested;
          const profitPercent = invested ? ((profit / invested) * 100).toFixed(2) : 0;

          return (
            <div
              key={idx}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg"
            >
              <div className="grid md:grid-cols-4 gap-4 items-center">
                {/* Symbol */}
                <input
                  type="text"
                  value={stock.symbol}
                  onChange={(e) => updateStock(idx, "symbol", e.target.value)}
                  placeholder="Ticker (e.g. MSFT)"
                  className="p-2 rounded-lg text-black w-full"
                />

                {/* Quantity */}
                <input
                  type="number"
                  value={stock.quantity}
                  onChange={(e) => updateStock(idx, "quantity", e.target.value)}
                  placeholder="Qty"
                  className="p-2 rounded-lg text-black w-full"
                />

                {/* Buy Price */}
                <input
                  type="number"
                  value={stock.buyPrice}
                  onChange={(e) => updateStock(idx, "buyPrice", e.target.value)}
                  placeholder="Buy Price"
                  className="p-2 rounded-lg text-black w-full"
                />

                {/* Stats */}
                <div className="text-center">
                  <p className="text-lg font-bold">
                    {stock.symbol || "—"}
                  </p>
                  <p className="text-gray-400">Current: ${currentPrice}</p>
                  <p
                    className={`font-bold ${
                      profit >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {profit >= 0 ? "▲" : "▼"} ${profit.toFixed(2)} ({profitPercent}%)
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add stock button */}
      <div className="text-center mt-6">
        <button
          onClick={addStock}
          className="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-xl font-semibold"
        >
          ➕ Add Stock
        </button>
      </div>

      {/* Portfolio Summary */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg mt-8 max-w-4xl mx-auto text-center">
        <h2 className="text-2xl font-bold mb-4">Portfolio Summary</h2>
        <p className="text-gray-300">Invested: ${totals.invested.toFixed(2)}</p>
        <p className="text-gray-300">Current Value: ${totals.currentValue.toFixed(2)}</p>
        <p
          className={`text-2xl font-bold mt-2 ${
            totals.profit >= 0 ? "text-green-400" : "text-red-400"
          }`}
        >
          Total P/L: ${totals.profit.toFixed(2)} ({profitPercent}%)
        </p>
      </div>
    </div>
  );
}
