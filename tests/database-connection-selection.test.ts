import { afterEach, expect, test, vi } from 'vitest'

const { getCloudflareContext } = vi.hoisted(() => ({
  getCloudflareContext: vi.fn(),
}))

vi.mock('@opennextjs/cloudflare', () => ({ getCloudflareContext }))
vi.mock('pg', () => ({
  Pool: class MockPool {
    connectionString: string

    constructor(options: { connectionString: string }) {
      this.connectionString = options.connectionString
    }
  },
}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
  getCloudflareContext.mockReset()
})

test('usa a conexão do Hyperdrive em produção na Cloudflare', async () => {
  const hyperdriveConnection = 'postgres://hyperdrive.example/estarelly'
  getCloudflareContext.mockReturnValue({
    env: { HYPERDRIVE: { connectionString: hyperdriveConnection } },
  })
  vi.stubEnv('APP_ENV', 'production')

  const { getPool } = await import('../src/db/client')
  const pool = getPool() as unknown as { connectionString: string }

  expect(pool.connectionString).toBe(hyperdriveConnection)
  expect(getCloudflareContext).toHaveBeenCalledOnce()
})

test('usa DATABASE_URL no Preview da Vercel e no ambiente local', async () => {
  const databaseUrl = 'postgres://database.example/estarelly'
  vi.stubEnv('DATABASE_URL', databaseUrl)
  vi.stubEnv('VERCEL_ENV', 'preview')

  const { getPool } = await import('../src/db/client')
  const pool = getPool() as unknown as { connectionString: string }

  expect(pool.connectionString).toBe(databaseUrl)
  expect(getCloudflareContext).not.toHaveBeenCalled()
})
