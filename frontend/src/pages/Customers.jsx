import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import api from "../services/api";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // Fetch customers from MongoDB
  async function fetchCustomers() {
    try {
      setLoading(true);

      const response = await api.get("/customers");
      setCustomers(response.data.data);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to fetch customers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search customers
  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    return (
      customer.name.toLowerCase().includes(term) ||
      customer.phone.includes(term) ||
      customer.email.toLowerCase().includes(term)
    );
  });

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  }

  function openEditForm(customer) {
    setEditingId(customer._id);

    setFormData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || "",
      address: customer.address || "",
    });

    setShowForm(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Add or update customer
  async function handleSubmit(event) {
    event.preventDefault();

    const name = formData.name.trim();
    const phone = formData.phone.trim();

    if (!name || !phone) {
      alert("Customer name and phone number are required.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    const data = {
      name,
      phone,
      email: formData.email.trim(),
      address: formData.address.trim(),
    };

    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, data);
      } else {
        await api.post("/customers", data);
      }

      await fetchCustomers();

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to save customer.");
    }
  }

  // Delete customer
  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);
      await fetchCustomers();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete customer.");
    }
  }

  return (
    <>
      <section className="products-heading">
        <div>
          <h2>Customers</h2>
          <p>Manage your business customers and their details.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          + Add Customer
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Customers"
          value={customers.length}
          description="Customers registered"
          icon={<Users size={20} />}
        />
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>All Customers</h3>
            <p>View and manage your customer information.</p>
          </div>

          <input
            className="search-input"
            placeholder="Search customers..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Phone Number</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    Loading customers...
                  </td>
                </tr>
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>
                      <strong>{customer.name}</strong>
                    </td>

                    <td>{customer.phone}</td>
                    <td>{customer.email || "-"}</td>
                    <td>{customer.address || "-"}</td>

                    <td>
                      <div className="table-actions">
                        <button
                          className="edit-button"
                          onClick={() => openEditForm(customer)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(customer._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <Modal
          title={editingId ? "Edit Customer" : "Add New Customer"}
          description="Enter the customer details below."
          onClose={() => setShowForm(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Customer Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                maxLength="10"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                rows="3"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingId ? "Update Customer" : "Save Customer"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

export default Customers;
