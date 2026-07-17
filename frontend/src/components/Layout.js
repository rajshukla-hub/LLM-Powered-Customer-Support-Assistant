"use client";

import Script from 'next/script';
import Header from './Header';
import CartDrawer from './CartDrawer';
import styles from '../styles/demo.module.css';

export default function Layout({ children }) {
  return (
    <div className={styles.container}>
      {/* Dynamic Embed for Brockmore Assist Widget - runs on all page visits */}
      <Script 
        src="http://localhost:5000/widget.js"
        strategy="afterInteractive"
        data-color="#6366f1"
        data-title="Brockmore Assist"
      />

      {/* Shared Storefront Header */}
      <Header />

      {/* Shared Cart Drawer Slide-out overlay */}
      <CartDrawer />

      {/* Main Page Layout Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </main>

      {/* Shared Footer */}
      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Brockmore Gear. Built for demonstration. Customer support powered by Brockmore Assist.</p>
      </footer>
    </div>
  );
}
