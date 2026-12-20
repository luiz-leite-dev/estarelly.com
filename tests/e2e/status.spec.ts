import { expect, test } from '@playwright/test'

test('status retorna horário e métricas do PostgreSQL em execução', async ({ request }) => {
  const response = await request.get('/api/v1/status')

  expect(response.ok()).toBeTruthy()

  const status = await response.json()
  expect(status).toEqual({
    timestamp: expect.any(String),
    database: {
      version: expect.any(String),
      maxConnections: expect.any(Number),
      openClientConnections: expect.any(Number),
    },
  })
  expect(Number.isNaN(Date.parse(status.timestamp))).toBe(false)
  expect(status.database.version).toMatch(/PostgreSQL/i)
  expect(status.database.maxConnections).toBeGreaterThan(0)
  expect(status.database.openClientConnections).toBeGreaterThan(0)
  expect(status.database.openClientConnections).toBeLessThanOrEqual(status.database.maxConnections)
})
