# NOTIVA

> Your thoughts, beautifully organized.

NOTIVA is a full-stack note taking application. It ships a React single page
application for capturing, organising and searching notes, backed by an
Express + MongoDB REST API secured with JWT authentication.

- **Frontend** — React 19, Vite 8, Tailwind CSS v4, React Router 7, Axios
- **Backend** — Node.js, Express 5, Mongoose 9 (MongoDB), JWT + bcrypt
- **Tests** — `node:test` + Supertest (API), ESLint (frontend)

---

## Table of contents

- [Features](#features)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [API reference](#api-reference)
- [Security notes](#security-notes)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Features

| Area | Details |
| --- | --- |
| Authentication | Register, login, JWT session, restore session on refresh, logout, expired-token handling |
| Notes | Create, read, update, delete, full-text search across title/content/tags |
| Organisation | Tags with filtering, favourites, archive / restore |
| Dashboard | Filter sidebar, live statistics, responsive card grid |
| UX | Light / dark / system theme with persistence, toast notifications, loading, empty and error states |
| Accessibility | Labelled form controls, keyboard navigable dialogs, visible focus rings, ARIA roles |
| Security | bcrypt password hashing, Helmet headers, rate limiting, strict input validation, ownership checks on every note operation |

---

## Project structure

```
NOTIVA/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── env.js             # Environment loading + validation
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── note.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js # JWT verification
│   │   ├── error.middleware.js# JSON 404 + global error handler
│   │   └── sanitize.middleware.js
│   ├── models/
│   │   ├── Note.model.js
│   │   └── User.model.js
│   ├── routes/
│   │   ├── auth.route.js
│   │   └── note.route.js
│   ├── tests/
│   │   ├── api.test.js
│   │   └── setup.js
│   ├── utils/validators.js
│   ├── app.js                 # Express app (exported for tests)
│   ├── server.js              # Boots the app + database
│   ├── Procfile               # Heroku-style start command
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/        # Layout, notes, UI primitives
│   │   ├── context/           # Auth, theme and toast providers
│   │   ├── hooks/             # useAuth, useTheme, useToast
│   │   ├── pages/             # Landing, login, register, dashboard, 404
│   │   ├── services/          # Axios client + API modules
│   │   ├── utils/format.js
│   │   ├── App.jsx            # Routes and providers
│   │   └── index.css          # Tailwind entry + base styles
│   ├── public/_redirects      # Netlify SPA fallback
│   ├── vercel.json            # Vercel SPA fallback
│   ├── .env.example
│   └── vite.config.js
├── render.yaml                # Render blueprint (API + static site)
├── Development_checklist.md
└── README.md
```

---

## Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | 20 or newer (22+ recommended) |
| npm | 10 or newer |
| MongoDB | 6+ running locally, or a MongoDB Atlas connection string |

Check your installation:

```bash
node --version
npm --version
```

---

## Getting started

### 1. Install dependencies

```bash
# from the repository root
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env      # Windows: copy .env.example .env
```

Fill in `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/notiva
JWT_SECRET=<a long random string>
```

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

The server refuses to start if `MONGODB_URI` or `JWT_SECRET` is missing, or if
the secret is shorter than 32 characters.

### 3. Configure the frontend

```bash
cd frontend
cp .env.example .env      # Windows: copy .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start both servers

Terminal 1 — API:

```bash
cd backend
npm run dev               # node --watch server.js
```

Terminal 2 — web app:

```bash
cd frontend
npm run dev
```

Open <http://localhost:5173>.

---

## Environment variables

### `backend/.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port the API listens on |
| `NODE_ENV` | No | `development` | `development`, `test` or `production` |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | Secret used to sign tokens (min. 32 chars) |
| `JWT_EXPIRES_IN` | No | `1d` | Token lifetime (any `jsonwebtoken` duration) |
| `CORS_ORIGINS` | No | `http://localhost:5173` | Comma separated list of allowed origins |
| `RATE_LIMIT_WINDOW_MINUTES` | No | `15` | Rate limit window |
| `RATE_LIMIT_MAX` | No | `300` | Requests per window across `/api` |
| `AUTH_RATE_LIMIT_MAX` | No | `20` | Failed auth attempts per window |

### `frontend/.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:5000/api` | Base URL of the API, including `/api` |

---

## Available scripts

### Backend

| Command | Description |
| --- | --- |
| `npm start` | Start the API server |
| `npm run dev` | Start with automatic restart on file changes |
| `npm test` | Run the API test suite (`node:test` + Supertest) |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Serve the production bundle locally |
| `npm run lint` | Run ESLint |

---

## API reference

Base URL: `http://localhost:5000/api`

All requests and responses use JSON. Protected routes require the header:

```
Authorization: Bearer <token>
```

### Health

#### `GET /api/health`

```json
{
  "status": "OK",
  "message": "NOTIVA backend is running.",
  "database": "connected",
  "uptime": 120,
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

### Authentication

#### `POST /api/auth/register`

Request body:

```json
{
  "name": "Ada Lovelace",
  "username": "ada",
  "email": "ada@example.com",
  "password": "Password123"
}
```

Rules — name 2–80 characters, username 3–30 characters (`a-z 0-9 . _ -`), a
valid email, and a password of 8–72 characters.

`201 Created`

```json
{
  "message": "Registration successful",
  "user": {
    "id": "65f1...",
    "name": "Ada Lovelace",
    "username": "ada",
    "email": "ada@example.com",
    "role": "user",
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

Errors — `400` validation (with a per-field `errors` object), `409` duplicate
email or username.

#### `POST /api/auth/login`

Request body:

```json
{
  "email": "ada@example.com",
  "password": "Password123"
}
```

`200 OK`

```json
{
  "message": "Login successful",
  "token": "<jwt>",
  "user": { "id": "...", "name": "...", "username": "...", "email": "...", "role": "user" }
}
```

Errors — `400` missing fields, `401` invalid credentials.

#### `GET /api/auth/me` 🔒

`200 OK`

```json
{
  "message": "Authenticated successfully.",
  "user": { "id": "...", "name": "...", "username": "...", "email": "...", "role": "user" }
}
```

Errors — `401` missing, malformed or expired token, `404` when the account no
longer exists.

#### `PATCH /api/auth/me` 🔒

Request body (at least one field):

```json
{
  "name": "Ada L.",
  "username": "ada_l"
}
```

`200 OK` returns the updated profile. Errors — `400` validation, `409`
username already taken.

### Notes

Every route below requires authentication. Notes are always scoped to the
authenticated user — one user can never read or modify another user's notes.

#### `POST /api/notes`

Request body:

```json
{
  "title": "Project roadmap",
  "content": "Ship the beta by Friday.",
  "tags": ["work", "planning"]
}
```

`201 Created`

```json
{
  "message": "Note created successfully",
  "note": {
    "_id": "65f1...",
    "userId": "65f0...",
    "title": "Project roadmap",
    "content": "Ship the beta by Friday.",
    "tags": ["work", "planning"],
    "isFavourite": false,
    "isArchived": false,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  }
}
```

Errors — `400` missing title or invalid field types.

#### `GET /api/notes` 🔒

Query parameters:

| Parameter | Type | Description |
| --- | --- | --- |
| `search` | string | Case-insensitive match on title, content or tags |
| `tag` | string | Exact tag match |
| `favourite` | boolean | `true` / `false` |
| `archived` | boolean | `true` / `false` |
| `page` | number | Page number (default `1`) |
| `limit` | number | Items per page (default `50`, max `100`) |
| `sort` | string | `updated` (default), `created` or `title` |

`200 OK`

```json
{
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 50,
  "totalPages": 1,
  "notes": [ /* ... */ ]
}
```

#### `GET /api/notes/stats` 🔒

```json
{
  "total": 12,
  "favourites": 3,
  "archived": 2,
  "active": 10,
  "tags": ["planning", "work"]
}
```

#### `GET /api/notes/:id` 🔒

`200 OK` returns `{ "message": "...", "note": { ... } }`. Errors — `400`
invalid id, `404` not found or not owned by the caller.

#### `PATCH /api/notes/:id` 🔒

All fields are optional:

```json
{
  "title": "Updated title",
  "content": "Updated content",
  "tags": ["work"],
  "isFavourite": true,
  "isArchived": false
}
```

`200 OK` returns `{ "message": "Note updated successfully", "note": { ... } }`.
Errors — `400` invalid payload, `404` not found.

#### `DELETE /api/notes/:id` 🔒

`200 OK`

```json
{ "message": "Note deleted successfully." }
```

Errors — `400` invalid id, `404` not found.

### Error format

Every failure returns JSON:

```json
{
  "message": "Note title is required.",
  "code": "VALIDATION_ERROR",
  "errors": { "title": "Title is required." }
}
```

| Status | When |
| --- | --- |
| `400` | Validation or malformed input |
| `401` | Missing, invalid or expired token / bad credentials |
| `403` | Authenticated but not permitted |
| `404` | Resource does not exist or is not owned by the caller |
| `409` | Duplicate email or username |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |

---

## Security notes

- Passwords are hashed with **bcrypt** (cost factor 12) and never returned by
  the API.
- JWTs are signed with **HS256** and verified with a pinned algorithm, so
  algorithm-confusion attacks are rejected.
- Every note query is filtered by the caller's `userId`, so cross-user access
  returns `404`.
- Inputs are validated and sanitised; MongoDB operator keys (`$`-prefixed) and
  dotted paths are stripped from request bodies.
- **Helmet** sets the standard security headers, and **express-rate-limit**
  throttles the API (stricter limits on the auth routes).
- CORS uses an explicit allow-list taken from `CORS_ORIGINS`.
- `.env` files are git-ignored. Only `.env.example` (variable names, no values)
  is committed.

---

## Deployment

A [Render](https://render.com) blueprint is included in `render.yaml` and
declares both services (the Node API and the static frontend). On Render,
choose **New → Blueprint**, point it at this repository, then fill in the
`sync: false` variables it asks for: `MONGODB_URI`, `CORS_ORIGINS` and
`VITE_API_URL`.

The same steps work on any other host:

### Backend

The API is a standard Node.js application and runs on any Node host (Render,
Railway, Fly.io, Azure App Service, a VPS…). Build and start commands:

```bash
npm install --omit=dev
npm start
```

Set `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS` and `NODE_ENV=production` in
the host's environment panel — never in the repository. `backend/Procfile`
declares the start command for Heroku-style hosts.

### Frontend

`npm run build` produces a static bundle in `dist/`. Deploy it to any static
host (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

Because the app uses the HTML5 history router, configure the host to rewrite
all unknown paths to `/index.html`:

- **Vercel** — `frontend/vercel.json` (already included)
- **Netlify** — `frontend/public/_redirects` (already included)
- **Render** — the `routes` block in `render.yaml`
- **nginx** — `try_files $uri $uri/ /index.html;`

Finally set `VITE_API_URL` to the public API URL (including `/api`) and rebuild.

---

## Troubleshooting

**`MongoDB connection failed`** — make sure the MongoDB service is running and
`MONGODB_URI` matches its address and port.

**`Invalid environment configuration`** — `backend/.env` is missing, incomplete
or has a `JWT_SECRET` shorter than 32 characters.

**`429 Too many requests`** — the rate limit was hit. Wait for the window to
pass or raise `AUTH_RATE_LIMIT_MAX` / `RATE_LIMIT_MAX`.

**`Origin ... is not allowed by CORS`** — add the frontend origin to
`CORS_ORIGINS` (comma separated) and restart the API.

**Notes stay empty after login** — the browser is calling the wrong API. Check
`VITE_API_URL` in `frontend/.env` and restart the dev server (Vite only reads
`.env` files at start-up).

---

## License

ISC
