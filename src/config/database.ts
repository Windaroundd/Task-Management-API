import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { env } from './env'
import { logger } from '@/lib/logger'
import * as schema from '@/db/schema'

const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
})

export const db = drizzle(pool, {
  schema,
  mode: 'default',
  logger: env.NODE_ENV === 'development',
})

export async function checkDatabaseConnection(): Promise<void> {
  try {
    const connection = await pool.getConnection()
    await connection.ping()
    connection.release()
    logger.info('✅ Database connected successfully')
  } catch (error) {
    logger.fatal({ err: error }, '❌ Database connection failed')
    process.exit(1)
  }
}

export async function closeDatabaseConnection(): Promise<void> {
  await pool.end()
  logger.info('Database connection pool closed')
}
