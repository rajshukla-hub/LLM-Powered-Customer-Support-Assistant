(function () {
  // 1. Identify the backend script host to target API requests dynamically
  const scriptTag = document.currentScript;
  const scriptSrc = scriptTag ? scriptTag.src : 'http://localhost:5000/widget.js';
  const API_BASE_URL = new URL(scriptSrc).origin;

  // Retrieve user custom parameters from script attributes
  const primaryColor = scriptTag ? scriptTag.getAttribute('data-color') || '#6366f1' : '#6366f1';
  const widgetPosition = scriptTag ? scriptTag.getAttribute('data-position') || 'right' : 'right';
  const widgetTitle = scriptTag ? scriptTag.getAttribute('data-title') || 'Brockmore Assist' : 'Brockmore Assist';

  // 2. Setup or retrieve chat session ID from localStorage
  let sessionId = localStorage.getItem('brockmore_assist_session');
  if (!sessionId) {
    sessionId = 'session_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('brockmore_assist_session', sessionId);
  }

  // 3. Create Root element to mount Shadow DOM
  const container = document.createElement('div');
  container.id = 'brockmore-assist-root';
  document.body.appendChild(container);
  const shadowRoot = container.attachShadow({ mode: 'open' });

  // 4. Inject styles and markup into Shadow DOM
  const style = document.createElement('style');
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

    :host {
      --primary-color: ${primaryColor};
      --primary-rgb: 99, 102, 241;
      --bg-dark: #0f172a;
      --bg-glass: rgba(15, 23, 42, 0.75);
      --border-color: rgba(255, 255, 255, 0.08);
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: var(--font-family);
    }

    /* Floating Button CSS */
    .chat-trigger {
      position: fixed;
      bottom: 24px;
      ${widgetPosition}: 24px;
      width: 60px;
      height: 60px;
      border-radius: 30px;
      background: linear-gradient(135deg, var(--primary-color) 0%, #4f46e5 100%);
      box-shadow: 0 8px 30px rgba(99, 102, 241, 0.4);
      border: none;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 999999;
    }

    .chat-trigger:hover {
      transform: scale(1.08) rotate(5deg);
      box-shadow: 0 12px 35px rgba(99, 102, 241, 0.5);
    }

    .chat-trigger:active {
      transform: scale(0.95);
    }

    .chat-trigger svg {
      width: 26px;
      height: 26px;
      fill: none;
      stroke: white;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: transform 0.4s;
    }

    .chat-trigger.open svg {
      transform: rotate(90deg);
    }

    /* Chat Window Container */
    .chat-window {
      position: fixed;
      bottom: 100px;
      ${widgetPosition}: 24px;
      width: 380px;
      height: 580px;
      border-radius: 20px;
      background: var(--bg-glass);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--border-color);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      opacity: 0;
      transform: translateY(20px) scale(0.95);
      pointer-events: none;
      transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 999998;
    }

    .chat-window.open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    /* Header CSS */
    .chat-header {
      background: linear-gradient(to right, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
      border-bottom: 1px solid var(--border-color);
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-color) 0%, #4f46e5 100%);
      display: flex;
      justify-content: center;
      align-items: center;
      font-weight: 700;
      color: white;
      font-size: 16px;
      box-shadow: 0 4px 10px rgba(99, 102, 241, 0.2);
    }

    .brand-details {
      display: flex;
      flex-direction: column;
    }

    .brand-name {
      font-size: 15px;
      font-weight: 600;
      color: var(--text-main);
    }

    .brand-status {
      font-size: 11px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: #10b981; /* Green */
      box-shadow: 0 0 8px #10b981;
    }

    .status-dot.escalated {
      background-color: #f59e0b; /* Amber */
      box-shadow: 0 0 8px #f59e0b;
    }

    .close-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-muted);
      transition: color 0.2s;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 4px;
      border-radius: 6px;
    }

    .close-btn:hover {
      color: var(--text-main);
      background-color: rgba(255, 255, 255, 0.05);
    }

    /* Message History CSS */
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    /* Scrollbar */
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    .chat-messages::-webkit-scrollbar-track {
      background: transparent;
    }
    .chat-messages::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 10px;
    }

    .message {
      max-width: 80%;
      padding: 12px 16px;
      border-radius: 16px;
      font-size: 14px;
      line-height: 1.45;
      word-wrap: break-word;
      animation: messagePop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes messagePop {
      from { opacity: 0; transform: translateY(10px) scale(0.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .message.user {
      align-self: flex-end;
      background-color: var(--primary-color);
      color: white;
      border-bottom-right-radius: 4px;
      box-shadow: 0 4px 15px rgba(99, 102, 241, 0.2);
    }

    .message.ai, .message.agent {
      align-self: flex-start;
      background-color: rgba(255, 255, 255, 0.06);
      color: var(--text-main);
      border-bottom-left-radius: 4px;
      border: 1px solid rgba(255, 255, 255, 0.04);
    }

    .message.agent {
      border: 1px solid rgba(245, 158, 11, 0.3); /* Amber accent border for live support agent */
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(245, 158, 11, 0.05) 100%);
    }

    .message-tag {
      font-size: 9px;
      text-transform: uppercase;
      font-weight: 700;
      margin-bottom: 4px;
      letter-spacing: 0.5px;
    }

    .message.agent .message-tag {
      color: #f59e0b;
    }

    .message.ai .message-tag {
      color: var(--primary-color);
    }

    /* Typing Indicator */
    .typing-indicator {
      align-self: flex-start;
      background-color: rgba(255, 255, 255, 0.06);
      padding: 12px 18px;
      border-radius: 16px;
      border-bottom-left-radius: 4px;
      display: none;
      align-items: center;
      gap: 4px;
      border: 1px solid rgba(255, 255, 255, 0.04);
    }

    .typing-dot {
      width: 6px;
      height: 6px;
      background-color: var(--text-muted);
      border-radius: 50%;
      animation: bounce 1.4s infinite ease-in-out both;
    }

    .typing-dot:nth-child(1) { animation-delay: -0.32s; }
    .typing-dot:nth-child(2) { animation-delay: -0.16s; }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }

    /* Notice Banner for Escalated Handoff */
    .status-banner {
      background-color: rgba(245, 158, 11, 0.12);
      border-bottom: 1px solid rgba(245, 158, 11, 0.2);
      padding: 8px 16px;
      font-size: 12px;
      color: #f59e0b;
      text-align: center;
      font-weight: 500;
      display: none;
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    /* Footer / Input Bar CSS */
    .chat-footer {
      padding: 16px 20px;
      border-top: 1px solid var(--border-color);
      display: flex;
      gap: 10px;
      background-color: rgba(15, 23, 42, 0.5);
    }

    .chat-input {
      flex: 1;
      background-color: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 12px 16px;
      color: var(--text-main);
      font-size: 14px;
      outline: none;
      transition: all 0.2s;
    }

    .chat-input:focus {
      border-color: var(--primary-color);
      background-color: rgba(255, 255, 255, 0.08);
      box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.15);
    }

    .chat-input::placeholder {
      color: var(--text-muted);
    }

    .send-btn {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background-color: var(--primary-color);
      border: none;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: all 0.2s;
      box-shadow: 0 4px 10px rgba(99, 102, 241, 0.2);
    }

    .send-btn:hover {
      background-color: #4f46e5;
      transform: translateY(-2px);
    }

    .send-btn:active {
      transform: translateY(0);
    }

    .send-btn svg {
      width: 18px;
      height: 18px;
      fill: none;
      stroke: white;
      stroke-width: 2;
    }

    /* Responsiveness */
    @media (max-width: 480px) {
      .chat-window {
        width: calc(100% - 32px);
        height: calc(100% - 110px);
        bottom: 90px;
        right: 16px;
        left: 16px;
      }
    }
  `;

  // Create Float Trigger Button
  const trigger = document.createElement('button');
  trigger.className = 'chat-trigger';
  trigger.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  `;

  // Create Chat Window
  const chatWindow = document.createElement('div');
  chatWindow.className = 'chat-window';
  chatWindow.innerHTML = `
    <div class="chat-header">
      <div class="brand-info">
        <div class="brand-avatar">B</div>
        <div class="brand-details">
          <div class="brand-name">${widgetTitle}</div>
          <div class="brand-status">
            <span class="status-dot" id="statusDot"></span>
            <span id="statusLabel">Online</span>
          </div>
        </div>
      </div>
      <button class="close-btn" id="closeChat">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="status-banner" id="statusBanner">
      Transferred to human agent. Waiting for assistance...
    </div>
    <div class="chat-messages" id="chatMessages"></div>
    <div class="typing-indicator" id="typingIndicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
    <div class="chat-footer">
      <input type="text" class="chat-input" id="chatInput" placeholder="Type your message..." autocomplete="off">
      <button class="send-btn" id="sendMessage">
        <svg viewBox="0 0 24 24">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
      </button>
    </div>
  `;

  shadowRoot.appendChild(style);
  shadowRoot.appendChild(trigger);
  shadowRoot.appendChild(chatWindow);

  // ----------------------------------------------------
  // INTERACTIVE BEHAVIORS & EVENT HANDLERS
  // ----------------------------------------------------
  const msgContainer = shadowRoot.getElementById('chatMessages');
  const inputField = shadowRoot.getElementById('chatInput');
  const sendBtn = shadowRoot.getElementById('sendMessage');
  const closeBtn = shadowRoot.getElementById('closeChat');
  const typingIndicator = shadowRoot.getElementById('typingIndicator');
  const statusDot = shadowRoot.getElementById('statusDot');
  const statusLabel = shadowRoot.getElementById('statusLabel');
  const statusBanner = shadowRoot.getElementById('statusBanner');

  let pollingInterval = null;
  let isOpen = false;
  let conversationStatus = 'active';
  let messageCount = 0; // Local counter to check if we received updates

  // Toggle Window Open State
  trigger.addEventListener('click', () => {
    isOpen = !isOpen;
    if (isOpen) {
      trigger.classList.add('open');
      chatWindow.classList.add('open');
      inputField.focus();
      loadHistory();
    } else {
      trigger.classList.remove('open');
      chatWindow.classList.remove('open');
    }
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    trigger.classList.remove('open');
    chatWindow.classList.remove('open');
  });

  // Send Message Logic
  async function handleSend() {
    const text = inputField.value.trim();
    if (!text) return;

    inputField.value = '';
    
    // Optimistically render User Message
    appendMessage('user', text);
    scrollToBottom();

    // Show Typing Indicator
    showTyping(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ sessionId, text })
      });

      const data = await response.json();
      showTyping(false);

      if (data.error) {
        appendMessage('ai', `Error: ${data.error}`);
      } else {
        appendMessage('ai', data.reply);
        updateStatus(data.status);
      }
      scrollToBottom();
    } catch (err) {
      showTyping(false);
      appendMessage('ai', "I'm having trouble connecting to Brockmore Assist. Please try again in a moment.");
      scrollToBottom();
    }
  }

  sendBtn.addEventListener('click', handleSend);
  inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  // Append single bubble markup
  function appendMessage(sender, text) {
    const bubble = document.createElement('div');
    bubble.className = `message ${sender}`;
    
    let label = '';
    if (sender === 'ai') label = `<div class="message-tag">Assistant</div>`;
    if (sender === 'agent') label = `<div class="message-tag">Live Agent</div>`;

    bubble.innerHTML = `${label}${escapeHtml(text)}`;
    msgContainer.appendChild(bubble);
  }

  // Load complete session history from backend
  async function loadHistory() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/session/${sessionId}`);
      const data = await res.json();
      
      msgContainer.innerHTML = '';
      
      // If history is empty, show default welcome message
      if (!data.messages || data.messages.length === 0) {
        appendMessage('ai', "Hello! I'm Brockmore Assist. How can I help you today? Ask me about shipping rates, returns, or checking your order status.");
      } else {
        data.messages.forEach(m => {
          appendMessage(m.sender, m.text);
        });
        messageCount = data.messages.length;
      }
      
      updateStatus(data.status);
      scrollToBottom();
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  }

  // Update online status UI & initiate polling if escalated
  function updateStatus(status) {
    conversationStatus = status;
    if (status === 'escalated') {
      statusDot.className = 'status-dot escalated';
      statusLabel.textContent = 'Support Handoff';
      statusBanner.style.display = 'block';
      startPolling();
    } else if (status === 'resolved') {
      statusDot.className = 'status-dot';
      statusLabel.textContent = 'Online';
      statusBanner.style.display = 'none';
      stopPolling();
    } else {
      statusDot.className = 'status-dot';
      statusLabel.textContent = 'Online';
      statusBanner.style.display = 'none';
      stopPolling();
    }
  }

  // Real-time updates check (3-second polling) when escalated
  function startPolling() {
    if (pollingInterval) return;
    pollingInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/chat/session/${sessionId}`);
        const data = await res.json();
        
        // If message list grew, update layout
        if (data.messages && data.messages.length > messageCount) {
          // Re-load messages
          msgContainer.innerHTML = '';
          data.messages.forEach(m => {
            appendMessage(m.sender, m.text);
          });
          messageCount = data.messages.length;
          scrollToBottom();
        }
        
        updateStatus(data.status);
      } catch (err) {
        console.error('Error polling chat status:', err);
      }
    }, 3000);
  }

  function stopPolling() {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      pollingInterval = null;
    }
  }

  function showTyping(show) {
    typingIndicator.style.display = show ? 'flex' : 'none';
  }

  // Auto-scroll to bottom of conversation
  function scrollToBottom() {
    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Initial load
  loadHistory();
})();
