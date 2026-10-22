# NOTIVA — Backend

Express + MongoDB REST API for the [NOTIVA](../README.md) note taking app.

The complete API reference lives in the [root README](../README.md#api-reference).

## Setup

```bash
npm install
copy .env.example .env    # Windows
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the API server |
| `npm run dev` | Start with automatic restart on file changes (`node --watch`) |
| `npm test` | Run the API test suite |

## Tests

The suite runs against an isolated in-memory MongoDB instance when
`mongodb-memory-server` can start one, and falls back to the local MongoDB
server (`notiva-test` database) otherwise.

```bash
npm test
```

Set `TEST_MONGODB_URI` to point the fallback at a different server.

## Layout

```
config/       env loading + validation, database connection
controllers/  request handlers for auth and notes
middleware/   JWT guard, sanitiser, JSON 404 + global error handler
models/       Mongoose schemas (User, Note)
routes/       Express routers mounted in app.js
utils/        shared validation helpers
tests/        node:test + Supertest API tests
app.js        builds and exports the Express app (used by the tests)
server.js     connects to MongoDB and starts listening
```

`app.js` and `server.js` are separate so the test suite can mount the app
without opening a port.

## Environment variables

See `.env.example` — variable names only, never commit real values.

| Variable | Required | Default |
| --- | --- | --- |
| `PORT` | No | `5000` |
| `NODE_ENV` | No | `development` |
| `MONGODB_URI` | **Yes** | — |
| `JWT_SECRET` | **Yes** | — (min. 32 characters) |
| `JWT_EXPIRES_IN` | No | `1d` |
| `CORS_ORIGINS` | No | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MINUTES` | No | `15` |
| `RATE_LIMIT_MAX` | No | `300` |
| `AUTH_RATE_LIMIT_MAX` | No | `20` |
