import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API_KEY = "d27pf51r01qr2iasudg0d27pf51r01qr2iasudgg";

export default function StockPortfolioDashboard() {
  const [symbol, setSymbol] = useState("AAPL");
  const [priceData, setPriceData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // User portfolio
  const [quantity, setQuantity] = useState(10);
  const [buyPrice, setBuyPrice] = useState(150);

  const fetchStockPrice = async (ticker) => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${API_KEY}`
      );
      if (!res.ok) throw new Error("Failed to fetch data");
      const data = await res.json();

      setPriceData(data);
      setHistory((prev) => [
        ...prev.slice(-19),
        { time: new Date().toLocaleTimeString(), price: data.c },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockPrice(symbol);
    const interval = setInterval(() => {
      fetchStockPrice(symbol);
    }, 5000);
    return () => clearInterval(interval);
  }, [symbol]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (symbol.trim()) {
      setHistory([]);
      fetchStockPrice(symbol.trim().toUpperCase());
    }
  };

  // Portfolio calculations
  const currentValue = priceData ? (priceData.c * quantity).toFixed(2) : 0;
  const invested = (quantity * buyPrice).toFixed(2);
  const profit = (currentValue - invested).toFixed(2);
  const profitPercent = (((currentValue - invested) / invested) * 100).toFixed(2);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white p-6">
      <h1 className="text-4xl font-bold text-center mb-8">
        📈 Portfolio Stock Dashboard
      </h1>

      {/* Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex justify-center mb-8 gap-3"
      >
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter Symbol (e.g., TSLA, RELIANCE.NS)"
          className="px-4 py-2 rounded-xl text-black w-64 outline-none"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 px-5 py-2 rounded-xl font-semibold"
        >
          Track
        </button>
      </form>

      {loading && <p className="text-center text-gray-400">Loading...</p>}
      {error && <p className="text-center text-red-400">{error}</p>}

      {priceData && (
        <div className="grid lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {/* Stock Info */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold mb-4">{symbol.toUpperCase()}</h2>
            <p className="text-gray-400">Current Price</p>
            <p className="text-5xl font-extrabold text-green-400">
              ${priceData.c}
            </p>
            <div className="grid grid-cols-2 gap-4 mt-6 text-gray-300">
              <div>
                <p>Open</p>
                <p className="font-semibold">${priceData.o}</p>
              </div>
              <div>
                <p>High</p>
                <p className="font-semibold">${priceData.h}</p>
              </div>
              <div>
                <p>Low</p>
                <p className="font-semibold">${priceData.l}</p>
              </div>
              <div>
                <p>Prev Close</p>
                <p className="font-semibold">${priceData.pc}</p>
              </div>
            </div>
            <p
              className={`mt-6 text-lg font-bold ${
                priceData.d >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              Change: {priceData.d} ({priceData.dp}%)
            </p>
          </div>

          {/* Portfolio Inputs & P/L */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-bold mb-4">Your Holdings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-1">Quantity</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full p-2 rounded-lg text-black"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Buy Price ($)</label>
                <input
                  type="number"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(Number(e.target.value))}
                  className="w-full p-2 rounded-lg text-black"
                />
              </div>
            </div>

            <div className="mt-6">
              <p className="text-gray-300">Invested: ${invested}</p>
              <p className="text-gray-300">Current Value: ${currentValue}</p>
              <p
                className={`mt-3 text-2xl font-bold ${
                  profit >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                Profit/Loss: ${profit} ({profitPercent}%)
              </p>
            </div>
          </div>

          {/* Live Chart */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg lg:col-span-1">
            <h2 className="text-xl font-bold mb-4">Live Price Chart</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#555" />
                <XAxis dataKey="time" stroke="#ccc" />
                <YAxis stroke="#ccc" domain={["auto", "auto"]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#222", border: "none" }}
                  labelStyle={{ color: "#fff" }}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#00ff99"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
