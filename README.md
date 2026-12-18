# NOTIVA

Simple full-stack note-taking web app built with **React**, **Tailwind CSS**, **Node.js + Express**, and **SQL (SQLite via `node:sqlite`)**.

## Features

- **Landing Page** (`/`) — Clean introduction with direct links to sign in or create an account.
- **3 Login Options** (`/login`):
  1. **Google Auto Login (One Tap + Continue with Google)** — Uses Google Identity Services when `GOOGLE_CLIENT_ID` is configured, with a built-in Dev Demo fallback when unconfigured.
  2. **ID & Password** — Register with a unique User ID (username), email, and password; sign in using either your User ID or email.
  3. **Firebase Email Verification** — Uses Firebase Authentication (`sendSignInLinkToEmail` + `signInWithEmailLink`) when `VITE_FIREBASE_*` and `FIREBASE_PROJECT_ID` are set, with a local 6-digit dev code fallback when unconfigured.
- **SQL Notes Workspace** (`/dashboard`) — Create, edit, delete, search, favourite, archive, and tag notes stored in SQL (`users`, `email_codes`, and `notes` tables).

## Project Structure

```
NOTIVA/
├── backend/
│   ├── middleware/auth.js   # JWT auth middleware
│   ├── routes/auth.js       # Google, ID/password, and email code auth routes
│   ├── routes/notes.js      # SQL notes CRUD + search + stats routes
│   ├── tests/api.test.js    # Integration tests (node:test + supertest)
│   ├── schema.sql           # SQL tables (users, email_codes, notes)
│   ├── db.js                # SQLite connection & schema initializer
│   ├── app.js               # Express app configuration
│   └── server.js            # Server entry point
└── frontend/
    └── src/
        ├── context/         # AuthContext & ThemeContext
        ├── components/      # Navbar, GoogleLoginButton, NoteModal
        ├── pages/           # LandingPage, LoginPage, Dashboard
        ├── api.js           # Axios client & API helpers
        └── App.jsx          # Router & protected route
```

## Quick Start

Requires **Node.js 22.5+** (for built-in `node:sqlite`).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # optional — defaults work out of the box in dev
npm run dev
```

API runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on `http://localhost:5173`.

## Running Tests & Checks

```bash
# Backend API & SQLite tests
cd backend && npm test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```
