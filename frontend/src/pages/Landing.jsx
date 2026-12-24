import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Users,
  Receipt,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import "../styles/Landing.css";

function Landing() {
  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <Link to="/" className="landing-logo">
          <Boxes size={28} />
          <span>Bizora</span>
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="landing-nav-actions">
          <Link to="/login" className="landing-login">
            Login
          </Link>
          <Link to="/signup" className="landing-signup">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-content">
          <span className="landing-tag">
            <TrendingUp size={15} /> Simplify your business
          </span>

          <h1>
            Manage Your Business.
            <span> Grow With Confidence.</span>
          </h1>

          <p>
            One powerful platform to manage your products, customers, sales,
            purchases and expenses. Everything your business needs, in one
            place.
          </p>

          <div className="landing-hero-actions">
            <Link to="/signup" className="landing-primary-btn">
              Get Started Free <ArrowRight size={18} />
            </Link>

            <Link to="/login" className="landing-secondary-btn">
              Sign In
            </Link>
          </div>

          <div className="landing-trust">
            <ShieldCheck size={18} />
            Simple, secure and easy business management
          </div>
        </div>

        <div className="landing-dashboard-preview">
          <div className="preview-header">
            <div>
              <small>BUSINESS OVERVIEW</small>
              <h3>Dashboard</h3>
            </div>
            <span className="preview-status">● Live Overview</span>
          </div>

          <div className="preview-stats">
            <div className="preview-card">
              <span>Total Revenue</span>
              <h3>₹1,25,000</h3>
              <small>↑ Business overview</small>
            </div>

            <div className="preview-card">
              <span>Total Products</span>
              <h3>248</h3>
              <small>Inventory overview</small>
            </div>

            <div className="preview-card">
              <span>Total Customers</span>
              <h3>156</h3>
              <small>Customer overview</small>
            </div>

            <div className="preview-card">
              <span>Total Sales</span>
              <h3>89</h3>
              <small>Sales overview</small>
            </div>
          </div>

          <div className="preview-chart">
            <div>
              <strong>Business Performance</strong>
              <span>Sample dashboard preview</span>
            </div>
            <div className="preview-bars">
              {[35, 55, 42, 75, 58, 90, 68, 100, 78, 88, 65, 95].map(
                (height, index) => (
                  <div key={index} style={{ height: `${height}%` }} />
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span>FEATURES</span>
          <h2>Everything your business needs</h2>
          <p>
            Manage your daily business operations from one simple and organized
            platform.
          </p>
        </div>

        <div className="landing-feature-grid">
          <div className="landing-feature-card">
            <Boxes size={27} />
            <h3>Inventory Management</h3>
            <p>Track products, stock quantities and low-stock alerts.</p>
          </div>

          <div className="landing-feature-card">
            <Users size={27} />
            <h3>Customer Management</h3>
            <p>Organize customer information and manage relationships.</p>
          </div>

          <div className="landing-feature-card">
            <BarChart3 size={27} />
            <h3>Sales & Reports</h3>
            <p>Monitor sales performance and understand business activity.</p>
          </div>

          <div className="landing-feature-card">
            <Receipt size={27} />
            <h3>Expense Tracking</h3>
            <p>Record purchases and expenses in one place.</p>
          </div>
        </div>
      </section>

      <section className="landing-about" id="about">
        <h2>Run your business smarter with Bizora.</h2>
        <p>
          Spend less time managing operations and more time growing your
          business.
        </p>
        <Link to="/signup" className="landing-primary-btn">
          Create Your Account <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="landing-footer">
        <Link to="/" className="landing-logo">
          <Boxes size={23} />
          <span>Bizora</span>
        </Link>
        <p>© 2026 Bizora. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Landing;
