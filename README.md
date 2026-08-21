# Personal Finance Tracker

Production-ready MERN monorepo for personal finance management.

## Stack

- **Frontend:** React, Vite, React Router, TanStack Query, React Hook Form, Zod, Tailwind, Recharts
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT, Argon2, Zod, Helmet, CORS, rate limiting
- **All JavaScript** (no TypeScript)

## Features

Auth, transactions (income/expense/transfer), accounts, categories, budgets, savings goals, recurring transactions, subscriptions, bills, dashboard, analytics, reports (CSV/PDF), notifications, CSV import, shared expenses, AI insights, admin panel.

## Quick Start

```bash
# Install dependencies
npm install

# Copy env
cp .env.example .env

# Start MongoDB (or use Docker)
docker compose up mongo -d

# Dev (client + server)
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5001/api

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start client & server |
| `npm run build` | Build all workspaces |
| `npm test` | Run server & client tests |
| `npm run lint` | Lint server & client |

## Docker

```bash
docker compose up --build
```

## Project Structure

```
├── client/          React frontend
├── server/          Express API
├── shared/          Zod schemas & constants
├── docker-compose.yml
└── .env.example
```

## API

All endpoints under `/api` with response format:

```json
{ "success": true, "data": {}, "message": "" }
```

Protected routes require JWT cookie or `Authorization: Bearer <token>`.

## Environment

See `.env.example` for required variables: `MONGODB_URI`, `AUTH_SECRET`, `CLIENT_URL`, etc.

## Tests

```bash
npm test -w server   # Jest + MongoDB Memory Server
npm test -w client   # Vitest
```
