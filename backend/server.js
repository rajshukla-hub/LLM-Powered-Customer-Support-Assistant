import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Groq } from 'groq-sdk';
import { getFaqs, saveFaq, deleteFaq, getChats, getChatSession, saveChatSession } from './db.js';
import { findMatchingFaqs } from './faq-search.js';
import { chatRateLimiter, apiRateLimiter } from './rate-limiter.js';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static widget file
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Groq SDK if API key is provided
let groq = null;
if (process.env.GROQ_API_KEY) {
  try {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    console.log('Groq SDK initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize Groq SDK:', err.message);
  }
} else {
  console.warn('WARNING: GROQ_API_KEY environment variable is missing. The server will run in MOCK mode for chatbot responses.');
}

// ----------------------------------------------------
// CUSTOMER CHAT ENDPOINTS
// ----------------------------------------------------

// Retrieve chat session history and status
app.get('/api/chat/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await getChatSession(sessionId);
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Post a message in the chat
app.post('/api/chat', chatRateLimiter, async (req, res) => {
  try {
    const { sessionId, text } = req.body;
    if (!sessionId || !text) {
      return res.status(400).json({ error: 'sessionId and text are required.' });
    }

    const session = await getChatSession(sessionId);

    // Add user message to session history
    const userMessage = {
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };
    session.messages.push(userMessage);

    // If chat is already escalated, the AI does not respond.
    if (session.status === 'escalated') {
      await saveChatSession(session);
      return res.json({
        reply: "We have transferred this conversation to a human support agent. Please wait for their assistance.",
        status: 'escalated'
      });
    }

    // Retrieve FAQs and search for relevance
    const faqs = await getFaqs();
    const matchedFaqs = findMatchingFaqs(text, faqs);
    
    // Format FAQ context
    let faqContext = 'No relevant FAQs found.';
    if (matchedFaqs.length > 0) {
      faqContext = matchedFaqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
    }

    // Build system prompt for LLM
    const systemPrompt = `You are "Brockmore Assist", the premium AI customer support specialist for "Brockmore Gear", an e-commerce brand selling high-end tech accessories, minimalist apparel, and everyday carry items.

Your tone: Professional, warm, concise, and helpful. Always maintain a premium brand image.

Knowledge Base Context (FAQs):
${faqContext}

Rules for answering:
1. Try to answer the customer's question using ONLY the FAQ details provided above. If the details do not address the query, escalate.
2. Do not make up any policies, order details, or customer information.
3. If the answer cannot be found in the FAQ context, OR if the customer explicitly asks to talk to a human, a manager, or support agent, you MUST respond by starting your message with the exact tag "[ESCALATE]". After the tag, write a polite message informing the customer that you are transferring their query to a human agent, and that they should wait for a response.
4. Keep your answers brief (under 3 sentences) unless more details are required. Do not mention "provided FAQs" or "context" to the customer. Just state the facts.`;

    let replyText = "";

    if (groq) {
      // Build LLM message history
      // We will feed the last 6 messages for context
      const chatContextMessages = session.messages.slice(-6).map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          ...chatContextMessages
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.2,
        max_tokens: 256
      });

      replyText = chatCompletion.choices[0]?.message?.content || "";
    } else {
      // Mock / fallback answers for local development without Groq key
      const lowerText = text.toLowerCase();
      if (lowerText.includes('human') || lowerText.includes('agent') || lowerText.includes('manager') || lowerText.includes('person')) {
        replyText = "[ESCALATE] I am transferring you to a human agent who can help you with your inquiry. Please stand by.";
      } else if (matchedFaqs.length > 0) {
        replyText = `${matchedFaqs[0].answer} (Developer Notice: Running in Mock Mode. Please add GROQ_API_KEY to configure Llama)`;
      } else {
        replyText = "[ESCALATE] I'm sorry, I don't have information on that topic in my knowledge base. Let me transfer you to a human agent for assistance.";
      }
    }

    // Process escalation tag
    let escalated = false;
    if (replyText.startsWith('[ESCALATE]')) {
      escalated = true;
      replyText = replyText.replace('[ESCALATE]', '').trim();
      session.status = 'escalated';
    }

    // Add AI message to session history
    const aiMessage = {
      sender: 'ai',
      text: replyText,
      timestamp: new Date().toISOString()
    };
    session.messages.push(aiMessage);

    await saveChatSession(session);

    res.json({
      reply: replyText,
      status: session.status
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// ADMIN DASHBOARD ENDPOINTS
// ----------------------------------------------------

// Get all FAQs
app.get('/api/admin/faqs', apiRateLimiter, async (req, res) => {
  try {
    const faqs = await getFaqs();
    res.json(faqs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create/Update an FAQ
app.post('/api/admin/faqs', apiRateLimiter, async (req, res) => {
  try {
    const { id, question, answer, category } = req.body;
    if (!question || !answer || !category) {
      return res.status(400).json({ error: 'question, answer, and category are required.' });
    }
    const faqId = id || `faq_${Date.now()}`;
    const newFaq = await saveFaq({ id: faqId, question, answer, category });
    res.json(newFaq);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete an FAQ
app.delete('/api/admin/faqs/:id', apiRateLimiter, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteFaq(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all chat sessions
app.get('/api/admin/chats', apiRateLimiter, async (req, res) => {
  try {
    const chats = await getChats();
    // Sort chats by lastActive date descending
    chats.sort((a, b) => new Date(b.lastActive) - new Date(a.lastActive));
    res.json(chats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send an admin message to a customer session
app.post('/api/admin/chats/:id/message', apiRateLimiter, async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const session = await getChatSession(id);
    const adminMessage = {
      sender: 'agent',
      text,
      timestamp: new Date().toISOString()
    };
    session.messages.push(adminMessage);
    
    // Automatically keep it in 'escalated' mode or keep status active as an active support dialogue
    await saveChatSession(session);
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update chat session status (e.g. resolve it)
app.put('/api/admin/chats/:id/status', apiRateLimiter, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'active' | 'escalated' | 'resolved'
    
    if (!['active', 'escalated', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const session = await getChatSession(id);
    session.status = status;
    
    // If resolving, append an automated closure message to clear context
    if (status === 'resolved') {
      session.messages.push({
        sender: 'ai',
        text: 'This chat has been marked as resolved. If you need any more help, feel free to start typing again!',
        timestamp: new Date().toISOString()
      });
    }

    await saveChatSession(session);
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Brockmore Assist backend server running on port ${PORT}`);
});
