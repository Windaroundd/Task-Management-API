/**
 * Shared types used across the application
 */

/**
 * Type helper for Hono context variables.
 * Extend this as new middleware adds variables to the context.
 */
export interface AppVariables {
  requestId: string
  userId?: number
}
