import 'server-only'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as unknown as { __cartzyPool?: Pool }

export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL)

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured')
  }
  return new Pool({ connectionString, max: 5, idleTimeoutMillis: 30_000 })
}

export const pool = isDatabaseConfigured ? (globalForDb.__cartzyPool ?? createPool()) : (null as unknown as Pool)

if (isDatabaseConfigured && process.env.NODE_ENV !== 'production') {
  globalForDb.__cartzyPool = pool
}

export const db = isDatabaseConfigured ? drizzle(pool, { schema }) : (null as unknown as ReturnType<typeof drizzle<typeof schema>>)
