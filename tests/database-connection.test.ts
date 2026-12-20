import { afterAll, expect, test } from 'vitest'
import { getPool } from '../src/db/client'

afterAll(async () => {
  await getPool().end()
})

test('conecta ao Postgres local pelo cliente centralizado', async () => {
  const result = await getPool().query<{ database: string; schema_exists: boolean }>(
    `SELECT current_database() AS database,
      EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'app') AS schema_exists`,
  )

  expect(result.rows[0]?.database).toBe('estarelly')
  expect(result.rows[0]?.schema_exists).toBe(true)
})
