import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);

  const API_URL = "http://localhost:5000/api/transactions";

  useEffect(() => {
    fetchTransactions();
  }, []);

  async function fetchTransactions() {
    try {
      const response = await axios.get(API_URL);
      setTransactions(response.data);
      setError("");
    } catch (error) {
      setError("Unable to load transactions. Please check the backend.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const transactionData = {
      description,
      amount: Number(amount),
      type,
    };

    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, transactionData);
        setError("");
      } else {
        await axios.post(API_URL, transactionData);
        setError("");
      }

      setDescription("");
      setAmount("");
      setType("");
      setEditId(null);

      await fetchTransactions();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save transaction");
    }
  }

  function handleEdit(item) {
    setDescription(item.description);
    setAmount(item.amount.toString());
    setType(item.type);
    setEditId(item._id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setDescription("");
    setAmount("");
    setType("");
    setEditId(null);
    setError("");
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`);
      await fetchTransactions();
      setError("");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete transaction");
    }
  }

  // Calculate totals
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="app">
      <header className="header">
        <h1>Expense Tracker</h1>
        <p>Manage your income and expenses easily.</p>
      </header>

      <section className="summary">
        <div className="card">
          <h3>Total Balance</h3>
          <h2 className="balance">₹{balance}</h2>
        </div>

        <div className="card">
          <h3>Total Income</h3>
          <h2 className="income">₹{totalIncome}</h2>
        </div>

        <div className="card">
          <h3>Total Expenses</h3>
          <h2 className="expense">₹{totalExpenses}</h2>
        </div>
      </section>

      <section className="form-section">
        <h2>{editId ? "Edit Transaction" : "Add New Transaction"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          >
            <option value="">Select type</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <button type="submit">
            {editId ? "Update Transaction" : "Add Transaction"}
          </button>

          {editId && (
            <button type="button" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      <section className="transactions">
        <h2>Recent Transactions</h2>

        {transactions.length === 0 ? (
          <p>No transactions added yet.</p>
        ) : (
          transactions.map((item) => (
            <div className="transaction-item" key={item._id}>
              <span>{item.description}</span>

              <span className={item.type}>
                {item.type === "income" ? "+" : "-"}₹{item.amount}
              </span>

              <button onClick={() => handleEdit(item)}>Edit</button>

              <button
                className="delete-button"
                onClick={() => handleDelete(item._id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;
