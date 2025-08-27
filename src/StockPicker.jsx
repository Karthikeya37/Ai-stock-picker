import React, { useState, useEffect } from "react";

// Replace with your Finnhub API Key
const API_KEY = "d27pf51r01qr2iasudg0d27pf51r01qr2iasudgg";

export default function StockPicker() {
  const [symbol, setSymbol] = useState("AAPL");
  const [priceData, setPriceData] = useState(null);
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
    }, 5000); // refresh every 5 sec

    return () => clearInterval(interval);
  }, [symbol]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (symbol.trim()) {
      fetchStockPrice(symbol.trim().toUpperCase());
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">📈 Real-Time Stock Dashboard</h1>

      {/* Stock Search */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 bg-white p-3 rounded-xl shadow-md"
      >
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter Stock Symbol (e.g., TSLA)"
          className="border p-2 rounded-lg outline-none"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Search
        </button>
      </form>

      {/* Stock Info */}
      <div className="mt-6 w-full max-w-md">
        {loading && <p className="text-center text-gray-500">Loading...</p>}
        {error && <p className="text-center text-red-500">{error}</p>}
        {priceData && (
          <div className="bg-white p-5 rounded-xl shadow-lg text-center">
            <h2 className="text-2xl font-semibold">{symbol.toUpperCase()}</h2>
            <p className="text-gray-500">Current Price</p>
            <p className="text-4xl font-bold text-green-600">
              ${priceData.c}
            </p>
            <div className="flex justify-between mt-4 text-sm text-gray-600">
              <div>
                <p>Open</p>
                <p>${priceData.o}</p>
              </div>
              <div>
                <p>High</p>
                <p>${priceData.h}</p>
              </div>
              <div>
                <p>Low</p>
                <p>${priceData.l}</p>
              </div>
              <div>
                <p>Prev Close</p>
                <p>${priceData.pc}</p>
              </div>
            </div>
            <p
              className={`mt-4 font-bold ${
                priceData.d >= 0 ? "text-green-500" : "text-red-500"
              }`}
            >
              Change: {priceData.d} ({priceData.dp}%)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
