# NOTIVA — Frontend

React + Vite single page application for the [NOTIVA](../README.md) note taking app.

## Setup

```bash
npm install
copy .env.example .env    # Windows
npm run dev
```

The app expects the API to run on `http://localhost:5000` by default. Override
it with `VITE_API_URL` in `frontend/.env`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on <http://localhost:5173> |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Serve the production bundle locally |
| `npm run lint` | Run ESLint |

## Structure

```
src/
├── components/     Layout, navbar, notes, dialogs and UI primitives
├── context/        Auth, theme and toast providers (plus their contexts)
├── hooks/          useAuth, useTheme, useToast
├── pages/          Landing, login, register, dashboard, 404
├── services/       Axios client and per-feature API modules
├── utils/          Date and text formatting helpers
├── App.jsx         Providers + router
└── index.css       Tailwind entry, dark variant, base styles
```

## Theming

Three modes — `light`, `dark` and `system` — are stored in `localStorage` under
`notiva-theme`. The active mode is applied as a `.dark` class on `<html>`, which
Tailwind's `@custom-variant dark` maps to the `dark:` utilities. `system` tracks
the OS preference live via `matchMedia`.

## Authentication

`AuthContext` owns the session:

- the JWT is kept in `localStorage` under `notiva-token`
- the Axios request interceptor attaches `Authorization: Bearer <token>`
- the response interceptor clears the session on an unexpected `401` and
  broadcasts `notiva:auth-expired`, which returns the user to the login screen
- `ProtectedRoute` guards `/dashboard`
