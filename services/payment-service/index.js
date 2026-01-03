const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const PORT = 3002;
const JWT_SECRET = "payment-secret-key";

// Wallet service URL
// Local testing: http://localhost:3001
// Kubernetes later: http://wallet-service:3001
const WALLET_SERVICE_URL = process.env.WALLET_SERVICE_URL || "http://localhost:3001";

// JWT Middleware
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Token missing" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded.username;
    req.token = token;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
}

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Payment Service is running" });
});

// Make payment
app.post("/pay", authenticate, async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid payment amount" });
  }

  try {
    // Call wallet service to deduct amount
    const response = await axios.post(
      `${WALLET_SERVICE_URL}/deduct`,
      { amount },
      {
        headers: {
          Authorization: `Bearer ${req.token}`,
        },
      }
    );

    res.json({
      message: "Payment successful",
      amount,
      balance: response.data.balance,
    });
  } catch (error) {
    res.status(400).json({
      message: "Payment failed",
      reason: error.response?.data?.message || "Wallet error",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Payment Service running on port ${PORT}`);
});

