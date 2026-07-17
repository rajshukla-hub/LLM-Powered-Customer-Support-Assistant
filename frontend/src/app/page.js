"use client";

import Layout from '../components/Layout';
import { useCart } from '../context/CartContext';
import styles from '../styles/demo.module.css';

const FEATURED_PRODUCTS = [
  {
    id: 'backpack',
    name: 'Minimalist Aero Backpack',
    price: 9999,
    desc: 'Waterproof tactical grade pack with hidden laptop sleeve and sleek magnetic compartments.',
    category: 'EDC',
    icon: 'backpack'
  },
  {
    id: 'wallet',
    name: 'Carbon Ridge Wallet',
    price: 5999,
    desc: 'RFID-blocking aerospace titanium design holding up to 12 cards. Ultra-slim profile.',
    category: 'EDC',
    icon: 'wallet'
  },
  {
    id: 'bottle',
    name: 'AeroTek Smart Bottle',
    price: 3999,
    desc: 'Self-purifying UV-C insulated bottle keeping drinks ice cold for 24 hours.',
    category: 'Tech',
    icon: 'bottle'
  },
  {
    id: 'organizer',
    name: 'Modular Tech Organizer',
    price: 2499,
    desc: 'Canvas zip-around organizer with elastic loops and mesh pouches for all your cables.',
    category: 'Tech',
    icon: 'organizer'
  }
];

export default function Storefront() {
  const { addToCart } = useCart();

  const getProductIcon = (iconName) => {
    switch (iconName) {
      case 'backpack':
        return (
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
        );
      case 'wallet':
        return (
          <>
            <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="2" y1="10" x2="22" y2="10"></line>
          </>
        );
      case 'bottle':
        return (
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        );
      case 'organizer':
        return (
          <>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="9" y1="3" x2="9" y2="21"></line>
            <line x1="15" y1="3" x2="15" y2="21"></line>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="3" y1="15" x2="21" y2="15"></line>
          </>
        );
      default:
        return <circle cx="12" cy="12" r="10"></circle>;
    }
  };

  const getProductImage = (prod) => {
    const availableImages = ['backpack', 'wallet', 'bottle', 'organizer', 'sling', 'hoodie'];
    if (availableImages.includes(prod.icon)) {
      return <img src={`/images/${prod.icon}.png`} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
    }
    return (
      <svg className={styles.cardIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        {getProductIcon(prod.icon)}
      </svg>
    );
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className={styles.hero}>
        <span className={styles.heroTag}>Premium Everyday Gear</span>
        <h1 className={styles.heroTitle}>
          Minimalist Everyday Carry. Engineered to Last.
        </h1>
        <p className={styles.heroSubtitle}>
          Engineered for creators, developers, and pioneers. Curated tech accessories and apparel designed for the modern lifestyle.
        </p>
        <button className={styles.heroCta} onClick={() => addToCart(FEATURED_PRODUCTS[0])}>
          Shop Backpack Now
        </button>
      </section>

      {/* Demo Instructions Checklist */}
      <section className={styles.instructions}>
        <div className={styles.instructionsTitle}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          How to Test Brockmore Assist Chatbot
        </div>
        <div className={styles.instructionsList}>
          <div className={styles.instructionStep}>
            <span className={styles.stepNum}>Step 1</span>
            <p className={styles.stepText}>Click the floating indigo chat bubble in the bottom right corner to open Brockmore Assist.</p>
          </div>
          <div className={styles.instructionStep}>
            <span className={styles.stepNum}>Step 2</span>
            <p className={styles.stepText}>Ask FAQ questions like <strong>"What is your return policy?"</strong> or <strong>"How can I track my order?"</strong>.</p>
          </div>
          <div className={styles.instructionStep}>
            <span className={styles.stepNum}>Step 3</span>
            <p className={styles.stepText}>Add items to the cart, checkout to generate an Order ID, and ask the chatbot to track it.</p>
          </div>
          <div className={styles.instructionStep}>
            <span className={styles.stepNum}>Step 4</span>
            <p className={styles.stepText}>Click <strong>Admin Portal</strong> at the top right to take over the chat as a human live agent!</p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className={styles.productsSection}>
        <h2 className={styles.sectionTitle}>Featured Carry</h2>
        <div className={styles.grid}>
          {FEATURED_PRODUCTS.map((prod) => (
            <div key={prod.id} className={styles.card}>
              <div className={styles.imgPlaceholder}>
                {getProductImage(prod)}
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.productName}>{prod.name}</h3>
                <p className={styles.productDesc}>{prod.desc}</p>
                <div className={styles.cardFooter}>
                  <span className={styles.price}>₹{prod.price.toLocaleString('en-IN')}</span>
                  <button className={styles.buyBtn} onClick={() => addToCart(prod)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
