import React, { useEffect, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { formatCurrency } from "../context/BusinessContext";
import api from "../services/api";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";

const emptyForm = {
  supplierName: "",
  productId: "",
  quantity: "1",
  purchasePrice: "",
};

function Purchases() {
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [productsRes, purchasesRes] = await Promise.all([
        api.get("/products"),
        api.get("/purchases"),
      ]);

      setProducts(productsRes.data.data);
      setPurchases(purchasesRes.data.data);
    } catch (error) {
      console.error("Failed to fetch purchase data:", error);
      alert("Failed to load purchase data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalPurchaseAmount = purchases.reduce(
    (total, purchase) => total + Number(purchase.totalAmount),
    0,
  );

  const selectedProduct = products.find(
    (item) => item._id === formData.productId,
  );

  const purchaseTotal =
    Number(formData.quantity) > 0 && Number(formData.purchasePrice) > 0
      ? Number(formData.quantity) * Number(formData.purchasePrice)
      : 0;

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.supplierName.trim()) {
      alert("Please enter the supplier name.");
      return;
    }

    if (!formData.productId) {
      alert("Please select a product.");
      return;
    }

    if (
      !Number.isInteger(Number(formData.quantity)) ||
      Number(formData.quantity) < 1
    ) {
      alert("Please enter a valid purchase quantity.");
      return;
    }

    if (!formData.purchasePrice || Number(formData.purchasePrice) <= 0) {
      alert("Please enter a valid purchase price.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/purchases", {
        supplierName: formData.supplierName.trim(),
        productId: formData.productId,
        quantity: Number(formData.quantity),
        purchasePrice: Number(formData.purchasePrice),
      });

      alert("Purchase recorded successfully!");

      setShowForm(false);
      setFormData(emptyForm);

      await fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to record purchase.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="products-heading">
        <div>
          <h2>Purchase Management</h2>
          <p>Record supplier purchases and manage incoming stock.</p>
        </div>
        <button
          className="primary-button"
          onClick={() => {
            setFormData(emptyForm);
            setShowForm(true);
          }}
        >
          + Record Purchase
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Purchases"
          value={purchases.length}
          description="Purchase transactions"
          icon={<ShoppingCart size={20} />}
        />
        <StatCard
          title="Total Purchase Amount"
          value={formatCurrency(totalPurchaseAmount)}
          description="Total recorded expenditure"
          icon="₹"
        />
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>Purchase History</h3>
            <p>View all recorded supplier purchases.</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Purchase ID</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    Loading purchases...
                  </td>
                </tr>
              ) : purchases.length > 0 ? (
                purchases.map((purchase) => {
                  const item = purchase.items?.[0];

                  return (
                    <tr key={purchase._id}>
                      <td>PUR-{String(purchase._id).slice(-6)}</td>
                      <td>
                        {new Date(purchase.purchaseDate).toLocaleDateString(
                          "en-IN",
                        )}
                      </td>
                      <td>{purchase.supplierName}</td>
                      <td>{item?.productName || "N/A"}</td>
                      <td>{item?.quantity || 0}</td>
                      <td>{formatCurrency(item?.purchasePrice || 0)}</td>
                      <td>
                        <strong>{formatCurrency(purchase.totalAmount)}</strong>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No purchases recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <Modal
          title="Record New Purchase"
          description="Enter supplier and product details."
          onClose={() => setShowForm(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Supplier Name *</label>
              <input
                name="supplierName"
                value={formData.supplierName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Select Product *</label>
              <select
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a product</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} ({product.quantity} in stock)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Purchase Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  step="1"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Purchase Price (₹) *</label>
                <input
                  type="number"
                  name="purchasePrice"
                  min="0.01"
                  step="0.01"
                  value={formData.purchasePrice}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {selectedProduct && (
              <p className="purchase-stock-info">
                Current stock: {selectedProduct.quantity} units
              </p>
            )}

            <div className="sale-total-box">
              <span>Total Purchase Amount</span>
              <h2>{formatCurrency(purchaseTotal)}</h2>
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
                {saving ? "Saving..." : "Save Purchase"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

export default Purchases;
