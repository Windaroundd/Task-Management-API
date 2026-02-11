import { serve } from '@hono/node-server'
import { app } from './app'
import { env } from './config/env'
import { checkDatabaseConnection, closeDatabaseConnection } from './config/database'
import { logger } from './lib/logger'

async function main() {
  // Verify database connection before starting
  await checkDatabaseConnection()

  const server = serve(
    {
      fetch: app.fetch,
      port: env.PORT,
    },
    (info) => {
      logger.info(
        {
          port: info.port,
          env: env.NODE_ENV,
        },
        `🚀 Server is running on http://localhost:${info.port}`,
      )
      logger.info(`📋 Health check: http://localhost:${info.port}/health`)
      logger.info(`📡 API base: http://localhost:${info.port}/api/v1`)
    },
  )

  // ── Graceful Shutdown ─────────────────────────────────────────────

  const signals: NodeJS.Signals[] = ['SIGTERM', 'SIGINT']

  for (const signal of signals) {
    process.on(signal, async () => {
      logger.info({ signal }, 'Shutdown signal received')

      // Stop accepting new connections
      server.close(() => {
        logger.info('HTTP server closed')
      })

      // Close database connections
      await closeDatabaseConnection()

      logger.info('Graceful shutdown complete')
      process.exit(0)
    })
  }

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    logger.fatal({ err: error }, 'Uncaught Exception')
    process.exit(1)
  })

  process.on('unhandledRejection', (reason) => {
    logger.fatal({ err: reason }, 'Unhandled Rejection')
    process.exit(1)
  })
}

main().catch((error) => {
  logger.fatal({ err: error }, 'Failed to start server')
  process.exit(1)
})
