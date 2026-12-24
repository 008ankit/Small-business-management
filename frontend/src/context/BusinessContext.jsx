import React, { createContext, useContext, useState } from "react";

const BusinessContext = createContext();

const initialProducts = [
  {
    id: 1,
    name: "Wireless Mouse",
    sku: "PRD001",
    category: "Electronics",
    price: 599,
    quantity: 25,
    minStock: 5,
  },
  {
    id: 2,
    name: "Keyboard",
    sku: "PRD002",
    category: "Electronics",
    price: 899,
    quantity: 12,
    minStock: 5,
  },
  {
    id: 3,
    name: "Notebook",
    sku: "PRD003",
    category: "Stationery",
    price: 50,
    quantity: 3,
    minStock: 5,
  },
  {
    id: 4,
    name: "Water Bottle",
    sku: "PRD004",
    category: "Accessories",
    price: 299,
    quantity: 18,
    minStock: 5,
  },
];

const initialCustomers = [
  {
    id: 1,
    name: "Rahul Sharma",
    phone: "9876543210",
    email: "rahul@gmail.com",
    address: "Berhampur, Odisha",
  },
  {
    id: 2,
    name: "Priya Das",
    phone: "9123456780",
    email: "priya@gmail.com",
    address: "Bhubaneswar, Odisha",
  },
  {
    id: 3,
    name: "Amit Kumar",
    phone: "9988776655",
    email: "amit@gmail.com",
    address: "Cuttack, Odisha",
  },
];

export function BusinessProvider({ children }) {
  const [products, setProducts] = useState(initialProducts);
  const [customers, setCustomers] = useState(initialCustomers);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [expenses, setExpenses] = useState([]);

  function addProduct(data) {
    const skuExists = products.some(
      (item) => item.sku.toLowerCase() === data.sku.trim().toLowerCase(),
    );

    if (skuExists) throw new Error("A product with this SKU already exists.");

    setProducts((previous) => [...previous, { id: Date.now(), ...data }]);
  }

  function updateProduct(id, data) {
    const skuExists = products.some(
      (item) =>
        item.id !== id &&
        item.sku.toLowerCase() === data.sku.trim().toLowerCase(),
    );

    if (skuExists) throw new Error("A product with this SKU already exists.");

    setProducts((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  }

  function deleteProduct(id) {
    const hasTransactions =
      sales.some((sale) => sale.productId === id) ||
      purchases.some((purchase) => purchase.productId === id);

    if (hasTransactions) {
      throw new Error(
        "This product has transaction history and cannot be deleted.",
      );
    }

    setProducts((previous) => previous.filter((item) => item.id !== id));
  }

  function addCustomer(data) {
    const duplicate = customers.some(
      (item) => item.phone === data.phone.trim(),
    );

    if (duplicate)
      throw new Error("A customer with this phone number already exists.");

    setCustomers((previous) => [...previous, { id: Date.now(), ...data }]);
  }

  function updateCustomer(id, data) {
    const duplicate = customers.some(
      (item) => item.id !== id && item.phone === data.phone.trim(),
    );

    if (duplicate)
      throw new Error("A customer with this phone number already exists.");

    setCustomers((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  }

  function deleteCustomer(id) {
    setCustomers((previous) => previous.filter((item) => item.id !== id));
  }

  function createSale({ customerId, productId, quantity }) {
    const product = products.find((item) => item.id === Number(productId));
    const customer = customers.find((item) => item.id === Number(customerId));
    const qty = Number(quantity);

    if (!product) throw new Error("Please select a product.");
    if (!Number.isInteger(qty) || qty <= 0)
      throw new Error("Enter a valid quantity.");
    if (qty > product.quantity) throw new Error("Not enough stock available.");

    const sale = {
      id: Date.now(),
      productId: product.id,
      customerId: customer ? customer.id : null,
      customerName: customer ? customer.name : "Walk-in Customer",
      productName: product.name,
      quantity: qty,
      price: product.price,
      total: product.price * qty,
      date: new Date().toLocaleDateString("en-IN"),
    };

    setProducts((previous) =>
      previous.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity - qty }
          : item,
      ),
    );

    setSales((previous) => [sale, ...previous]);
  }

  function createPurchase({
    supplierName,
    productId,
    quantity,
    purchasePrice,
  }) {
    const product = products.find((item) => item.id === Number(productId));
    const qty = Number(quantity);
    const price = Number(purchasePrice);

    if (!product) throw new Error("Please select a product.");
    if (!supplierName.trim())
      throw new Error("Please enter the supplier name.");
    if (!Number.isInteger(qty) || qty <= 0)
      throw new Error("Enter a valid quantity.");
    if (!Number.isFinite(price) || price <= 0)
      throw new Error("Enter a valid purchase price.");

    const purchase = {
      id: Date.now(),
      productId: product.id,
      supplierName: supplierName.trim(),
      productName: product.name,
      quantity: qty,
      purchasePrice: price,
      total: qty * price,
      date: new Date().toLocaleDateString("en-IN"),
    };

    setProducts((previous) =>
      previous.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + qty }
          : item,
      ),
    );

    setPurchases((previous) => [purchase, ...previous]);
  }

  function addExpense(data) {
    setExpenses((previous) => [{ id: Date.now(), ...data }, ...previous]);
  }

  function updateExpense(id, data) {
    setExpenses((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  }

  function deleteExpense(id) {
    setExpenses((previous) => previous.filter((item) => item.id !== id));
  }

  const totalProducts = products.length;
  const totalStock = products.reduce((sum, item) => sum + item.quantity, 0);
  const inventoryValue = products.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const lowStockCount = products.filter(
    (item) => item.quantity <= item.minStock,
  ).length;
  const totalRevenue = sales.reduce((sum, item) => sum + item.total, 0);
  const totalPurchaseAmount = purchases.reduce(
    (sum, item) => sum + item.total,
    0,
  );
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

  const value = {
    products,
    customers,
    sales,
    purchases,
    expenses,
    totalProducts,
    totalStock,
    inventoryValue,
    lowStockCount,
    totalRevenue,
    totalPurchaseAmount,
    totalExpenses,
    addProduct,
    updateProduct,
    deleteProduct,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    createSale,
    createPurchase,
    addExpense,
    updateExpense,
    deleteExpense,
  };

  return (
    <BusinessContext.Provider value={value}>
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const context = useContext(BusinessContext);

  if (!context) {
    throw new Error("useBusiness must be used inside BusinessProvider");
  }

  return context;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}
