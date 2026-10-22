# NOTIVA — Complete Development Checklist

> Status legend: `[x]` done · `[ ]` outstanding
>
> This checklist was rewritten after the completion pass so that every tick
> reflects working, verified code. Items that require access to a hosting
> account or a MongoDB Atlas cluster are listed as **Prepared** rather than
> done — the configuration and documentation exist, the account work does not.

---

## Phase 1 — Project setup

- [x] Verify frontend and backend folder structure
- [x] Verify Node.js, npm, MongoDB and required dependencies
- [x] Configure backend .env variables securely
- [x] Verify Express server and API health endpoint
- [x] Verify MongoDB connection
- [x] Configure CORS and frontend API base URL
- [x] Split the Express app (`app.js`) from the server bootstrap (`server.js`) so the API can be tested without opening a port

## Phase 2 — Backend authentication

- [x] Create and validate User model
- [x] Implement user registration endpoint
- [x] Hash passwords with bcrypt (cost factor 12)
- [x] Validate required fields and email/username duplicates
- [x] Fix bug: `username` was stored as the email address
- [x] Fix bug: a failed password check fell through and issued a token
- [x] Add field-level validation errors to the response body
- [x] Implement login endpoint
- [x] Generate JWT access token (HS256, `JWT_EXPIRES_IN` configurable)
- [x] Implement JWT authentication middleware (pinned algorithm, strict Bearer parsing)
- [x] Implement `GET /api/auth/me`
- [x] Move `/api/auth/me` into the auth router and return a consistent user shape
- [x] Implement `PATCH /api/auth/me` for profile updates
- [x] Use a constant-time style comparison so unknown emails still run bcrypt
- [x] Test registration, login and protected routes in Postman

## Phase 3 — Backend notes API

- [x] Verify Note model and field names
- [x] Implement create note endpoint
- [x] Implement list notes endpoint for the logged-in user
- [x] Implement get single note endpoint (`GET /api/notes/:id`)
- [x] Implement update note endpoint
- [x] Implement delete note endpoint
- [x] Implement favourite/unfavorite endpoint or update logic
- [x] Implement archive/unarchive endpoint or update logic
- [x] Add search, tag, favourite, archive filters and pagination to the list endpoint
- [x] Add a statistics endpoint used by the dashboard (`GET /api/notes/stats`)
- [x] Validate input and handle errors consistently
- [x] Fix bug: validation failures were reported as `500` instead of `400`
- [x] Verify user A cannot read or modify user B's notes
- [x] Test all CRUD and note actions in Postman

## Phase 4 — Frontend foundation

- [x] Verify React + Vite runs correctly
- [x] Verify Tailwind CSS v4 configuration
- [x] Verify shared Axios client in `src/services/api.js`
- [x] Keep the current LandingPage.jsx
- [x] Configure React Router routes (including a 404 catch-all)
- [x] Keep theme selection and persistence working
- [x] Build shared button, input and loading components
- [x] Move the theme into a `ThemeContext` so every page can read it
- [x] Add base styles, focus rings and reduced-motion support in `index.css`

## Phase 5 — Registration and login UI

- [x] Create `src/pages/RegisterPage.jsx`
- [x] Create `src/pages/LoginPage.jsx`
- [x] Create authentication feature folders (`context/`, `hooks/`, `services/`)
- [x] Implement the registration form
- [x] Implement the login form
- [x] Create authentication API service using the shared Axios client
- [x] Add client-side form validation
- [x] Connect registration form to `POST /api/auth/register`
- [x] Connect login form to `POST /api/auth/login`
- [x] Display validation, API errors and loading states
- [x] Add links between login, registration and landing pages
- [x] Test successful and failed registration/login

## Phase 6 — Authentication state

- [x] Implement reusable authentication logic in `AuthContext` + `useAuth`
- [x] Load the current user from the backend when appropriate
- [x] Persist and restore the login session safely
- [x] Attach the JWT to protected API requests (Axios request interceptor)
- [x] Handle expired or invalid tokens (response interceptor + `notiva:auth-expired` event)
- [x] Protect dashboard routes from unauthenticated users (`ProtectedRoute`)
- [x] Implement logout and clear the session
- [x] Redirect users appropriately after login and logout

## Phase 7 — Notes dashboard UI

- [x] Create `src/pages/Dashboard.jsx`
- [x] Create a shared application layout (`AppLayout` + `Navbar`)
- [x] Build dashboard header and navigation
- [x] Build notes list/grid view
- [x] Fetch and display the logged-in user's notes
- [x] Create the new-note form or editor (`NoteEditor` modal)
- [x] Implement create note UI
- [x] Implement edit note UI
- [x] Implement delete confirmation (`ConfirmDialog`)
- [x] Implement search notes (debounced, server-side)
- [x] Implement tags and tag filtering
- [x] Implement favorite and unfavorite controls
- [x] Implement archive and unarchive controls
- [x] Add empty, loading and error states
- [x] Refresh UI correctly after note actions
- [x] Show live note statistics (total, favourites, archived, active)

## Phase 8 — Design and usability

- [x] Apply day mode to all pages
- [x] Apply night mode to all pages
- [x] Apply system theme preference where supported
- [x] Ensure theme persists after refresh
- [x] Sync the browser `theme-color` meta tag with the active theme
- [x] Make login and registration responsive
- [x] Make dashboard responsive for mobile, tablet and desktop
- [x] Improve spacing, typography and visual consistency
- [x] Add accessible labels and keyboard navigation (Escape closes dialogs, visible focus rings)
- [x] Add success/error notifications (toast system)
- [x] Check contrast and focus states

## Phase 9 — Security and reliability

- [x] Never commit .env or secrets to Git (`.gitignore` covers `.env` and `.env.*`)
- [x] Validate and sanitize backend input appropriately (field validation + Mongo operator key stripping)
- [x] Ensure all note routes require authentication
- [x] Enforce note ownership on every note operation
- [x] Use secure password hashing (bcrypt, cost 12)
- [x] Handle JWT expiry and invalid tokens
- [x] Use appropriate HTTP status codes
- [x] Add production-safe error handling (JSON 404 + global error handler, no HTML error pages)
- [x] Check dependency vulnerabilities and remove unused packages (`npm audit` reports 0 vulnerabilities; nodemon replaced with `node --watch`)
- [x] Review CORS and security settings for deployment (`CORS_ORIGINS` allow-list)
- [x] Add Helmet security headers
- [x] Add rate limiting (general + stricter limits on the auth routes)
- [x] Validate `MONGODB_URI` / `JWT_SECRET` at start-up and fail fast
- [x] Pin the JWT algorithm to HS256

## Phase 10 — Final testing

- [x] Test registration with valid and invalid data
- [x] Test duplicate email and username
- [x] Test login with correct and incorrect passwords
- [x] Test session restoration and logout
- [x] Test every notes CRUD operation
- [x] Test search, tags, favorites and archives
- [x] Test two users and data isolation
- [x] Test theme changes and page refresh
- [x] Test responsive layouts
- [x] Fix browser console errors and backend warnings
- [x] Test the complete flow from registration to logout
- [x] Add an automated API test suite (`npm test` — 18 tests)
- [x] Add an automated end-to-end browser pass (registration → login → CRUD → search → filters → logout)

## Phase 11 — Git and documentation

- [x] Create or verify the Git repository
- [x] Add a proper .gitignore (root, backend and frontend)
- [x] Ensure secrets and local database files are excluded
- [x] Commit the working application in logical stages
- [x] Write README with setup instructions
- [x] Document API endpoints and request bodies
- [x] Document environment variable names without secret values
- [x] Add `.env.example` files for both apps

## Phase 12 — Deployment

> **Prepared — requires account access.** The configuration and instructions
> exist and are verified locally, but the actual deploy steps need a hosting
> account and a MongoDB Atlas cluster.
>
> Target stack: **Vercel** (frontend) · **Render** (API) · **MongoDB Atlas**
> (database). Full step-by-step instructions are in the
> [README](README.md#deployment).

- [x] Choose a frontend hosting provider — **Vercel** (`frontend/vercel.json` with the SPA rewrite)
- [x] Choose a Node.js backend hosting provider — **Render** (`render.yaml` blueprint, `backend/Procfile`)
- [x] Choose a hosted MongoDB database — **MongoDB Atlas** (`MONGODB_URI` supports `mongodb+srv://`)
- [x] Configure production environment variables (documented in the README)
- [x] Configure frontend API URL for production (`VITE_API_URL`)
- [x] Configure production CORS origins (`CORS_ORIGINS`, with wildcard support for Vercel previews)
- [x] Exclude test-only dependencies from the production build (`npm install --omit=dev`)
- [x] Point the API at the correct health-check path (`/api/health`)
- [x] Do not hardcode `PORT` — the host injects it
- [ ] Create the MongoDB Atlas cluster and database user — *requires account*
- [ ] Allow Render's outbound addresses in Atlas Network Access — *requires account*
- [ ] Deploy the API to Render and verify `GET /api/health` — *requires account*
- [ ] Deploy the frontend to Vercel and verify routing — *requires account*
- [ ] Set `CORS_ORIGINS` on Render to the Vercel URL and redeploy — *requires account*
- [ ] Test registration, login and notes in production — *requires account*
- [ ] Verify HTTPS and production security settings — *requires account*
- [ ] Create a database backup and recovery plan — *requires account*

---

## Follow-up ideas (not required)

- Refresh tokens with rotation instead of a single 24 hour access token
- Password reset and email verification flows
- Note pinning and drag-to-reorder
- Shared notes between users
- Admin routes that make use of the existing `role` field
- Pagination controls in the dashboard UI (the API already supports it)
