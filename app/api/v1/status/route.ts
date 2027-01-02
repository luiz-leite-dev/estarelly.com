import { NextResponse } from 'next/server'
import { withPool } from '@/src/db/client'

export const dynamic = 'force-dynamic'

export async function GET() {
  const result = await withPool((pool) =>
    pool.query<{
      version: string
      max_connections: string
      open_client_connections: string
    }>(`
    SELECT
      version() AS version,
      current_setting('max_connections') AS max_connections,
      (
        SELECT count(*)
        FROM pg_stat_activity
        WHERE datname = current_database()
          AND backend_type = 'client backend'
      ) AS open_client_connections
    `),
  )
  const database = result.rows[0]

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    database: {
      version: database.version,
      maxConnections: Number(database.max_connections),
      openClientConnections: Number(database.open_client_connections),
    },
  })
}
