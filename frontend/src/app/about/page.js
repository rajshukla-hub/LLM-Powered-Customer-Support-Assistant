"use client";

import Layout from '../../components/Layout';
import styles from '../../styles/demo.module.css';

export default function About() {
  return (
    <Layout>
      <div style={{ padding: '60px 8% 100px 8%', display: 'flex', flexDirection: 'column', gap: '50px' }}>
        
        {/* Title Section */}
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
          <span style={{ 
            color: 'var(--primary)', 
            fontSize: '11px', 
            fontWeight: '800', 
            textTransform: 'uppercase', 
            letterSpacing: '2px',
            background: 'rgba(99, 102, 241, 0.12)',
            padding: '4px 12px',
            borderRadius: '20px',
            display: 'inline-block',
            marginBottom: '15px'
          }}>
            Our Story
          </span>
          <h1 style={{ fontSize: '38px', fontWeight: '800', marginBottom: '20px' }}>
            Minimalist Everyday Carry, Reimagined.
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            Brockmore Gear was born out of a simple frustration: everyday items are either overloaded with unnecessary features or break after a few months. We design smart, resilient, and beautiful everyday carry (EDC) accessories for modern professionals.
          </p>
        </div>

        {/* Brand Values Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
          <div className={styles.card} style={{ padding: '30px' }}>
            <div style={{ color: 'var(--primary)', marginBottom: '15px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
              </svg>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px' }}>Aerospace Grade Materials</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              We source carbon fiber, titanium alloys, and water-repellent heavyweight fabrics to make sure every wallet, bag, and organizer handles anything you throw at it.
            </p>
          </div>

          <div className={styles.card} style={{ padding: '30px' }}>
            <div style={{ color: 'var(--accent)', marginBottom: '15px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px' }}>Eco-Conscious Design</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              All logistics are carbon offset. We construct packaging out of 100% recycled materials and design modular gear with user-replaceable parts to extend product lifetimes.
            </p>
          </div>

          <div className={styles.card} style={{ padding: '30px' }}>
            <div style={{ color: 'var(--success)', marginBottom: '15px' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px' }}>Premium AI Support Handoff</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              We support our premium gear with a premium care system: <strong>Brockmore Assist</strong>. Instantly get shipping or return details, or request a live support agent to chat in real-time.
            </p>
          </div>
        </div>

        {/* Detailed Support Flow Highlight */}
        <div className={styles.card} style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          padding: '40px', 
          gap: '20px', 
          alignItems: 'center', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.7) 100%)',
          border: '1px solid rgba(99, 102, 241, 0.2)'
        }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700' }}>Zero Friction Support with Brockmore Assist</h2>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '600px', lineHeight: '1.6' }}>
            We believe customer care should be instant, simple, and direct. When you open our chatbot widget in the bottom-right corner, our local NLP model matches questions to our shipping, returns, and order records. If a query is custom, it instantly notifies our support dashboard, routing you directly to a human agent without frustrating phone loops.
          </p>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '10px' }}>
            <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              ⚡ Sub-second response
            </span>
            <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              👥 Seamless Human Handoff
            </span>
            <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              📦 Self-service tracking lookup
            </span>
          </div>
        </div>

      </div>
    </Layout>
  );
}
