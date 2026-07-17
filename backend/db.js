import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

const DEFAULT_FAQS = [
  {
    id: "faq_1",
    question: "What are your shipping rates and times?",
    answer: "We offer standard shipping (3-5 business days) for ₹99, and express shipping (1-2 business days) for ₹299. Orders over ₹1,500 qualify for free standard shipping!",
    category: "Shipping"
  },
  {
    id: "faq_2",
    question: "What is your return policy?",
    answer: "You can return any unused item in its original packaging within 30 days of purchase for a full refund. Shipping fees are non-refundable. Returns are free for all domestic orders.",
    category: "Returns"
  },
  {
    id: "faq_3",
    question: "How can I check my order status?",
    answer: "Once your order ships, we send a confirmation email with a tracking number. You can check your order status on our tracking page by entering your order number and email address.",
    category: "Orders"
  },
  {
    id: "faq_4",
    question: "Do you ship internationally?",
    answer: "Yes, we ship to over 50 countries! International shipping options and fees are calculated at checkout based on your location. Delivery typically takes 7-14 business days.",
    category: "Shipping"
  },
  {
    id: "faq_5",
    question: "Can I modify or cancel my order after it has been placed?",
    answer: "Orders are processed quickly to ensure fast delivery. If you need to make changes or cancel, please contact support within 30 minutes of placing your order, and we will do our best to help.",
    category: "Orders"
  }
];

let dbPromise = null;

async function initDb() {
  try {
    await fs.access(DB_PATH);
  } catch {
    // File doesn't exist, create it with defaults
    const initialData = {
      faqs: DEFAULT_FAQS,
      chats: []
    };
    await fs.writeFile(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Queue sequential reads/writes to avoid corruption
async function getDb() {
  if (!dbPromise) {
    dbPromise = initDb();
  }
  await dbPromise;
  const data = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

async function saveDb(data) {
  if (!dbPromise) {
    dbPromise = initDb();
  }
  await dbPromise;
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getFaqs() {
  const db = await getDb();
  return db.faqs || [];
}

export async function saveFaq(faq) {
  const db = await getDb();
  const index = db.faqs.findIndex(f => f.id === faq.id);
  if (index !== -1) {
    db.faqs[index] = faq;
  } else {
    db.faqs.push(faq);
  }
  await saveDb(db);
  return faq;
}

export async function deleteFaq(id) {
  const db = await getDb();
  db.faqs = db.faqs.filter(f => f.id !== id);
  await saveDb(db);
}

export async function getChats() {
  const db = await getDb();
  return db.chats || [];
}

export async function getChatSession(sessionId) {
  const db = await getDb();
  let chat = db.chats.find(c => c.sessionId === sessionId);
  if (!chat) {
    chat = {
      sessionId,
      status: 'active', // 'active' | 'escalated' | 'resolved'
      lastActive: new Date().toISOString(),
      messages: []
    };
    db.chats.push(chat);
    await saveDb(db);
  }
  return chat;
}

export async function saveChatSession(chat) {
  const db = await getDb();
  const index = db.chats.findIndex(c => c.sessionId === chat.sessionId);
  chat.lastActive = new Date().toISOString();
  if (index !== -1) {
    db.chats[index] = chat;
  } else {
    db.chats.push(chat);
  }
  await saveDb(db);
  return chat;
}
