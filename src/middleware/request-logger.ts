import type { Context, Next } from 'hono'
import { logger as pinoLogger } from '@/lib/logger'

/**
 * HTTP request/response logger middleware.
 * Logs incoming requests and their response times with structured data.
 */
export async function requestLogger(c: Context, next: Next) {
  const start = Date.now()
  const requestId = c.get('requestId') as string | undefined
  const method = c.req.method
  const path = c.req.path
  const userAgent = c.req.header('user-agent')

  const log = pinoLogger.child({
    requestId,
    method,
    path,
  })

  log.info({ userAgent }, '→ Incoming request')

  await next()

  const duration = Date.now() - start
  const status = c.res.status

  const logMethod = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info'

  log[logMethod](
    {
      status,
      duration: `${duration}ms`,
    },
    `← ${method} ${path} ${status} ${duration}ms`,
  )
}
