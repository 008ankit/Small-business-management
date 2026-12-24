import React, { useEffect, useState } from "react";
import { Package, Users, Receipt } from "lucide-react";
import { formatCurrency } from "../context/BusinessContext";
import api from "../services/api";
import StatCard from "../components/StatCard";

function Dashboard({ setActivePage }) {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          productsRes,
          customersRes,
          salesRes,
          purchasesRes,
          expensesRes,
          settingsRes,
        ] = await Promise.all([
          api.get("/products"),
          api.get("/customers"),
          api.get("/sales"),
          api.get("/purchases"),
          api.get("/expenses"),
          api.get("/settings"),
        ]);

        setProducts(productsRes.data.data);
        setCustomers(customersRes.data.data);
        setSales(salesRes.data.data);
        setPurchases(purchasesRes.data.data);
        setExpenses(expensesRes.data.data);

        setLowStockThreshold(
          Number(settingsRes.data.data.lowStockThreshold ?? 5),
        );
      } catch (error) {
        console.error("Failed to load dashboard:", error);
        alert("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalProducts = products.length;

  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) <= lowStockThreshold,
  );

  const lowStockCount = lowStockProducts.length;

  const totalRevenue = sales.reduce(
    (total, sale) => total + Number(sale.totalAmount),
    0,
  );

  const totalPurchaseAmount = purchases.reduce(
    (total, purchase) => total + Number(purchase.totalAmount),
    0,
  );

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.purchasePrice) * Number(product.quantity),
    0,
  );

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const recentSales = [...sales]
    .sort((a, b) => new Date(b.saleDate) - new Date(a.saleDate))
    .slice(0, 5);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <>
      <section className="welcome">
        <div>
          <h2>Welcome back! 👋</h2>
          <p>Your Bizora business overview.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setActivePage("Products")}
        >
          Manage Products
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Products"
          value={totalProducts}
          description="Products listed"
          icon={<Package size={20} />}
        />
        <StatCard
          title="Total Customers"
          value={customers.length}
          description="Registered customers"
          icon={<Users size={20} />}
        />
        <StatCard
          title="Total Sales"
          value={sales.length}
          description="Transactions completed"
          icon={<Receipt size={20} />}
        />
        <StatCard
          title="Low Stock Items"
          value={lowStockCount}
          description={`Stock at or below ${lowStockThreshold} units`}
          icon={<Package size={20} />}
          warning
        />
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          description="From recorded sales"
          icon="₹"
        />
        <StatCard
          title="Purchase Amount"
          value={formatCurrency(totalPurchaseAmount)}
          description="Recorded purchases"
          icon="₹"
        />
        <StatCard
          title="Inventory Value"
          value={formatCurrency(inventoryValue)}
          description="Current stock value"
          icon="₹"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses)}
          description="Recorded business expenses"
          icon="₹"
        />
      </section>

      <section className="panel products-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Sales</h3>
            <p>Your latest transactions.</p>
          </div>

          <button
            className="text-button"
            onClick={() => setActivePage("Sales")}
          >
            View All
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Date</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {recentSales.length > 0 ? (
                recentSales.map((sale) => (
                  <tr key={sale._id}>
                    <td>SALE-{String(sale._id).slice(-6)}</td>
                    <td>{sale.customerName}</td>
                    <td>
                      {sale.items?.map((item) => item.productName).join(", ")}
                    </td>
                    <td>
                      {new Date(sale.saleDate).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <strong>{formatCurrency(sale.totalAmount)}</strong>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No sales recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel products-panel">
        <div className="panel-heading">
          <div>
            <h3>Low Stock Products</h3>
            <p>Products with stock at or below {lowStockThreshold} units.</p>
          </div>

          <button
            className="text-button"
            onClick={() => setActivePage("Products")}
          >
            View Products
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Available Quantity</th>
                <th>Alert Threshold</th>
              </tr>
            </thead>

            <tbody>
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <strong>{product.name}</strong>
                    </td>
                    <td>{product.sku}</td>
                    <td>{product.quantity}</td>
                    <td>{lowStockThreshold}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty-state">
                    No low stock products.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default Dashboard;
