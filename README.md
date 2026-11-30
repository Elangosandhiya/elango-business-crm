# Elango Business CRM

A professional, full-stack **Business Directory & CRM** application built for the OCS Technical Recruitment Assignment.

---

## 🏗️ Architecture

```
React (Vite) ──► Express REST API ──► PostgreSQL (Neon)
   Client              Server              Database
   :5173               :5000
```

**Data flow:** Every business and category record is persisted in PostgreSQL through the Express backend. No localStorage or hardcoded arrays are used as a substitute.

---

## 📂 Project Structure

```
El 8/
├── client/                      # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/              # Images, icons
│   │   ├── components/
│   │   │   ├── auth/            # Login-related components
│   │   │   ├── businesses/      # Business CRUD components
│   │   │   ├── categories/      # Category CRUD components
│   │   │   ├── common/          # Reusable UI (buttons, modals, cards)
│   │   │   ├── dashboard/       # Dashboard widgets
│   │   │   └── layout/          # Sidebar, Header, Layout shell
│   │   ├── context/             # React context (Auth, etc.)
│   │   ├── hooks/               # Custom hooks
│   │   ├── pages/               # Route-level page components
│   │   ├── services/            # Axios API client
│   │   └── utils/               # Helper functions
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                      # Express + Node.js backend
│   ├── src/
│   │   ├── config/              # Database pool (db.js)
│   │   ├── controllers/         # Route handlers
│   │   ├── middleware/           # Auth, error handling
│   │   ├── models/              # SQL queries / data-access layer
│   │   ├── routes/              # Express routers
│   │   └── utils/               # Helper functions
│   │   └── index.js             # Server entry point
│   ├── .env.example
│   └── package.json
│
├── package.json                 # Root convenience scripts
├── .gitignore
└── README.md
```

---

## 🛠️ Technology Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Frontend       | React 18, Vite 6, React Router 6   |
| Styling        | Tailwind CSS 3                      |
| Icons          | React Icons (Heroicons)             |
| HTTP Client    | Axios                               |
| Notifications  | React Hot Toast                     |
| Backend        | Node.js, Express 4                  |
| Database       | PostgreSQL (Neon serverless)        |
| Auth           | JWT (jsonwebtoken + bcryptjs)       |
| Dev Tooling    | Nodemon, Vite proxy                 |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **PostgreSQL** database (local or [Neon](https://neon.tech))

### 1. Install Dependencies

```bash
# From the project root
npm run install:all
```

Or install each side individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment

```bash
cp server/.env.example server/.env
# Edit server/.env with your PostgreSQL connection string and JWT secret
```

For hosted PostgreSQL providers such as Neon, use the connection string from the provider
dashboard and keep its `sslmode=require` parameter; the server enables TLS for that URL.

### Deploy to Vercel

The frontend and API are deployed as separate Vercel projects from this repository:

| Project | Root directory | Framework | Build command | Output directory |
|---|---|---|---|---|
| `elango-business-crm` | `client` | Vite | `npm run build` | `dist` |
| `elango-business-crm-api` | `server` | Express | Vercel Express auto-detection | — |

Set the production branch to `main` for both projects. The Express entry point at
`server/src/index.js` is supported by Vercel's Express framework integration.

Configure these production environment variables in the Vercel Dashboard:

- Backend: `DATABASE_URL` (Neon connection string) and `FRONTEND_URL` (frontend origin,
  such as `https://elango-business-crm.vercel.app`; comma-separate additional allowed origins),
  `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH`.
- Frontend: `VITE_API_BASE_URL` (backend origin only, such as
  `https://elango-business-crm-api.vercel.app`; the app appends `/api`).

Generate a password hash locally with `npm --prefix server run auth:hash`; the password
input is hidden and the script prints only its bcrypt hash. Generate `JWT_SECRET` locally
with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`. Enter
these values directly in the backend project's Vercel environment settings; never commit
them or put them in frontend variables. Redeploy after changing project environment
variables. The frontend Vercel rewrite supports React Router deep links on page refresh.

Initialize the category table before starting the server:

```bash
npm --prefix server run db:init
```

### 3. Run in Development

Open **two terminals**:

```bash
# Terminal 1 — Backend (port 5000)
npm run dev:server

# Terminal 2 — Frontend (port 5173)
npm run dev:client
```

The Vite dev server proxies `/api/*` requests to the Express backend automatically.

### 4. Build for Production

```bash
npm run build
npm run start:server
```

---

## 📋 Application Modules

| Module             | Description                                              | Status     |
|--------------------|----------------------------------------------------------|------------|
| Dashboard          | Stats cards, recent activity feed                        | 🟡 UI only |
| Businesses         | PostgreSQL-backed create/list, search and category filter | ✅ Implemented |
| Categories         | PostgreSQL-backed category CRUD                         | ✅ Implemented |
| Admin Auth         | JWT login and protected business/category APIs          | ✅ Implemented |
| REST API           | Auth, category, and business endpoints                  | 🟡 Partial |
| Database           | PostgreSQL categories and businesses schema              | 🟡 Categories and businesses ready |

---

## 🗺️ Phase Roadmap

### ✅ Phase 1 — Project Setup (Current)
- [x] Directory structure (client + server)
- [x] Package configuration with all dependencies declared
- [x] Vite + Tailwind + React Router scaffold
- [x] Express entry point with health-check endpoint
- [x] Route, middleware, and config placeholders
- [x] UI shell: Sidebar, Header, Layout, placeholder pages
- [x] Axios API service pre-configured
- [x] README documentation
- [x] Vercel deployment settings, API origin, and SPA rewrite

### ⬜ Phase 2 — Database & Backend
- [ ] PostgreSQL schema (businesses, categories, admins)
- [ ] Seed data
- [ ] Full CRUD controllers and routes
- [ ] Auth controller (login, JWT generation)
- [ ] Auth middleware integration
- [ ] Input validation

### ⬜ Phase 3 — Frontend Integration
- [ ] Connect Dashboard to `/api/dashboard/stats`
- [ ] Business CRUD with API calls
- [ ] Category CRUD with API calls
- [ ] Search, filter, and pagination
- [ ] Auth context and protected routes
- [ ] Toast notifications for success/error

### ⬜ Phase 4 — Polish & Deployment
- [ ] Responsive mobile sidebar
- [ ] Loading and empty states
- [ ] Error boundaries
- [ ] Production build & deployment

---

## 📝 License

ISC — Built for the OCS Technical Recruitment Assignment.
