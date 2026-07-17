"use client";

import { useState } from 'react';
import { useCart } from '../context/CartContext';
import styles from '../styles/cart.module.css';

export default function CartDrawer() {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartSubtotal
  } = useCart();

  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  if (!isCartOpen) return null;

  // Shipping logic: Free shipping threshold is ₹1500, otherwise ₹99
  const shippingFee = cartSubtotal >= 1500 ? 0 : (cartSubtotal > 0 ? 99 : 0);
  const totalAmount = cartSubtotal + shippingFee;

  const handleCheckout = () => {
    // Generate a random BM-XXXX order number
    const num = 'BM-' + Math.floor(1000 + Math.random() * 9000);
    setOrderNumber(num);
    setCheckoutSuccess(true);
    clearCart();
  };

  const closeSuccess = () => {
    setCheckoutSuccess(false);
    setIsCartOpen(false);
  };

  const getProductIcon = (iconName) => {
    switch (iconName) {
      case 'backpack':
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          </svg>
        );
      case 'wallet':
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="2" y1="10" x2="22" y2="10"></line>
          </svg>
        );
      case 'bottle':
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
        );
      case 'organizer':
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="9" y1="3" x2="9" y2="21"></line>
            <line x1="15" y1="3" x2="15" y2="21"></line>
          </svg>
        );
      case 'sling':
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
        );
      case 'hoodie':
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M20.38 3.46L16 2.14 11.62 3.46C10.62 3.76 10 4.7 10 5.75V12c0 2.21 1.79 4 4 4s4-1.79 4-4V5.75c0-1.05-.62-1.99-1.62-2.29z"></path>
            <path d="M4 8v11a2 2 0 0 0 2 2h4"></path>
          </svg>
        );
      default:
        return (
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"></circle>
          </svg>
        );
    }
  };

  return (
    <>
      <div className={styles.overlay} onClick={() => setIsCartOpen(false)}>
        <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
          
          {/* Drawer Header */}
          <div className={styles.header}>
            <h2>Shopping Cart</h2>
            <button className={styles.closeBtn} onClick={() => setIsCartOpen(false)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Drawer Body / Items List */}
          <div className={styles.itemsList}>
            {cartItems.length === 0 ? (
              <div className={styles.emptyCart}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <span>Your cart is empty</span>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item.id} className={item.id === 'special-gift' ? `${styles.itemCard} ${styles.giftCard}` : styles.itemCard}>
                  <div className={styles.itemIcon}>
                    {getProductIcon(item.icon)}
                  </div>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemPrice}>₹{item.price.toLocaleString('en-IN')}</span>
                    <div className={styles.quantityControl}>
                      <button className={styles.qtyBtn} onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <span className={styles.qtyVal}>{item.quantity}</span>
                      <button className={styles.qtyBtn} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer / Subtotal Area */}
          {cartItems.length > 0 && (
            <div className={styles.footer}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Total</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <button className={styles.checkoutBtn} onClick={handleCheckout}>
                Proceed to Checkout
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Checkout Success Modal */}
      {checkoutSuccess && (
        <div className={styles.successOverlay}>
          <div className={styles.successModal}>
            <div className={styles.successIcon}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h3 className={styles.successTitle}>Order Placed Successfully!</h3>
            <p className={styles.successText}>
              Thank you for shopping with Brockmore Gear. Your order has been registered in our system. You can test your order status with our assistant.
            </p>
            <div className={styles.orderNumBox}>
              Order Number: {orderNumber}
            </div>
            <p className={styles.successText} style={{ fontSize: '11px', marginTop: '-10px' }}>
              💡 Copy this order number and ask <strong>Brockmore Assist</strong> (bottom-right) about it!
            </p>
            <button className={styles.closeSuccessBtn} onClick={closeSuccess}>
              Close & Return
            </button>
          </div>
        </div>
      )}
    </>
  );
}
