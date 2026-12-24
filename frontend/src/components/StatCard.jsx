import React from "react";

function StatCard({ title, value, description, icon, warning = false }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>

        <span className="stat-icon">
          {React.isValidElement(icon)
            ? icon
            : icon
              ? React.createElement(icon, { size: 20 })
              : null}
        </span>
      </div>

      <h2>{value}</h2>

      <small className={warning ? "warning-text" : ""}>{description}</small>
    </div>
  );
}

export default StatCard;
