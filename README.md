# BetPoll — Poll Betting System

A full-stack poll betting application where users vote on outcomes and winners share the losers' stakes.

---

## 📁 Project Structure

```
poll-betting/
├── backend/          # Node.js + Express API
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API route handlers
│   ├── middleware/   # JWT auth middleware
│   ├── scripts/      # Seed script
│   └── server.js     # Entry point
└── frontend/         # React + Vite app
    └── src/
        ├── pages/    # All page components
        ├── components/
        ├── context/
        └── api/
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)

### 1. Clone & install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

**Backend** — create `backend/.env`:
```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/pollbetting
JWT_SECRET=change_this_to_a_long_random_string
PORT=5000
FRONTEND_URL=http://localhost:5173
```

**Frontend** — create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed the database

```bash
cd backend
npm run seed
```

This creates:
- **Admin**: `admin` / `admin123`
- **10 Users**: `alice`, `bob`, `charlie`, `diana`, `edward`, `fiona`, `george`, `hannah`, `ivan`, `julia`
- All user passwords: `password123`
- Starting wallet balance: ₹1000 each

### 4. Start the servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev    # uses nodemon for hot reload
# or: npm start

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Visit: **http://localhost:5173**

---

## 🚀 Deploy to Render

### Backend

1. Push code to GitHub
2. Create a new **Web Service** on Render
3. Set:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
4. Add environment variables:
   - `MONGO_URI` — your MongoDB Atlas URI
   - `JWT_SECRET` — a long random string
   - `FRONTEND_URL` — your Render frontend URL (after deploying frontend)

### Frontend

1. Create a new **Static Site** on Render
2. Set:
   - Root directory: `frontend`
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
3. Add environment variable:
   - `VITE_API_URL` — your Render backend URL + `/api`  
     e.g. `https://your-backend.onrender.com/api`

> **Note**: After deploying frontend, go back and update `FRONTEND_URL` in your backend service.

---

## 🎯 How It Works

### Profit Calculation

- **10 users**, stake **₹100** each
- **6 vote Team A**, **4 vote Team B**
- **Team A wins**:
  - Losers pool = 4 × ₹100 = ₹400
  - Each winner profit = ₹400 ÷ 6 = **₹66.67**
  - Winners: **+₹66.67** each
  - Losers: **−₹100** each

### Edge Cases
- **No losers** → winners get no profit (all voted same side)
- **No winners** → all voters lose their stake
- Voting locked after deadline
- Result can only be calculated once per poll

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/login` | Login (returns JWT) |
| GET | `/api/me` | Get current user |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/polls` | All polls with vote counts |
| GET | `/api/polls/:id` | Single poll details |
| POST | `/api/vote` | Cast or update vote |
| GET | `/api/results/:pollId` | Poll results |
| GET | `/api/wallet` | Wallet + transaction history |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/poll/create` | Create poll |
| GET | `/api/admin/polls` | All polls (admin view) |
| GET | `/api/admin/polls/:id` | Poll detail with votes |
| POST | `/api/admin/poll/declare-winner` | Declare winner + calculate |
| GET | `/api/admin/users` | All users + balances |

---

## 👥 Default Accounts

| Username | Password | Role | Starting Balance |
|----------|----------|------|-----------------|
| admin | admin123 | Admin | — |
| alice | password123 | User | ₹1000 |
| bob | password123 | User | ₹1000 |
| charlie | password123 | User | ₹1000 |
| diana | password123 | User | ₹1000 |
| edward | password123 | User | ₹1000 |
| fiona | password123 | User | ₹1000 |
| george | password123 | User | ₹1000 |
| hannah | password123 | User | ₹1000 |
| ivan | password123 | User | ₹1000 |
| julia | password123 | User | ₹1000 |

---

## 🔐 Security Notes

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens expire in 7 days
- Admin routes protected by role middleware
- Input validation on all endpoints
- Votes blocked after deadline server-side
- Result calculation is idempotent (runs only once per poll)
