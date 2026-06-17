const express = require("express");
require("dotenv").config();
const productRoutes = require("./routes/product.routes");

const app = express();

app.use(express.json());

// routes
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/products", productRoutes);

// health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

module.exports = app;
