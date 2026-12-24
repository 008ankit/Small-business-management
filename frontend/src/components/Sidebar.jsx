import {
  LayoutDashboard,
  Package,
  Users,
  Receipt,
  ShoppingCart,
  Wallet,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";
import React from "react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Customers", icon: Users },
  { name: "Sales", icon: Receipt },
  { name: "Purchases", icon: ShoppingCart },
  { name: "Expenses", icon: Wallet },
  { name: "Reports", icon: ChartNoAxesCombined },
  { name: "Settings", icon: Settings },
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">B</div>
        <h2>Bizora</h2>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={
                activePage === item.name ? "menu-item active" : "menu-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-avatar">AK</div>
        <div>
          <strong>Business Owner</strong>
          <small>Administrator</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
