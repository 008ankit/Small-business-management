import React, { useEffect, useState } from "react";
import { formatCurrency } from "../context/BusinessContext";
import api from "../services/api";
import StatCard from "../components/StatCard";

function Reports() {
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [salesRes, purchasesRes, expensesRes, productsRes] =
          await Promise.all([
            api.get("/sales"),
            api.get("/purchases"),
            api.get("/expenses"),
            api.get("/products"),
          ]);

        setSales(salesRes.data.data);
        setPurchases(purchasesRes.data.data);
        setExpenses(expensesRes.data.data);
        setProducts(productsRes.data.data);
      } catch (error) {
        console.error("Failed to load reports:", error);
        alert("Failed to load business reports.");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const totalRevenue = sales.reduce(
    (total, sale) => total + Number(sale.totalAmount),
    0,
  );

  const totalPurchases = purchases.reduce(
    (total, purchase) => total + Number(purchase.totalAmount),
    0,
  );

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.purchasePrice) * Number(product.quantity),
    0,
  );

  const cashFlowOverview = totalRevenue - totalPurchases - totalExpenses;

  // Product-wise sales
  const productSales = {};

  sales.forEach((sale) => {
    sale.items?.forEach((item) => {
      const name = item.productName;

      if (!productSales[name]) {
        productSales[name] = {
          name,
          quantity: 0,
          revenue: 0,
        };
      }

      productSales[name].quantity += Number(item.quantity);
      productSales[name].revenue += Number(item.subtotal);
    });
  });

  const productSalesList = Object.values(productSales).sort(
    (a, b) => b.revenue - a.revenue,
  );

  // Category-wise expenses
  const expenseCategories = {};

  expenses.forEach((expense) => {
    const category = expense.category;

    expenseCategories[category] =
      (expenseCategories[category] || 0) + Number(expense.amount);
  });

  const expenseCategoryList = Object.entries(expenseCategories).sort(
    (a, b) => b[1] - a[1],
  );

  if (loading) {
    return <p>Loading business reports...</p>;
  }

  return (
    <>
      <section className="products-heading">
        <div>
          <h2>Business Reports</h2>
          <p>Review your business performance and financial reports.</p>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Sales"
          value={sales.length}
          description="Recorded transactions"
          icon="₹"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          description="Revenue from sales"
          icon="₹"
        />
        <StatCard
          title="Total Purchases"
          value={formatCurrency(totalPurchases)}
          description="Purchase expenditure"
          icon="₹"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses)}
          description="Business expenses"
          icon="₹"
        />
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Products"
          value={products.length}
          description="Products in inventory"
          icon="📦"
        />
        <StatCard
          title="Inventory Value"
          value={formatCurrency(inventoryValue)}
          description="Current stock at purchase cost"
          icon="₹"
        />
        <StatCard
          title="Total Customers"
          value={
            new Set(
              sales.map((sale) => sale.customer?.toString()).filter(Boolean),
            ).size
          }
          description="Customers with recorded sales"
          icon="👥"
        />
        <StatCard
          title="Revenue After Outflows"
          value={formatCurrency(cashFlowOverview)}
          description="Revenue minus purchases and expenses"
          icon="₹"
        />
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>Product-wise Sales Report</h3>
            <p>Sales quantity and revenue by product.</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity Sold</th>
                <th>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {productSalesList.length > 0 ? (
                productSalesList.map((item) => (
                  <tr key={item.name}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.quantity}</td>
                    <td>
                      <strong>{formatCurrency(item.revenue)}</strong>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="empty-state">
                    No sales data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>Expense Category Report</h3>
            <p>Understand where your business money is spent.</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Expense Category</th>
                <th>Total Amount</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {expenseCategoryList.length > 0 ? (
                expenseCategoryList.map(([category, amount]) => (
                  <tr key={category}>
                    <td>
                      <strong>{category}</strong>
                    </td>
                    <td>{formatCurrency(amount)}</td>
                    <td>
                      {totalExpenses > 0
                        ? `${((amount / totalExpenses) * 100).toFixed(1)}%`
                        : "0%"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="empty-state">
                    No expense data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div>
            <h3>Inventory Report</h3>
            <p>Current product stock and inventory value.</p>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Available Stock</th>
                <th>Minimum Stock</th>
                <th>Stock Value</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <strong>{product.name}</strong>
                    </td>
                    <td>{product.sku}</td>
                    <td>{product.quantity}</td>
                    <td>{product.minStock}</td>
                    <td>
                      {formatCurrency(
                        Number(product.purchasePrice) *
                          Number(product.quantity),
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No inventory data available.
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

export default Reports;
