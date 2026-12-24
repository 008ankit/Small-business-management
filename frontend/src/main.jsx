import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BusinessProvider } from "./context/BusinessContext";
import "./styles/style.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BusinessProvider>
      <App />
    </BusinessProvider>
  </React.StrictMode>,
);
