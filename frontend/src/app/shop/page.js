"use client";

import { useState } from 'react';
import Layout from '../../components/Layout';
import { useCart } from '../../context/CartContext';
import styles from '../../styles/shop.module.css';
import demoStyles from '../../styles/demo.module.css';

const PRODUCTS = [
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
  },
  {
    id: 'sling',
    name: 'Aero Sling Bag',
    price: 4499,
    desc: 'Compact body sling with quick-release aluminum buckle and waterproof zippers.',
    category: 'EDC',
    icon: 'sling'
  },
  {
    id: 'hoodie',
    name: 'Minimalist Tech Hoodie',
    price: 6999,
    desc: 'Heavyweight double-knit cotton hoodie with zippered security pockets and water-repellent coating.',
    category: 'Apparel',
    icon: 'hoodie'
  },
  {
    id: 'smart-key',
    name: 'Smart Carbon Key Organizer',
    price: 1999,
    desc: 'Compact key organizer holding up to 8 keys with built-in locator tracker.',
    category: 'Tech',
    icon: 'wallet'
  }
];

export default function Shop() {
  const { addToCart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  const filteredProducts = PRODUCTS.filter(prod => {
    const matchesSearch = prod.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          prod.desc.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return 0; // default order
  });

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
          </>
        );
      case 'sling':
        return (
          <>
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </>
        );
      case 'hoodie':
        return (
          <>
            <path d="M20.38 3.46L16 2.14 11.62 3.46C10.62 3.76 10 4.7 10 5.75V12c0 2.21 1.79 4 4 4s4-1.79 4-4V5.75c0-1.05-.62-1.99-1.62-2.29z"></path>
            <path d="M4 8v11a2 2 0 0 0 2 2h4"></path>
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
      <svg className={demoStyles.cardIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        {getProductIcon(prod.icon)}
      </svg>
    );
  };

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>All Gear</h1>
          <p className={styles.subtitle}>Browse our complete collection of functional EDC and smart accessories.</p>
        </div>

        {/* Filter and Search Controls */}
        <div className={styles.controlsBar}>
          <div className={styles.searchBox}>
            <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text" 
              className={styles.searchInput} 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className={styles.filterGroup}>
            {['All', 'EDC', 'Tech', 'Apparel'].map((cat) => (
              <button 
                key={cat} 
                className={`${styles.categoryBtn} ${selectedCategory === cat ? styles.activeCategory : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div>
            <select 
              className={styles.sortSelect} 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Sort by: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className={styles.noResults}>
            <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
            <span>No products matched your search settings.</span>
          </div>
        ) : (
          <div className={demoStyles.grid}>
            {filteredProducts.map((prod) => (
              <div key={prod.id} className={demoStyles.card}>
                <div className={demoStyles.imgPlaceholder}>
                  {getProductImage(prod)}
                </div>
                <div className={demoStyles.cardBody}>
                  <h3 className={demoStyles.productName}>{prod.name}</h3>
                  <p className={demoStyles.productDesc}>{prod.desc}</p>
                  <div className={demoStyles.cardFooter}>
                    <span className={demoStyles.price}>₹{prod.price.toLocaleString('en-IN')}</span>
                    <button className={demoStyles.buyBtn} onClick={() => addToCart(prod)}>
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
