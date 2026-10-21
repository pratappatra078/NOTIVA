# NOTIVA — Complete Development Checklist

---
## Phase 1 — Project setup

- [X] Verify frontend and backend folder structure
- [X] Verify Node.js, npm, MongoDB and required dependencies
- [X] Configure backend .env variables securely
- [X] Verify Express server and API health endpoint
- [X] Verify MongoDB connection
- [X] Configure CORS and frontend API base URL

## Phase 2 — Backend authenticationX
- [X] Create and validate User model
- [X] Implement user registration endpoint
- [X] Hash passwords with bcrypt
- [X] Validate required fields and email/username duplicates
- [X] Implement login endpoint
- [X] Generate JWT access token
- [X] Implement JWT authentication middleware
- [X] Implement GET /api/auth/me
- [X] Test registration, login and protected routes in Postman

## Phase 3 — Backend notes API

- [X] Verify Note model and field names
- [X] Implement create note endpoint
- [X] Implement list notes endpoint for the logged-in user
- [X] Implement get single note endpoint if needed
- [X] Implement update note endpoint
- [X] Implement delete note endpoint
- [X] Implement favorite/unfavorite endpoint or update logic
- [X] Implement archive/unarchive endpoint or update logic
- [X] Validate input and handle errors consistently
- [X] Verify user A cannot read or modify user B's notes
- [X] Test all CRUD and note actions in Postman

## Phase 4 — Frontend foundation

- [X] Verify React + Vite runs correctly
- [X] Verify Tailwind CSS v4 configuration
- [X] Verify shared Axios client in src/services/api.js
- [X] Keep the current LandingPage.jsx
- [X] Configure React Router routes
- [X] Keep theme selection and persistence working
- [X] Build shared button, input and loading components if useful

## Phase 5 — Registration and login UI

- [X] Create src/pages/RegisterPage.jsx
- [X] Create src/pages/LoginPage.jsx
- [X] Create authentication feature folders
- [X] Implement RegisterForm.jsx
- [X] Implement LoginForm.jsx
- [ ] Create authentication API service using the shared Axios client
- [ ] Add client-side form validation
- [ ] Connect registration form to POST /api/auth/register
- [ ] Connect login form to POST /api/auth/login
- [ ] Display validation, API errors and loading states
- [ ] Add links between login, registration and landing pages
- [ ] Test successful and failed registration/login

## Phase 6 — Authentication state

- [ ] Implement reusable authentication logic in useAuth.js or an AuthContext
- [ ] Load the current user from the backend when appropriate
- [ ] Persist and restore the login session safely
- [ ] Attach the JWT to protected API requests
- [ ] Handle expired or invalid tokens
- [ ] Protect dashboard routes from unauthenticated users
- [ ] Implement logout and clear the session
- [ ] Redirect users appropriately after login and logout

## Phase 7 — Notes dashboard UI

- [ ] Create src/pages/Dashboard.jsx
- [ ] Create a shared application layout
- [ ] Build dashboard header and navigation
- [ ] Build notes list/grid view
- [ ] Fetch and display the logged-in user's notes
- [ ] Create the new-note form or editor
- [ ] Implement create note UI
- [ ] Implement edit note UI
- [ ] Implement delete confirmation
- [ ] Implement search notes
- [ ] Implement tags and tag filtering
- [ ] Implement favorite and unfavorite controls
- [ ] Implement archive and unarchive controls
- [ ] Add empty, loading and error states
- [ ] Refresh UI correctly after note actions

## Phase 8 — Design and usability

- [ ] Apply day mode to all pages
- [ ] Apply night mode to all pages
- [ ] Apply system theme preference where supported
- [ ] Ensure theme persists after refresh
- [ ] Make login and registration responsive
- [ ] Make dashboard responsive for mobile, tablet and desktop
- [ ] Improve spacing, typography and visual consistency
- [ ] Add accessible labels and keyboard navigation
- [ ] Add success/error notifications
- [ ] Check contrast and focus states

## Phase 9 — Security and reliability

- [ ] Never commit .env or secrets to Git
- [ ] Validate and sanitize backend input appropriately
- [ ] Ensure all note routes require authentication
- [ ] Enforce note ownership on every note operation
- [ ] Use secure password hashing
- [ ] Handle JWT expiry and invalid tokens
- [ ] Use appropriate HTTP status codes
- [ ] Add production-safe error handling
- [ ] Check dependency vulnerabilities and remove unused packages
- [ ] Review CORS and security settings for deployment

## Phase 10 — Final testing

- [ ] Test registration with valid and invalid data
- [ ] Test duplicate email and username
- [ ] Test login with correct and incorrect passwords
- [ ] Test session restoration and logout
- [ ] Test every notes CRUD operation
- [ ] Test search, tags, favorites and archives
- [ ] Test two users and data isolation
- [ ] Test theme changes and page refresh
- [ ] Test responsive layouts
- [ ] Fix browser console errors and backend warnings
- [ ] Test the complete flow from registration to logout

## Phase 11 — Git and documentation

- [ ] Create or verify the Git repository
- [ ] Add a proper .gitignore
- [ ] Ensure secrets and local database files are excluded
- [ ] Commit the working application in logical stages
- [ ] Write README with setup instructions
- [ ] Document API endpoints and request bodies
- [ ] Document environment variable names without secret values
- [ ] Add screenshots to the README if useful

## Phase 12 — Deployment

- [ ] Choose a frontend hosting provider
- [ ] Choose a Node.js backend hosting provider
- [ ] Choose a hosted MongoDB database or deployment-ready database
- [ ] Configure production environment variables
- [ ] Configure frontend API URL for production
- [ ] Configure production CORS origins
- [ ] Deploy backend and verify health endpoint
- [ ] Deploy frontend and verify routing
- [ ] Test registration, login and notes in production
- [ ] Verify HTTPS and production security settings
- [ ] Create a database backup and recovery plan

