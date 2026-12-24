import React, { useEffect, useState } from "react";
import { Receipt } from "lucide-react";
import { formatCurrency } from "../context/BusinessContext";
import api from "../services/api";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";

const emptyForm = {
  customerId: "",
  productId: "",
  quantity: "1",
};

function Sales() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [productsRes, customersRes, salesRes] = await Promise.all([
        api.get("/products"),
        api.get("/customers"),
        api.get("/sales"),
      ]);

      setProducts(productsRes.data.data);
      setCustomers(customersRes.data.data);
      setSales(salesRes.data.data);
    } catch (error) {
      console.error("Failed to fetch sales data:", error);
      alert("Failed to load sales data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalRevenue = sales.reduce(
    (total, sale) => total + sale.totalAmount,
    0,
  );

  const selectedProduct = products.find(
    (item) => item._id === formData.productId,
  );

  const saleTotal = selectedProduct
    ? selectedProduct.price * (Number(formData.quantity) || 0)
    : 0;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.productId) {
      alert("Please select a product.");
      return;
    }

    if (
      !formData.quantity ||
      Number(formData.quantity) < 1 ||
      Number(formData.quantity) > selectedProduct?.quantity
    ) {
      alert("Please enter a valid quantity within available stock.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/sales", {
        customerId: formData.customerId,
        productId: formData.productId,
        quantity: Number(formData.quantity),
      });

      alert("Sale created successfully!");

      setShowForm(false);
      setFormData(emptyForm);
      await fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create sale.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Sales</h1>
          <p>Manage your sales and transactions</p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Create Sale
        </button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Sales" value={sales.length} icon={Receipt} />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          icon={Receipt}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Sale ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total Amount</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">Loading sales...</td>
              </tr>
            ) : sales.length === 0 ? (
              <tr>
                <td colSpan="7">No sales found.</td>
              </tr>
            ) : (
              sales.map((sale) => {
                const item = sale.items[0];

                return (
                  <tr key={sale._id}>
                    <td>{sale.invoiceNumber}</td>
                    <td>{new Date(sale.saleDate).toLocaleDateString()}</td>
                    <td>{sale.customerName}</td>
                    <td>{item?.productName || "N/A"}</td>
                    <td>{item?.quantity || 0}</td>
                    <td>{formatCurrency(item?.price || 0)}</td>
                    <td>{formatCurrency(sale.totalAmount)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal
          title="Create New Sale"
          onClose={() => {
            setShowForm(false);
            setFormData(emptyForm);
          }}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Customer</label>
              <select
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
              >
                <option value="">Walk-in Customer</option>
                {customers.map((customer) => (
                  <option key={customer._id} value={customer._id}>
                    {customer.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Product</label>
              <select
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                required
              >
                <option value="">Select Product</option>
                {products
                  .filter((product) => product.quantity > 0)
                  .map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name} (Stock: {product.quantity})
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                name="quantity"
                min="1"
                max={selectedProduct?.quantity || 1}
                value={formData.quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Total Amount</label>
              <h3>{formatCurrency(saleTotal)}</h3>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setFormData(emptyForm);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Creating..." : "Create Sale"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Sales;
