const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const PORT = 3001;
const JWT_SECRET = "payment-secret-key";

// In-memory wallet balances
const wallets = {};

// Middleware: Verify JWT
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded.username;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
}

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Wallet Service is running" });
});

// Get balance
app.get("/balance", authenticate, (req, res) => {
  const user = req.user;
  const balance = wallets[user] || 0;
  res.json({ user, balance });
});

// Add money
app.post("/add", authenticate, (req, res) => {
  const user = req.user;
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  wallets[user] = (wallets[user] || 0) + amount;
  res.json({ message: "Amount added", balance: wallets[user] });
});

// Deduct money
app.post("/deduct", authenticate, (req, res) => {
  const user = req.user;
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  if ((wallets[user] || 0) < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  wallets[user] -= amount;
  res.json({ message: "Amount deducted", balance: wallets[user] });
});

app.listen(PORT, () => {
  console.log(`Wallet Service running on port ${PORT}`);
});

