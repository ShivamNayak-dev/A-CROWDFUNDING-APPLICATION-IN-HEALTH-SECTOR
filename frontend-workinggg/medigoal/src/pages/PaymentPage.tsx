import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { connectWallet, donateOnBlockchain } from "../blockchain/blockchain";

const PaymentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [blockchainLoading, setBlockchainLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [txHash, setTxHash] = useState("");

  useEffect(() => {
    fetch(`http://localhost:8080/api/campaign/${id}`)
      .then((res) => res.json())
      .then((data) => setCampaign(data))
      .catch(() => console.error("Failed to load campaign"));
  }, [id]);

  // Normal donation (your existing backend)
  const handleNormalDonate = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:8080/api/donate/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: parseFloat(amount) }),
      });
      if (res.ok) {
        const data = await res.json();
        navigate("/payment-success", {
          state: { transactionRef: data.transactionRef, amount },
        });
      } else {
        alert("Donation failed. Please try again.");
      }
    } catch {
      alert("Error processing donation.");
    } finally {
      setLoading(false);
    }
  };

  // Blockchain donation (MetaMask)
  const handleBlockchainDonate = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    setBlockchainLoading(true);
    try {
      // Step 1: Connect wallet
      const address = await connectWallet();
      setWalletAddress(address);

      // Step 2: Convert INR amount to tiny ETH for demo (0.001 ETH per 100 INR)
      const ethAmount = (parseFloat(amount) * 0.001 / 100).toFixed(6);

      // Step 3: Call smart contract
      // Campaign ID on blockchain = database campaign ID - 1 (0-indexed)
      const hash = await donateOnBlockchain(
        parseInt(id!) - 1,
        ethAmount
      );
      setTxHash(hash);

      // Step 4: Also save to your backend
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:8080/api/donate/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: parseFloat(amount) }),
      });

      navigate("/payment-success", {
        state: {
          transactionRef: hash,
          amount,
          isBlockchain: true,
          walletAddress: address,
        },
      });
    } catch (err: any) {
      if (err.message.includes("MetaMask")) {
        alert("Please install MetaMask and try again.");
      } else if (err.message.includes("rejected")) {
        alert("Transaction was rejected by user.");
      } else {
        alert("Blockchain donation failed: " + err.message);
      }
    } finally {
      setBlockchainLoading(false);
    }
  };

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading campaign...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Make a Donation
        </h1>
        <p className="text-gray-500 mb-6">
          Supporting: <span className="font-semibold text-blue-600">{campaign.title}</span>
        </p>

        {/* Amount Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Donation Amount (₹)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount in INR"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Quick amount buttons */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {["500", "1000", "2000", "5000"].map((amt) => (
            <button
              key={amt}
              onClick={() => setAmount(amt)}
              className="flex-1 py-2 px-3 border border-blue-200 text-blue-600 rounded-lg text-sm hover:bg-blue-50 transition"
            >
              ₹{amt}
            </button>
          ))}
        </div>

        {/* Normal Donate Button */}
        <button
          onClick={handleNormalDonate}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition mb-3 disabled:opacity-50"
        >
          {loading ? "Processing..." : "💳 Donate with Card / UPI"}
        </button>

        {/* Divider */}
        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-gray-200" />
          <span className="px-3 text-sm text-gray-400">or</span>
          <div className="flex-1 border-t border-gray-200" />
        </div>

        {/* Blockchain Donate Button */}
        <button
          onClick={handleBlockchainDonate}
          disabled={blockchainLoading}
          className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {blockchainLoading ? (
            "Connecting to MetaMask..."
          ) : (
            <>
              🦊 Donate with MetaMask (Blockchain)
            </>
          )}
        </button>

        <p className="text-xs text-gray-400 text-center mt-3">
          🔒 Blockchain donation creates a permanent transparent record on Ethereum
        </p>

        {/* Wallet Info */}
        {walletAddress && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <p className="text-xs text-green-700">
              ✅ Wallet Connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentPage;