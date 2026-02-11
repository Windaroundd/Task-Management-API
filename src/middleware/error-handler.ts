import type { Context } from 'hono'
import { ZodError } from 'zod'
import { AppError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { env } from '@/config/env'

/**
 * Standard API error response format
 */
interface ErrorResponse {
  success: false
  error: {
    code: string
    message: string
    errors?: Record<string, string[]>
    stack?: string
  }
  requestId?: string
}

/**
 * Global error handler.
 * Catches all errors and returns a consistent JSON response.
 */
export function errorHandler(err: Error, c: Context): Response {
  const requestId = c.get('requestId') as string | undefined

  // Zod validation errors
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {}
    for (const issue of err.issues) {
      const path = issue.path.join('.') || '_root'
      if (!fieldErrors[path]) {
        fieldErrors[path] = []
      }
      fieldErrors[path].push(issue.message)
    }
    const validationError = new ValidationError(fieldErrors)
    return c.json<ErrorResponse>(
      {
        success: false,
        error: {
          code: validationError.code,
          message: validationError.message,
          errors: validationError.errors,
        },
        requestId,
      },
      validationError.statusCode as 422,
    )
  }

  // Custom application errors
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error({ err, requestId }, 'Non-operational error occurred')
    } else {
      logger.warn({ err: { message: err.message, code: err.code }, requestId }, err.message)
    }

    const response: ErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
      requestId,
    }

    if (err instanceof ValidationError) {
      response.error.errors = err.errors
    }

    return c.json(response, err.statusCode as 400)
  }

  // Unknown / unexpected errors
  logger.error({ err, requestId }, 'Unhandled error')

  const response: ErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : err.message || 'Unknown error',
      ...(env.NODE_ENV === 'development' && { stack: err.stack }),
    },
    requestId,
  }

  return c.json(response, 500)
}
