const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Transaction = require("../models/Transaction");

// Common validation function
function validateTransaction(description, amount, type) {
  if (
    typeof description !== "string" ||
    !description.trim() ||
    amount === undefined ||
    amount === null ||
    amount === "" ||
    !type
  ) {
    return "Please fill all fields";
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return "Amount must be greater than zero";
  }

  if (!["income", "expense"].includes(type)) {
    return "Type must be income or expense";
  }

  return null;
}

// Common error handler
function handleError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({
    message: "Internal server error",
  });
}

// GET API - Fetch all transactions
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ createdAt: -1 });

    res.status(200).json(transactions);
  } catch (error) {
    handleError(res, error);
  }
});

// POST API - Add transaction
router.post("/", async (req, res) => {
  try {
    const { description, amount, type } = req.body;

    const validationError = validateTransaction(description, amount, type);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const newTransaction = new Transaction({
      description: description.trim(),
      amount: Number(amount),
      type,
    });

    const savedTransaction = await newTransaction.save();

    res.status(201).json({
      message: "Transaction added successfully",
      transaction: savedTransaction,
    });
  } catch (error) {
    handleError(res, error);
  }
});

// PUT API - Update transaction
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { description, amount, type } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const validationError = validateTransaction(description, amount, type);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const updatedTransaction = await Transaction.findByIdAndUpdate(
      id,
      {
        description: description.trim(),
        amount: Number(amount),
        type,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedTransaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction updated successfully",
      transaction: updatedTransaction,
    });
  } catch (error) {
    handleError(res, error);
  }
});

// DELETE API - Delete transaction
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const deletedTransaction = await Transaction.findByIdAndDelete(id);

    if (!deletedTransaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
