import type { Context, Next } from 'hono'
import { nanoid } from 'nanoid'

const REQUEST_ID_HEADER = 'X-Request-Id'

/**
 * Middleware to generate or propagate a unique request ID.
 * If the client sends X-Request-Id, we use it; otherwise we generate one.
 * The ID is stored in the Hono context and returned in the response header.
 */
export async function requestId(c: Context, next: Next) {
  const id = c.req.header(REQUEST_ID_HEADER) || nanoid()
  c.set('requestId', id)
  c.header(REQUEST_ID_HEADER, id)
  await next()
}
