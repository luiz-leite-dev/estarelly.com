import { getCloudflareContext } from '@opennextjs/cloudflare'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

let pool: Pool | undefined
let database: NodePgDatabase | undefined

function getDatabaseUrl(): string {
  if (process.env.APP_ENV === 'production' || process.env.APP_ENV === 'staging') {
    const { env } = getCloudflareContext()
    const connectionString = env.HYPERDRIVE?.connectionString

    if (!connectionString) {
      throw new Error('O binding HYPERDRIVE precisa estar configurado na Cloudflare.')
    }

    return connectionString
  }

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
