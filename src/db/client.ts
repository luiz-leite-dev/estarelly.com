import { getCloudflareContext } from '@opennextjs/cloudflare'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

let pool: Pool | undefined
let database: NodePgDatabase | undefined

function isCloudflareEnvironment(): boolean {
  return process.env.APP_ENV === 'production' || process.env.APP_ENV === 'staging'
}

function getDatabaseUrl(): string {
  if (isCloudflareEnvironment()) {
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

function createPool(): Pool {
  return new Pool({
    connectionString: getDatabaseUrl(),
    max: 5,
    connectionTimeoutMillis: 10_000,
    query_timeout: 15_000,
  })
}

export function getPool(): Pool {
  pool ??= createPool()

  return pool
}

export function getDb(): NodePgDatabase {
  database ??= drizzle(getPool())
  return database
}

/**
 * Executa consultas com um pool válido para a requisição atual.
 *
 * Na Cloudflare (staging/produção via Hyperdrive), cada requisição cria e
 * encerra o próprio pool: conexões abertas numa requisição do Worker não
 * podem ser reutilizadas em outra, e o pool global reaproveitava conexão
 * morta, travando a consulta até o runtime cancelar a requisição
 * (ADR 0013). Quem mantém o pool real de conexões é o Hyperdrive, então
 * criar um pool por requisição é barato.
 *
 * Fora da Cloudflare (local e Preview da Vercel), reutiliza o pool global,
 * que é o padrão correto nesses ambientes.
 */
export async function withPool<T>(run: (pool: Pool) => Promise<T>): Promise<T> {
  if (!isCloudflareEnvironment()) {
    return run(getPool())
  }

  const requestPool = createPool()

  try {
    return await run(requestPool)
  } finally {
    await requestPool.end()
  }
}
