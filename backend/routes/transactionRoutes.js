const router = require("express").Router();
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id))
    return res.status(400).json({ message: "Invalid transaction ID." });
  next();
});
function validate(req, res, next) {
  const { description, amount, type, date, category } = req.body ?? {};
  const invalid = (message) => res.status(400).json({ message });
  if (
    typeof description !== "string" ||
    !description.trim() ||
    description.trim().length > 100
  )
    return invalid("Enter a description of 1 to 100 characters.");
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 999999999.99 ||
    Number(amount.toFixed(2)) !== amount
  )
    return invalid(
      "Enter a positive amount below INR 1 billion with at most two decimal places.",
    );
  if (!["expense", "income"].includes(type))
    return invalid("Select income or expense.");
  if (
    category !== undefined &&
    !Transaction.schema.path("category").enumValues.includes(category)
  )
    return invalid("Choose a valid category.");
  if (
    date !== undefined &&
    (typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date)
  )
    return invalid("Enter a valid calendar date.");
  res.locals.fields = {
    description: description.trim(),
    amount,
    type,
    category,
    date,
  };
  next();
}
router.get("/", async (req, res) =>
  res.json(
    await Transaction.find({ owner: req.user._id }).sort({ createdAt: -1 }),
  ),
);
router.post("/", validate, async (req, res) => {
  const transaction = await Transaction.create({
    ...res.locals.fields,
    owner: req.user._id,
  });
  res
    .status(201)
    .json({ transaction, message: "Transaction added successfully" });
});
router.put("/:id", validate, async (req, res) => {
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    res.locals.fields,
    { returnDocument: "after", runValidators: true },
  );
  if (!transaction)
    return res.status(404).json({ message: "Transaction not found." });
  res.json({ transaction, message: "Transaction updated successfully" });
});
router.delete("/:id", async (req, res) => {
  if (
    !(await Transaction.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    }))
  )
    return res.status(404).json({ message: "Transaction not found." });
  res.json({ message: "Transaction deleted successfully" });
});
module.exports = router;
