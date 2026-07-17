"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../context/CartContext';
import styles from '../styles/demo.module.css';

export default function Header() {
  const pathname = usePathname();
  const { cartCount, setIsCartOpen } = useCart();

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        <div className={styles.logoIcon}></div>
        BROCKMORE GEAR
      </Link>
      <nav>
        <ul className={styles.nav}>
          <li>
            <Link href="/shop" className={`${styles.navLink} ${pathname === '/shop' ? styles.activeNavLink : ''}`}>
              Shop
            </Link>
          </li>
          <li>
            <Link href="/new-arrivals" className={`${styles.navLink} ${pathname === '/new-arrivals' ? styles.activeNavLink : ''}`}>
              New Arrivals
            </Link>
          </li>
          <li>
            <Link href="/about" className={`${styles.navLink} ${pathname === '/about' ? styles.activeNavLink : ''}`}>
              About
            </Link>
          </li>
          <li>
            <Link href="/admin" className={styles.adminBtn}>
              Admin Portal
            </Link>
          </li>
        </ul>
      </nav>
      <div className={styles.cartArea}>
        <button className={styles.cartBtn} onClick={() => setIsCartOpen(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}
