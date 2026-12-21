import { getCloudflareContext } from '@opennextjs/cloudflare'
import { Client } from 'pg'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

async function checkDatabase(): Promise<number> {
  const { env } = getCloudflareContext()
  const connectionString = env.HYPERDRIVE.connectionString

  const client = new Client({ connectionString })

  await client.connect()

  try {
    const result = await client.query<{ result: number }>('SELECT 1 AS result')
    return result.rows[0].result
  } finally {
    await client.end()
  }
}

export default async function CloudflareCheckPage() {
  const result = await checkDatabase()

  return (
    <main>
      <h1>Conexão com PostgreSQL</h1>
      <p>SELECT 1 retornou {result}</p>
    </main>
  )
}
