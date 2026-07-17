# Brockmore Assist — Premium Customer Support Chatbot Widget

**Brockmore Assist** is a high-fidelity, responsive customer support chatbot widget designed for seamless embedding on any e-commerce storefront. It combines the intelligence of Large Language Models (LLMs) with a robust human-in-the-loop transition framework to resolve user inquiries efficiently.

---

## 1. The Problem: The Support Widget Bottleneck

E-commerce businesses face several key challenges when deploying customer support widgets:

- **AI Halucinations & Unresolved Custom Queries**: Purely automated AI chatbots frequently hallucinate policies or loop endlessly when faced with order-specific questions, alienating customers who need direct help.
- **Host Styling Collisions (CSS Bleed)**: Traditional embedded scripts inject raw HTML elements into the main document. Host website styles leak into the widget, breaking the UI layout and destroying visual brand guidelines.
- **Latency and Cost Overhead**: Relying on third-party vector databases (e.g., Pinecone, ChromaDB) or paid embedding APIs (like OpenAI embeddings) to fetch simple static FAQs adds substantial latency (150ms+ per check), extra database hosting bills, and vulnerability to network failure.
- **Security & Abuse Exposure**: Exposed API endpoints can be spammed by bots, exhausting expensive LLM tokens and causing server crashes.

---

## 2. The Solution: Brockmore Assist Framework

Brockmore Assist solves these challenges by combining AI-driven FAQ resolution, secure rate limiting, a human takeover workflow, and isolated client execution:

```mermaid
graph TD
    A[Customer Query] --> B{Within FAQ Scope?}
    B -- Yes --> C[AI replies with FAQ context]
    B -- No / Explicit Request --> D[AI prefixes response with ESCALATE]
    D --> E[Backend updates status to ESCALATED]
    E --> F[Client Widget enters Polling State]
    E --> G[Highlighted on Admin Dashboard]
    H[Admin replies as Live Agent] --> I[Client Widget displays Live Agent Response]
```

- **Hybrid Automation**: The bot addresses repetitive FAQs autonomously using local context. For complex issues, it deterministically escalates the conversation, transforming the interface into a live customer chat window.
- **Clean Admin Cockpit**: An administrative dashboard allows managers to edit the FAQ database in real-time and review transcripts of active chats, instantly taking over the dialogue when requested.

---

## 3. Engineering Novelty: Why It Is the Best & Most Efficient Approach

Brockmore Assist stands out through its highly optimized, zero-overhead architecture:

### 🚀 Zero CSS Bleed (Shadow DOM Isolation)
Unlike standard widgets that pollute the host's DOM tree, Brockmore Assist runs entirely inside a isolated **Shadow DOM**. Stylesheets and variables are fully encapsulated. No matter what CSS framework (Tailwind, Bootstrap, or custom resets) the e-commerce storefront uses, the widget is 100% immune to style collisions.

### 🧠 Sub-Millisecond Local Semantic Matcher (Zero-Cost Vector Similarity)
Instead of calling heavy vector search APIs or spinning up external databases, the backend runs a custom-built, in-memory **Cosine Similarity NLP Engine** written in pure JavaScript. 
- It tokenizes text, filters common stop words, and evaluates word occurrences.
- **Why it's better**: It achieves sub-millisecond lookup latency, incurs **zero API cost**, requires **no database servers**, and guarantees that Groq receives highly targeted FAQ context for precise answers.

### ⚡ Deterministic State Handoff
Escalation is controlled via strict system prompts directing the LLM to output a specific token (`[ESCALATE]`) when questions fall outside the FAQ boundaries or when human help is requested. The backend intercepts this prefix, updates the session status in our database, strips the token, and updates the client widget instantly.

### 🔄 Low-Overhead Double Polling Connection
To support real-time human agent chats without the infrastructure cost and socket-leak vulnerability of WebSockets (which require open connections that drain server resources), Brockmore Assist utilizes an intelligent, event-driven state machine:
- **Idle State**: Zero background requests.
- **Active Chatting**: Standards REST requests.
- **Escalated State**: The client automatically starts a low-overhead short-polling routine (every 3 seconds) to pull new messages from the admin. The server does not maintain open socket connections, ensuring massive horizontal scalability.

---

## 4. Technical Stack
- **Frontend**: Next.js 15 (App Router, styled with high-fidelity Vanilla CSS Modules)
- **Backend**: Node.js & Express
- **AI Engine**: Groq API (running `llama-3.3-70b-versatile` for lightning-fast responses)
- **Database**: Promise-safe, file-based JSON storage (`db.json`)
- **Widget**: Shadow-DOM isolated, Vanilla JS widget script (`widget.js`)

---

## 5. Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
# backend/.env
GROQ_API_KEY=your_groq_api_key_here
PORT=5000
```

---

## 6. Installation & Setup

1. **Install all dependencies**: Run the workspace helper script from the root directory to install root, backend, and frontend dependencies:
   ```bash
   npm run install-all
   ```
2. **Start the applications**: Run the development server from the root directory:
   ```bash
   npm run dev
   ```
   This command starts:
   - **Backend Server**: `http://localhost:5000` (serving the widget script and APIs)
   - **Storefront & Admin**: `http://localhost:3000`

---

## 7. Embedding the Chat Widget

To integrate Brockmore Assist on any external storefront page, paste this script tag before the closing `</body>` tag:

```html
<script 
  src="http://localhost:5000/widget.js" 
  data-color="#6366f1" 
  data-title="Brockmore Assist"
  data-position="right">
</script>
```

### Configurable Options
- `data-color`: The primary color theme of the floating button, tags, and sending bubble (HEX value, e.g., `#6366f1`).
- `data-title`: Chatbot name displayed in the drawer header (e.g., `Brockmore Assist`).
- `data-position`: Position of the chat widget on the page (`left` or `right`).
