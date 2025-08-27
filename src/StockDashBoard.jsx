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

// Replace with your Finnhub API key
const API_KEY = "d27pf51r01qr2iasudg0d27pf51r01qr2iasudgg";

export default function StockDashboard() {
  const [symbol, setSymbol] = useState("AAPL");
  const [priceData, setPriceData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
        ...prev.slice(-19), // keep last 20 points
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-6">
      <h1 className="text-4xl font-bold text-center mb-6">
        📊 Stock Tracker Dashboard
      </h1>

      {/* Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex justify-center mb-6 gap-3"
      >
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter Stock Symbol (e.g., TSLA)"
          className="px-4 py-2 rounded-xl text-black w-64 outline-none"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 px-5 py-2 rounded-xl font-semibold"
        >
          Search
        </button>
      </form>

      {loading && <p className="text-center text-gray-400">Loading...</p>}
      {error && <p className="text-center text-red-400">{error}</p>}

      {priceData && (
        <div className="grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {/* Price Card */}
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

          {/* Live Chart */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg">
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
