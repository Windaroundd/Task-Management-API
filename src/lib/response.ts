/**
 * Route response helpers
 *
 * Centralized helpers to produce consistent JSON responses
 * and handle the Result pattern in route handlers.
 * This eliminates copy-paste error handling across routes.
 */

import type { Context } from 'hono'
import type { AppError } from '@/lib/errors'
import type { AppVariables } from '@/types'

type AppContext = Context<{ Variables: AppVariables }>

/**
 * Standard success response shape
 */
interface SuccessResponse<T> {
  success: true
  data: T
  requestId: string
}

/**
 * Standard error response shape
 */
interface ErrorResponseBody {
  success: false
  error: {
    code: string
    message: string
  }
  requestId: string
}

/**
 * Handle a failed Result — returns a JSON error response.
 *
 * @example
 * const result = await boardService.getById(id)
 * if (!result.ok) return sendError(c, result.error)
 */
export function sendError(c: AppContext, error: AppError) {
  return c.json<ErrorResponseBody>(
    {
      success: false,
      error: {
        code: error.code,
        message: error.message,
      },
      requestId: c.get('requestId'),
    },
    error.statusCode as 400,
  )
}

/**
 * Send a standard success response with `{ success, data, requestId }`.
 *
 * @example
 * return sendSuccess(c, result.data)
 * return sendSuccess(c, result.data, 201)
 */
export function sendSuccess<T>(
  c: AppContext,
  data: T,
  status: 200 | 201 = 200,
) {
  return c.json<SuccessResponse<T>>(
    {
      success: true,
      data,
      requestId: c.get('requestId'),
    },
    status,
  )
}
