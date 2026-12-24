import React, { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { formatCurrency } from "../context/BusinessContext";
import api from "../services/api";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";

const emptyForm = {
  title: "",
  category: "",
  amount: "",
  paymentMethod: "Cash",
  date: new Date().toLocaleDateString("en-CA"),
  description: "",
};

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchExpenses = async () => {
    try {
      const response = await api.get("/expenses");
      setExpenses(response.data.data);
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
      alert("Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const filteredExpenses = expenses.filter((expense) => {
    const term = search.toLowerCase();

    return (
      expense.title.toLowerCase().includes(term) ||
      expense.category.toLowerCase().includes(term) ||
      expense.paymentMethod.toLowerCase().includes(term)
    );
  });

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  }

  function openEditForm(expense) {
    setEditingId(expense._id);
    setFormData({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      paymentMethod: expense.paymentMethod,
      date: new Date(expense.date).toISOString().slice(0, 10),
      description: expense.description || "",
    });
    setShowForm(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const amount = Number(formData.amount);

    if (!formData.title.trim() || !formData.category) {
      alert("Please enter the expense title and category.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid expense amount.");
      return;
    }

    if (!formData.date) {
      alert("Please select an expense date.");
      return;
    }

    const data = {
      ...formData,
      title: formData.title.trim(),
      amount,
      description: formData.description.trim(),
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/expenses/${editingId}`, data);
        alert("Expense updated successfully!");
      } else {
        await api.post("/expenses", data);
        alert("Expense added successfully!");
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
      await fetchExpenses();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save expense.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await api.delete(`/expenses/${id}`);
        alert("Expense deleted successfully!");
        await fetchExpenses();
      } catch (error) {
        alert(error.response?.data?.message || "Failed to delete expense.");
      }
    }
  }

  return (
    <>
      <section className="products-heading">
        <div>
          <h2>Expense Management</h2>
          <p>Track and manage your business expenses.</p>
        </div>
        <button className="primary-button" onClick={openAddForm}>
          + Add Expense
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Expenses"
          value={expenses.length}
          description="Recorded expenses"
          icon={<Wallet size={20} />}
        />
        <StatCard
          title="Total Amount Spent"
          value={formatCurrency(totalExpenses)}
          description="Total business expenditure"
          icon="₹"
        />
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>Expense History</h3>
            <p>View and manage all business expenses.</p>
          </div>
          <input
            className="search-input"
            placeholder="Search expenses..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Expense ID</th>
                <th>Date</th>
                <th>Expense Title</th>
                <th>Category</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    Loading expenses...
                  </td>
                </tr>
              ) : filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>EXP-{String(expense._id).slice(-6)}</td>
                    <td>
                      {new Date(expense.date).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <strong>{expense.title}</strong>
                    </td>
                    <td>{expense.category}</td>
                    <td>{expense.paymentMethod}</td>
                    <td>
                      <strong>{formatCurrency(expense.amount)}</strong>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="edit-button"
                          onClick={() => openEditForm(expense)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => handleDelete(expense._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No expenses found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <Modal
          title={editingId ? "Edit Expense" : "Add New Expense"}
          description="Enter your business expense details."
          onClose={() => setShowForm(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Expense Title *</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Expense Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                {[
                  "Rent",
                  "Electricity",
                  "Transportation",
                  "Salary",
                  "Maintenance",
                  "Marketing",
                  "Other",
                ].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Amount (₹) *</label>
                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Payment Method</label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                >
                  {["Cash", "UPI", "Bank Transfer", "Card"].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Expense Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="sale-total-box">
              <span>Expense Amount</span>
              <h2>{formatCurrency(Number(formData.amount) || 0)}</h2>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Expense"
                    : "Save Expense"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

export default Expenses;
