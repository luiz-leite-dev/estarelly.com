import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

let pool: Pool | undefined
let database: NodePgDatabase | undefined

function getDatabaseUrl(): string {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('A variável DATABASE_URL precisa estar configurada.')
  }

  return connectionString
}

export function getPool(): Pool {
  pool ??= new Pool({
    connectionString: getDatabaseUrl(),
    max: 5,
  })

  return pool
}

export function getDb(): NodePgDatabase {
  database ??= drizzle(getPool())
  return database
}
