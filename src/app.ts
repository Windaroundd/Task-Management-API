import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { requestId } from '@/middleware/request-id'
import { requestLogger } from '@/middleware/request-logger'
import { errorHandler } from '@/middleware/error-handler'
import { boardRoutes } from '@/routes/boards.routes'
import { listRoutes } from '@/routes/lists.routes'
import { cardRoutes } from '@/routes/cards.routes'
import type { AppVariables } from '@/types'

const app = new Hono<{ Variables: AppVariables }>()

// ── Global Middleware ─────────────────────────────────────────────────

// CORS
app.use(
  '/*',
  cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposeHeaders: ['X-Request-Id'],
    maxAge: 86400,
    credentials: true,
  }),
)

// Request ID tracing
app.use('/*', requestId)

// Request logging
app.use('/*', requestLogger)

// ── Health Check ──────────────────────────────────────────────────────

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// ── API Routes ────────────────────────────────────────────────────────

const api = new Hono()

api.route('/boards', boardRoutes)
api.route('/boards/:boardId/lists', listRoutes)
api.route('/lists/:listId/cards', cardRoutes)

app.route('/api/v1', api)

// ── 404 Handler ───────────────────────────────────────────────────────

app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${c.req.method} ${c.req.path} not found`,
      },
      requestId: c.get('requestId'),
    },
    404,
  )
})

// ── Global Error Handler ──────────────────────────────────────────────

app.onError(errorHandler)

export { app }
