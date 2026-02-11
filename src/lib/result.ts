/**
 * Result type for explicit error handling.
 * Forces callers to check for errors before accessing data.
 *
 * @example
 * const result = await boardService.getById(id)
 * if (!result.ok) {
 *   return c.json({ error: result.error }, result.error.statusCode)
 * }
 * return c.json({ data: result.data })
 */

import type { AppError } from './errors'

export type Result<T, E extends AppError = AppError> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: E }

export function ok<T>(data: T): Result<T, never> {
  return { ok: true, data }
}

export function err<E extends AppError>(error: E): Result<never, E> {
  return { ok: false, error }
}
