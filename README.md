# 📋 Task Management Platform API

A production-grade, Trello-like RESTful API built with modern TypeScript patterns.

## Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js 20+ |
| **Framework** | [Hono](https://hono.dev) — ultrafast, edge-ready web framework |
| **Language** | TypeScript 5.9 (strict mode) |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team) — type-safe, SQL-like |
| **Database** | MySQL 8.0 |
| **Cache** | Redis 7 |
| **Validation** | [Zod](https://zod.dev) — schema-first input validation |
| **Logging** | [Pino](https://getpino.io) — structured JSON logging |
| **Linting** | ESLint 9 (flat config) + Prettier |
| **Testing** | Vitest |
| **Dev Server** | tsx (watch mode with hot reload) |

## Architecture & Design Patterns

```
Routes → Services → Repositories → DB/Schema
```

| Pattern | Description |
|---|---|
| **Repository** | Data access layer separated from business logic |
| **DTO** | Response transformers — controls exactly what data is exposed |
| **Dependency Injection** | Factory functions + centralized container |
| **Result Pattern** | `ok(data)` / `err(error)` instead of throwing |

## Project Structure

```
src/
├── index.ts                  # Entry point + graceful shutdown
├── app.ts                    # Hono app + middleware stack
├── container.ts              # DI wiring (repos → services)
│
├── config/
│   ├── env.ts                # Environment validation (Zod)
│   └── database.ts           # MySQL connection pool (Drizzle)
│
├── db/
│   ├── schema/               # Drizzle table definitions (11 tables)
│   │   ├── users.ts
│   │   ├── boards.ts
│   │   ├── board-members.ts
│   │   ├── lists.ts
│   │   ├── cards.ts
│   │   ├── labels.ts
│   │   ├── card-labels.ts
│   │   ├── comments.ts
│   │   ├── attachments.ts
│   │   ├── activity-logs.ts
│   │   ├── refresh-tokens.ts
│   │   ├── relations.ts      # Centralized relations (no circular imports)
│   │   └── index.ts
│   └── factories/            # Test data builders
│
├── repositories/             # Data access (DB queries only)
│   ├── board.repository.ts
│   ├── list.repository.ts
│   └── card.repository.ts
│
├── services/                 # Business logic + Result pattern
│   ├── board.service.ts
│   ├── list.service.ts
│   └── card.service.ts
│
├── dtos/                     # Response transformers (typed from repo returns)
│   └── index.ts
│
├── routes/                   # HTTP handlers (thin — validate, call service, respond)
│   ├── boards.routes.ts
│   ├── lists.routes.ts
│   └── cards.routes.ts
│
├── middleware/
│   ├── request-id.ts         # X-Request-Id tracing (nanoid)
│   ├── request-logger.ts     # Structured request/response logging
│   └── error-handler.ts      # Global error → JSON response
│
├── lib/
│   ├── logger.ts             # Pino logger instance
│   ├── errors.ts             # AppError hierarchy (400–500)
│   ├── result.ts             # Result monad (ok/err)
│   └── response.ts           # sendSuccess / sendError helpers
│
├── validators/               # Zod schemas for all inputs
│   └── index.ts
│
└── types/                    # Shared TypeScript types
    └── index.ts
```

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

### Health Check

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Server health + uptime |

### Boards

| Method | Path | Description |
|---|---|---|
| GET | `/boards` | List boards (paginated) |
| GET | `/boards/:id` | Board detail with lists, cards, members |
| POST | `/boards` | Create board |
| PATCH | `/boards/:id` | Update board |
| DELETE | `/boards/:id` | Delete board |

### Lists

| Method | Path | Description |
|---|---|---|
| GET | `/boards/:boardId/lists` | All lists in a board |
| GET | `/boards/:boardId/lists/:id` | List detail with cards |
| POST | `/boards/:boardId/lists` | Create list |
| PATCH | `/boards/:boardId/lists/:id` | Update list |
| DELETE | `/boards/:boardId/lists/:id` | Delete list |
| PUT | `/boards/:boardId/lists/reorder` | Reorder lists |

### Cards

| Method | Path | Description |
|---|---|---|
| GET | `/lists/:listId/cards` | All cards in a list (paginated) |
| GET | `/lists/:listId/cards/:id` | Card detail with labels, comments, assignee |
| POST | `/lists/:listId/cards` | Create card |
| PATCH | `/lists/:listId/cards/:id` | Update card |
| DELETE | `/lists/:listId/cards/:id` | Delete card |
| PUT | `/lists/:listId/cards/:id/move` | Move card to another list |
| PUT | `/lists/:listId/cards/reorder` | Reorder cards |

### Response Format

All endpoints return a consistent response shape:

```json
{
  "success": true,
  "data": { ... },
  "requestId": "abc123"
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Board not found"
  },
  "requestId": "abc123"
}
```

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **Docker** (for MySQL + Redis)
- **npm**

### 1. Clone & Install

```bash
git clone https://github.com/Windaroundd/Task-Management-API.git
cd Task-Management-API
npm install
```

### 2. Start MySQL & Redis

```bash
docker compose up -d
```

This starts:
- **MySQL 8.0** on port `3306` (user: `root`, password: `password`, db: `task_management`)
- **Redis 7** on port `6379`

### 3. Configure Environment

```bash
cp .env.example .env
```

The defaults in `.env.example` match the Docker Compose setup, so no changes needed for local dev.

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` / `production` / `test` |
| `PORT` | `3000` | Server port |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | `password` | MySQL password |
| `DB_NAME` | `task_management` | MySQL database name |
| `JWT_SECRET` | — | JWT signing secret (≥ 16 chars) |
| `JWT_EXPIRES_IN` | `15m` | Access token expiry |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Refresh token expiry |
| `REDIS_HOST` | `localhost` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `LOG_LEVEL` | `debug` | Pino log level |

### 4. Push Database Schema

```bash
npm run db:push
```

This creates all 11 tables in MySQL using Drizzle Kit's `push` command.

### 5. Start Dev Server

```bash
npm run dev
```

Server runs on `http://localhost:3000` with hot reload.

### 6. Verify

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "timestamp": "2026-02-11T14:30:00.000Z",
  "uptime": 1.23
}
```

## Available Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `tsx watch` | Start dev server with hot reload |
| `npm run build` | `tsc` | Compile TypeScript |
| `npm start` | `node dist/index.js` | Run production build |
| `npm run db:generate` | `drizzle-kit generate` | Generate SQL migrations |
| `npm run db:migrate` | `drizzle-kit migrate` | Run pending migrations |
| `npm run db:push` | `drizzle-kit push` | Push schema directly (dev) |
| `npm run db:studio` | `drizzle-kit studio` | Open Drizzle Studio GUI |
| `npm test` | `vitest` | Run tests |
| `npm run lint` | `eslint src/` | Lint TypeScript code |
| `npm run format` | `prettier --write src/` | Format code |

## Database Schema

```
┌──────────┐    ┌───────────────┐    ┌──────────┐
│  users   │────│ board_members │────│  boards  │
└──────────┘    └───────────────┘    └──────────┘
                                          │
                                     ┌────┴────┐
                                     │  lists   │
                                     └────┬────┘
                                          │
                      ┌───────────────────┼───────────────────┐
                 ┌────┴────┐         ┌────┴────┐         ┌────┴────┐
                 │  cards   │────────│comments │         │  labels │
                 └────┬────┘         └─────────┘         └────┬────┘
                      │                                       │
                 ┌────┴────┐                            ┌─────┴─────┐
                 │attachments│                          │ card_labels│
                 └──────────┘                           └───────────┘
```

Additional tables: `refresh_tokens`, `activity_logs`

## License

ISC
