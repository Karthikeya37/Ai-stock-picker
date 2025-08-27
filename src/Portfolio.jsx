import React, { useState, useEffect } from "react";

const FINNHUB_API_KEY = "d27pf51r01qr2iasudg0d27pf51r01qr2iasudgg"; // Replace with your Finnhub key
const SOCKET_URL = `wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`;

export default function Portfolio() {
  const [symbols, setSymbols] = useState(["AAPL", "TSLA", "BTC-USD", "ETH-USD"]);
  const [prices, setPrices] = useState({});
  const [newSymbol, setNewSymbol] = useState("");

  useEffect(() => {
    const socket = new WebSocket(SOCKET_URL);

    socket.onopen = () => {
      symbols.forEach((sym) =>
        socket.send(JSON.stringify({ type: "subscribe", symbol: sym }))
      );
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "trade") {
        const { s: symbol, p: price } = data.data[0];
        setPrices((prev) => ({ ...prev, [symbol]: price }));
      }
    };

    return () => socket.close();
  }, [symbols]);

  const addSymbol = () => {
    if (newSymbol && !symbols.includes(newSymbol.toUpperCase())) {
      setSymbols([...symbols, newSymbol.toUpperCase()]);
      setNewSymbol("");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-2xl font-bold mb-4">📈 My Portfolio</h1>

      <div className="space-y-3">
        {symbols.map((sym) => (
          <div
            key={sym}
            className="flex justify-between items-center bg-gray-800 p-3 rounded-lg"
          >
            <div>
              <p className="font-semibold">{sym}</p>
              <p className="text-sm text-gray-400">Live price</p>
            </div>
            <p className="text-lg font-bold text-green-400">
              {prices[sym] ? prices[sym].toFixed(2) : "--"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex">
        <input
          type="text"
          value={newSymbol}
          onChange={(e) => setNewSymbol(e.target.value)}
          placeholder="Add symbol (e.g. MSFT)"
          className="flex-1 p-2 rounded-l bg-gray-700 text-white"
        />
        <button
          onClick={addSymbol}
          className="bg-blue-600 px-4 rounded-r hover:bg-blue-700"
        >
          ➕
        </button>
      </div>
    </div>
  );
}
