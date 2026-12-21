import { expect, test } from '@playwright/test'

test('a página de diagnóstico responde após consultar SELECT 1 no PostgreSQL', async ({ page }) => {
  const response = await page.goto('/cloudflare-check')

  expect(response?.ok()).toBeTruthy()
  await expect(page.getByRole('heading', { name: 'Conexão com PostgreSQL' })).toBeVisible()
  await expect(page.getByText('SELECT 1 retornou 1')).toBeVisible()
})
