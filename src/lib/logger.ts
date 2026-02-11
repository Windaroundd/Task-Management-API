import pino from 'pino'
import { env } from '@/config/env'

export const logger = pino({
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
  // Production: structured JSON logs
  ...(env.NODE_ENV === 'production' && {
    formatters: {
      level: (label: string) => ({ level: label }),
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  }),
  base: {
    env: env.NODE_ENV,
  },
})

/**
 * Create a child logger with additional context
 * Use this to add request-specific or module-specific context
 */
export function createChildLogger(bindings: Record<string, unknown>) {
  return logger.child(bindings)
}
