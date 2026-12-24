import React, { useEffect, useState } from "react";
import api from "../services/api";

function Settings() {
  const [settings, setSettings] = useState({
    businessName: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    gstin: "",
    lowStockThreshold: 5,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/settings");
        setSettings({
          ...response.data.data,
          lowStockThreshold: response.data.data.lowStockThreshold ?? 5,
        });
      } catch (error) {
        console.error("Failed to load settings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await api.put("/settings", {
        ...settings,
        lowStockThreshold: Number(settings.lowStockThreshold),
      });

      setSettings(response.data.data);
      setMessage("Settings updated successfully!");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading settings...</p>;
  }

  return (
    <>
      <section className="products-heading">
        <div>
          <h2>Settings</h2>
          <p>Manage your Bizora application preferences.</p>
        </div>
      </section>

      <section className="panel">
        <h2>Business Profile</h2>
        <p>Update your business information.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Business Name</label>
            <input
              type="text"
              name="businessName"
              value={settings.businessName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Owner Name</label>
            <input
              type="text"
              name="ownerName"
              value={settings.ownerName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={settings.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={settings.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Business Address</label>
            <textarea
              name="address"
              value={settings.address}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>GSTIN (Optional)</label>
            <input
              type="text"
              name="gstin"
              value={settings.gstin}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Low Stock Alert Threshold</label>
            <input
              type="number"
              name="lowStockThreshold"
              value={settings.lowStockThreshold}
              onChange={handleChange}
              min="0"
              required
            />
            <small>
              Products will be marked as low stock at or below this quantity.
            </small>
          </div>

          {message && <p>{message}</p>}

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      </section>
    </>
  );
}

export default Settings;
