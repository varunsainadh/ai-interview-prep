# AI Interview Preparation System
### Full Stack Project — B.Tech 8th Semester CSE
**Stack:** React + Node.js/Express + MongoDB + Claude AI API

---

## 🚀 Quick Start

### 1. Clone/Download and Install
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables
```bash
# In the /server folder, create a .env file:
cp .env.example .env

# Edit .env and fill in:
# MONGO_URI=mongodb://localhost:27017/ai_interview_prep
# JWT_SECRET=any_long_random_string_here
# ANTHROPIC_API_KEY=sk-ant-api03-...   ← get from console.anthropic.com
```

### 3. Start MongoDB
```bash
# If installed locally:
mongod

# Or use MongoDB Atlas (cloud) — update MONGO_URI in .env
```

### 4. Run the Servers
```bash
# Terminal 1 — Backend (port 5000):
cd server && node index.js

# Terminal 2 — Frontend (port 5173):
cd client && npm run dev
```

### 5. Open in Browser
```
http://localhost:5173
```

---

## 🏗️ Architecture

```
User Browser
     │
     ▼
React (Vite) — port 5173
     │  axios HTTP calls
     ▼
Express Server — port 5000
  ├── /api/auth       → register / login (JWT)
  ├── /api/interview  → generate questions + evaluate answers  ← CLAUDE AI HERE
  └── /api/history    → save and fetch sessions
          │
          ├── MongoDB (Mongoose)
          │     ├── Users collection
          │     └── Sessions collection
          │
          └── Anthropic Claude API
                └── claude-sonnet-4-6 model
```

---

## 📁 Project Structure

```
ai-interview-prep/
├── server/
│   ├── index.js                    ← Express app entry point
│   ├── .env                        ← Secret keys (never commit!)
│   ├── models/
│   │   ├── User.js                 ← Mongoose schema + bcrypt
│   │   └── Session.js              ← Interview session schema
│   ├── middleware/
│   │   └── auth.js                 ← JWT verification middleware
│   ├── controllers/
│   │   ├── authController.js       ← register + login logic
│   │   ├── interviewController.js  ← CLAUDE API CALLS HERE
│   │   └── historyController.js    ← MongoDB CRUD
│   └── routes/
│       ├── auth.js
│       ├── interview.js
│       └── history.js
│
└── client/
    └── src/
        ├── main.jsx               ← React entry point
        ├── App.jsx                ← Router setup
        ├── index.css              ← Global styles
        ├── context/
        │   └── AuthContext.jsx    ← Global auth state (React Context)
        ├── services/
        │   └── api.js             ← Axios instance with JWT interceptor
        ├── components/
        │   └── Navbar.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── Interview.jsx      ← Main AI interview flow
            ├── History.jsx
            └── SessionDetail.jsx
```

---

## 🤖 How Claude AI Integration Works

```
Client                    Server                    Claude API
  │                          │                           │
  │ POST /interview/question │                           │
  │ { topic, role, difficulty} ──────────────────────────▶│
  │                          │  Build prompt             │
  │                          │  POST /v1/messages ──────▶│
  │                          │                    claude-sonnet-4-6
  │                          │◀──────── question text ───│
  │◀──────── { question } ───│                           │
  │                          │                           │
  │ POST /interview/evaluate │                           │
  │ { question, answer } ────│──────────────────────────▶│
  │                          │  Evaluate + score prompt  │
  │                          │◀──────── JSON feedback ───│
  │◀── { score, feedback } ──│                           │
```

---

## 🔑 Technologies Used

| Technology | Purpose |
|------------|---------|
| **React** | Frontend UI, component-based SPA |
| **React Router v6** | Client-side routing (no page reloads) |
| **React Context API** | Global state (user auth) |
| **Axios** | HTTP client with JWT interceptor |
| **Node.js** | JavaScript runtime for backend |
| **Express.js** | REST API framework |
| **MongoDB** | NoSQL database for users + sessions |
| **Mongoose** | MongoDB ORM — schemas, validation, hooks |
| **bcryptjs** | Password hashing (never store plain text) |
| **jsonwebtoken** | JWT signing and verification |
| **@anthropic-ai/sdk** | Official Claude AI SDK |
| **Vite** | React build tool (faster than CRA) |

---

## 📊 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ❌ | Create account |
| POST | /api/auth/login | ❌ | Get JWT token |
| POST | /api/interview/question | ✅ | Generate AI question |
| POST | /api/interview/evaluate | ✅ | AI scores your answer |
| POST | /api/interview/tips | ✅ | Get study tips |
| POST | /api/history | ✅ | Save session |
| GET | /api/history | ✅ | Get all sessions |
| GET | /api/history/:id | ✅ | Get session detail |

---

## 🎓 How to Explain in Viva

**"How does the AI work?"**
The frontend sends the topic and role to our Express backend. The backend uses the Anthropic SDK to call Claude's API with a crafted prompt. Claude returns a question. When the user submits their answer, we send both question and answer to Claude with an evaluation prompt, and it returns a JSON with score, feedback, strengths, and improvements. The backend acts as a secure proxy — the API key never touches the frontend.

**"Why JWT?"**
JWT (JSON Web Token) lets us authenticate stateless REST APIs. After login, the server signs a token with the user's ID. The client stores it and sends it with every request. The middleware verifies it without hitting the database each time.

**"Why MongoDB?"**
Interview sessions are document-like (each has varying numbers of Q&A pairs). MongoDB's flexible schema fits this better than a rigid SQL table. Mongoose adds schema validation and lifecycle hooks (like auto-hashing passwords before save).
