"use client";

import Layout from '../../components/Layout';
import { useCart } from '../../context/CartContext';
import styles from '../../styles/demo.module.css';

const NEW_PRODUCTS = [
  {
    id: 'sling',
    name: 'Aero Sling Bag',
    price: 4499,
    desc: 'Compact everyday carry body sling with a quick-release aerospace aluminum buckle and custom waterproof zipper tracks.',
    category: 'EDC',
    icon: 'sling',
    releaseDate: 'July 2026'
  },
  {
    id: 'hoodie',
    name: 'Minimalist Tech Hoodie',
    price: 6999,
    desc: 'Heavyweight double-knit combed cotton hoodie featuring hidden side zip pockets, structured hood draft, and water-repellent coating.',
    category: 'Apparel',
    icon: 'hoodie',
    releaseDate: 'June 2026'
  },
  {
    id: 'smart-key',
    name: 'Smart Carbon Key Organizer',
    price: 1999,
    desc: 'Lightweight carbon-fiber key organizer holding up to 8 keys with built-in locator tracker. Fits keys without ring bulk.',
    category: 'Tech',
    icon: 'wallet',
    releaseDate: 'May 2026'
  }
];

export default function NewArrivals() {
  const { addToCart } = useCart();

  const getProductIcon = (iconName) => {
    switch (iconName) {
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
      case 'wallet':
        return (
          <>
            <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="2" y1="10" x2="22" y2="10"></line>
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
      <div style={{ padding: '40px 8% 80px 8%', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ 
            color: 'var(--accent)', 
            fontSize: '11px', 
            fontWeight: '800', 
            textTransform: 'uppercase', 
            letterSpacing: '2px',
            background: 'rgba(168, 85, 247, 0.12)',
            padding: '4px 12px',
            borderRadius: '20px',
            display: 'inline-block',
            marginBottom: '15px'
          }}>
            New Drops
          </span>
          <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>New Arrivals</h1>
          <p style={{ fontSize: '15px', color: 'var(--text-muted)' }}>
            Fresh drops straight from the development labs. Grab them before they sell out.
          </p>
        </div>

        <div className={styles.grid}>
          {NEW_PRODUCTS.map((prod) => (
            <div key={prod.id} className={styles.card} style={{ position: 'relative' }}>
              {/* Highlight Tag */}
              <span style={{
                position: 'absolute',
                top: '15px',
                left: '15px',
                zIndex: '2',
                backgroundColor: 'var(--primary)',
                color: 'white',
                fontSize: '10px',
                fontWeight: '700',
                textTransform: 'uppercase',
                padding: '4px 8px',
                borderRadius: '4px',
                boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)'
              }}>
                Released {prod.releaseDate}
              </span>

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
      </div>
    </Layout>
  );
}
