require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const app = express();
app.use(require("cors")({ origin: /^http:\/\/(localhost|127\.0\.0\.1):\d+$/ }));
app.use(express.json());
app.get("/", (_, res) => res.send("Expense Tracker Backend is running!"));
const accounts = require("./routes/accounts");
app.use("/api/auth", accounts.router);
app.use(
  "/api/transactions",
  accounts.authenticate,
  require("./routes/transactionRoutes"),
);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400)
    return res.status(400).json({ message: "Invalid JSON." });
  console.error(error);
  res
    .status(500)
    .json({ message: "Database request failed. Please try again." });
});
if (require.main === module) {
  const port = process.env.PORT || 5000;
  mongoose
    .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      app.listen(port, "127.0.0.1", () =>
        console.log("MongoDB connected. API running on port", port),
      );
    })
    .catch(() => {
      console.error("Cannot connect to MongoDB. Check MONGO_URI and Docker.");
      process.exitCode = 1;
    });
}
module.exports = app;
