import React, { useEffect, useState } from "react";
import { formatCurrency } from "../context/BusinessContext";
import api from "../services/api";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  purchasePrice: "",
  quantity: "",
  minStock: "5",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // Fetch products and settings from MongoDB
  async function fetchProducts() {
    try {
      setLoading(true);

      const [productsRes, settingsRes] = await Promise.all([
        api.get("/products"),
        api.get("/settings"),
      ]);

      setProducts(productsRes.data.data);

      setLowStockThreshold(
        Number(settingsRes.data.data.lowStockThreshold ?? 5),
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to fetch products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // Calculate product statistics
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.quantity),
    0,
  );

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.price) * Number(product.quantity),
    0,
  );

  const lowStockCount = products.filter(
    (product) => Number(product.quantity) <= lowStockThreshold,
  ).length;

  // Search products
  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(term) ||
      product.sku.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term)
    );
  });

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  }

  function openEditForm(product) {
    setEditingId(product._id);

    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      purchasePrice: String(product.purchasePrice),
      quantity: String(product.quantity),
      minStock: String(product.minStock),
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

  // Add or update product
  async function handleSubmit(event) {
    event.preventDefault();

    const price = Number(formData.price);
    const purchasePrice = Number(formData.purchasePrice);
    const quantity = Number(formData.quantity);
    const minStock = Number(formData.minStock);

    if (
      !formData.name.trim() ||
      !formData.sku.trim() ||
      !formData.category.trim()
    ) {
      alert("Please fill all required product details.");
      return;
    }

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0
    ) {
      alert("Please enter valid prices.");
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      !Number.isInteger(minStock) ||
      minStock < 0
    ) {
      alert("Stock quantity and low stock level must be valid whole numbers.");
      return;
    }

    const data = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      category: formData.category.trim(),
      price,
      purchasePrice,
      quantity,
      minStock,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, data);
      } else {
        await api.post("/products", data);
      }

      await fetchProducts();

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to save product.");
    }
  }

  // Delete product
  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      await fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete product.");
    }
  }

  return (
    <>
      <section className="products-heading">
        <div>
          <h2>Products & Inventory</h2>
          <p>Manage your products, prices and stock levels.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          + Add Product
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Products"
          value={totalProducts}
          description="Products listed"
          icon="▣"
        />

        <StatCard
          title="Total Stock Units"
          value={totalStock}
          description="Units available"
          icon="📦"
        />

        <StatCard
          title="Inventory Value"
          value={formatCurrency(inventoryValue)}
          description="Based on current stock"
          icon="₹"
        />

        <StatCard
          title="Low Stock Items"
          value={lowStockCount}
          description={`Stock at or below ${lowStockThreshold} units`}
          icon="⚠"
          warning
        />
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>All Products</h3>
            <p>View and manage your inventory.</p>
          </div>

          <input
            className="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const isLowStock =
                    Number(product.quantity) <= lowStockThreshold;

                  return (
                    <tr key={product._id}>
                      <td>
                        <strong>{product.name}</strong>
                      </td>

                      <td>{product.sku}</td>
                      <td>{product.category}</td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>{product.quantity}</td>

                      <td>
                        <span
                          className={
                            isLowStock ? "status low" : "status in-stock"
                          }
                        >
                          {isLowStock ? "Low Stock" : "In Stock"}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            className="edit-button"
                            onClick={() => openEditForm(product)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(product._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <Modal
          title={editingId ? "Edit Product" : "Add New Product"}
          description="Enter the product details below."
          onClose={() => setShowForm(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Product Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>SKU / Product Code</label>
                <input
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <input
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Selling Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Purchase Price (₹)</label>
                <input
                  type="number"
                  name="purchasePrice"
                  min="0"
                  step="0.01"
                  value={formData.purchasePrice}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Stock Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  min="0"
                  step="1"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Low Stock Alert Level</label>
                <input
                  type="number"
                  name="minStock"
                  min="0"
                  step="1"
                  value={formData.minStock}
                  onChange={handleChange}
                  required
                />
              </div>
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
                {editingId ? "Update Product" : "Save Product"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

export default Products;
