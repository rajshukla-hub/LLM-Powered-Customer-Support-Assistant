"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import styles from '../../styles/admin.module.css';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' | 'faqs'
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [adminReply, setAdminReply] = useState('');
  
  // FAQ state
  const [faqs, setFaqs] = useState([]);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [currentFaq, setCurrentFaq] = useState({ id: '', question: '', answer: '', category: 'General' });

  const messagesEndRef = useRef(null);

  // 1. Fetch Conversations and FAQs
  const fetchChats = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/chats');
      const data = await res.json();
      setChats(data);
    } catch (err) {
      console.error('Error fetching chats:', err);
    }
  };

  const fetchFaqs = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/faqs');
      const data = await res.json();
      setFaqs(data);
    } catch (err) {
      console.error('Error fetching FAQs:', err);
    }
  };

  // Poll chats list every 3 seconds for new messages or escalations
  useEffect(() => {
    fetchChats();
    fetchFaqs();
    const interval = setInterval(fetchChats, 3000);
    return () => clearInterval(interval);
  }, []);

  // Scroll active chat transcript to bottom
  const selectedChat = chats.find(c => c.sessionId === selectedChatId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages?.length]);

  // 2. Chat Interaction Handlers
  const handleSendAdminReply = async () => {
    if (!adminReply.trim() || !selectedChatId) return;

    try {
      const res = await fetch(`http://localhost:5000/api/admin/chats/${selectedChatId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: adminReply })
      });
      if (res.ok) {
        setAdminReply('');
        fetchChats();
      }
    } catch (err) {
      console.error('Error sending admin response:', err);
    }
  };

  const handleResolveChat = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/chats/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' })
      });
      if (res.ok) {
        fetchChats();
      }
    } catch (err) {
      console.error('Error resolving conversation:', err);
    }
  };

  // 3. FAQ CRUD Operations Handlers
  const handleOpenFaqModal = (faq = null) => {
    if (faq) {
      setCurrentFaq({ id: faq.id, question: faq.question, answer: faq.answer, category: faq.category });
    } else {
      setCurrentFaq({ id: '', question: '', answer: '', category: 'General' });
    }
    setIsFaqModalOpen(true);
  };

  const handleSaveFaq = async () => {
    if (!currentFaq.question || !currentFaq.answer || !currentFaq.category) {
      alert('All fields are required.');
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/admin/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentFaq)
      });
      if (res.ok) {
        setIsFaqModalOpen(false);
        fetchFaqs();
      }
    } catch (err) {
      console.error('Error saving FAQ:', err);
    }
  };

  const handleDeleteFaq = async (id) => {
    if (!confirm('Are you sure you want to delete this FAQ entry?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/faqs/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchFaqs();
      }
    } catch (err) {
      console.error('Error deleting FAQ:', err);
    }
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={styles.container}>
      {/* Top Navbar */}
      <header className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.logoText}>
            Brockmore Assist <span>Admin Panel</span>
          </div>
        </div>
        <div className={styles.navTabs}>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'chats' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('chats')}
          >
            Conversations 
            {chats.filter(c => c.status === 'escalated').length > 0 && (
              <span className={styles.badgeEscalated} style={{ padding: '2px 6px', borderRadius: '10px', fontSize: '9px' }}>
                {chats.filter(c => c.status === 'escalated').length} NEW
              </span>
            )}
          </button>
          <button 
            className={`${styles.tabBtn} ${activeTab === 'faqs' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('faqs')}
          >
            FAQ Knowledge Base
          </button>
        </div>
        <div>
          <Link href="/" className={styles.viewStoreBtn}>
            View Storefront
          </Link>
        </div>
      </header>

      {/* Main Panel Area */}
      <div className={styles.workspace}>
        {activeTab === 'chats' ? (
          <>
            {/* Chats Sidebar */}
            <div className={styles.chatList}>
              <div className={styles.listHeader}>
                <h2>Customer Threads</h2>
                <span className={styles.chatCount}>{chats.length} active</span>
              </div>
              <div className={styles.sessionsScroll}>
                {chats.length === 0 ? (
                  <div className={styles.emptyChats}>No active chat history found.</div>
                ) : (
                  chats.map((c) => (
                    <div 
                      key={c.sessionId} 
                      className={`${styles.sessionCard} ${selectedChatId === c.sessionId ? styles.activeSession : ''}`}
                      onClick={() => setSelectedChatId(c.sessionId)}
                    >
                      <div className={styles.sessionMeta}>
                        <span className={styles.sessionId}>{c.sessionId}</span>
                        <span className={styles.time}>{formatTime(c.lastActive)}</span>
                      </div>
                      <span className={styles.lastMsg}>
                        {c.messages.length > 0 ? c.messages[c.messages.length - 1].text : 'No messages'}
                      </span>
                      <div>
                        {c.status === 'escalated' && <span className={`${styles.badge} ${styles.badgeEscalated}`}>Escalated</span>}
                        {c.status === 'active' && <span className={`${styles.badge} ${styles.badgeActive}`}>Active</span>}
                        {c.status === 'resolved' && <span className={`${styles.badge} ${styles.badgeResolved}`}>Resolved</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Conversation Focus Panel */}
            <div className={styles.chatDetail}>
              {selectedChat ? (
                <>
                  <div className={styles.chatTitleBar}>
                    <div className={styles.chatInfo}>
                      <span className={styles.chatId}>Session: {selectedChat.sessionId}</span>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {selectedChat.status === 'escalated' && <span className={`${styles.badge} ${styles.badgeEscalated}`}>Needs Human Agent Handoff</span>}
                        {selectedChat.status === 'active' && <span className={`${styles.badge} ${styles.badgeActive}`}>Handled by AI Agent</span>}
                        {selectedChat.status === 'resolved' && <span className={`${styles.badge} ${styles.badgeResolved}`}>Closed / Resolved</span>}
                      </div>
                    </div>
                    <div className={styles.chatActions}>
                      {selectedChat.status !== 'resolved' && (
                        <button className={styles.resolveBtn} onClick={() => handleResolveChat(selectedChat.sessionId)}>
                          Mark as Resolved
                        </button>
                      )}
                    </div>
                  </div>

                  {selectedChat.status === 'escalated' && (
                    <div className={styles.escalationAlert}>
                      ⚠️ Escalated conversation: The AI has flagged this thread. Please reply below to take over as a human agent.
                    </div>
                  )}

                  {/* Transcript Scroll */}
                  <div className={styles.messagesPanel}>
                    {selectedChat.messages.map((m, idx) => (
                      <div 
                        key={idx} 
                        className={`${styles.message} ${
                          m.sender === 'user' ? styles.msgUser : m.sender === 'ai' ? styles.msgAi : styles.msgAgent
                        }`}
                      >
                        <div className={styles.msgMeta}>
                          {m.sender === 'user' ? 'Customer' : m.sender === 'ai' ? 'AI Assistant' : 'Live Agent'}
                        </div>
                        <div>{m.text}</div>
                        <span className={styles.msgTime}>{formatTime(m.timestamp)}</span>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Admin Text Input Bar */}
                  <div className={styles.adminInputBar}>
                    <input 
                      type="text" 
                      className={styles.adminInput} 
                      placeholder={selectedChat.status === 'resolved' ? 'This conversation is resolved.' : 'Type your message to take over...'}
                      value={adminReply}
                      onChange={(e) => setAdminReply(e.target.value)}
                      onKeyPress={(e) => { if (e.key === 'Enter') handleSendAdminReply(); }}
                      disabled={selectedChat.status === 'resolved'}
                    />
                    <button 
                      className={styles.sendBtn} 
                      onClick={handleSendAdminReply}
                      disabled={selectedChat.status === 'resolved'}
                    >
                      Send Reply
                    </button>
                  </div>
                </>
              ) : (
                <div className={styles.noSelectedChat}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                  <span>Select a conversation from the sidebar to inspect logs and reply.</span>
                </div>
              )}
            </div>
          </>
        ) : (
          /* FAQ KNOWLEDGE BASE MANAGER TABS */
          <div className={styles.faqView}>
            <div className={styles.sectionHeader}>
              <h1>FAQ Knowledge Base</h1>
              <button className={styles.addFaqBtn} onClick={() => handleOpenFaqModal()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Add FAQ Entry
              </button>
            </div>

            <div className={styles.faqList}>
              {faqs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No FAQ entries registered in the knowledge base.</p>
              ) : (
                faqs.map((faq) => (
                  <div key={faq.id} className={styles.faqCard}>
                    <div className={styles.faqContent}>
                      <span className={styles.faqCat}>{faq.category}</span>
                      <h3 className={styles.faqQ}>Q: {faq.question}</h3>
                      <p className={styles.faqA}>A: {faq.answer}</p>
                    </div>
                    <div className={styles.faqActions}>
                      <button className={styles.editBtn} onClick={() => handleOpenFaqModal(faq)}>Edit</button>
                      <button className={styles.deleteBtn} onClick={() => handleDeleteFaq(faq.id)}>Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit FAQ Modal */}
      {isFaqModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>{currentFaq.id ? 'Edit FAQ Entry' : 'Create FAQ Entry'}</h2>
              <button className={styles.closeModalBtn} onClick={() => setIsFaqModalOpen(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label>Category</label>
                <input 
                  type="text" 
                  className={styles.formInput} 
                  placeholder="e.g. Shipping, Returns, Payments" 
                  value={currentFaq.category}
                  onChange={(e) => setCurrentFaq({ ...currentFaq, category: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Question</label>
                <input 
                  type="text" 
                  className={styles.formInput} 
                  placeholder="Type customer question here..."
                  value={currentFaq.question}
                  onChange={(e) => setCurrentFaq({ ...currentFaq, question: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Answer Content</label>
                <textarea 
                  className={styles.formTextArea} 
                  placeholder="Provide precise response details here..."
                  value={currentFaq.answer}
                  onChange={(e) => setCurrentFaq({ ...currentFaq, answer: e.target.value })}
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.cancelBtn} onClick={() => setIsFaqModalOpen(false)}>Cancel</button>
              <button className={styles.saveBtn} onClick={handleSaveFaq}>Save Entry</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
