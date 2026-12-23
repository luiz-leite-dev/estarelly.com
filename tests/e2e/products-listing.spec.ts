import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { Pool } from 'pg'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL precisa estar configurada para os testes de listagem.')
}

const pool = new Pool({ connectionString: databaseUrl, max: 2 })
const suffix = randomUUID()
const categorySlug = `e2e-vestuario-${suffix}`
const otherCategorySlug = `e2e-aderecos-${suffix}`
const productNames = {
  expensive: `Vestido Lunar ${suffix}`,
  inexpensive: `Manto de Veludo ${suffix}`,
  otherCategory: `Broche Celeste ${suffix}`,
}
const categoryIds: string[] = []
const productIds: string[] = []
let primaryCategoryId: string
let otherCategoryId: string

test.beforeAll(async () => {
  const categories = await pool.query<{ id: string; slug: string }>(
    `INSERT INTO app.categories (name, slug)
     VALUES ($1, $2), ($3, $4) RETURNING id, slug`,
    [`Vestidos E2E ${suffix}`, categorySlug, `Adereços E2E ${suffix}`, otherCategorySlug],
  )
  categoryIds.push(...categories.rows.map((row) => row.id))
  primaryCategoryId = categories.rows.find((row) => row.slug === categorySlug)!.id
  otherCategoryId = categories.rows.find((row) => row.slug === otherCategorySlug)!.id

  const products = await pool.query<{ id: string }>(
    `INSERT INTO app.products (category_id, name, slug, description, price)
     VALUES ($1, $2, $3, $4, $5), ($1, $6, $7, $8, $9), ($10, $11, $12, $13, $14)
     RETURNING id`,
    [
      primaryCategoryId,
      productNames.expensive,
      `e2e-vestido-${suffix}`,
      'Descrição de vestido para teste de busca',
      '129.90',
      productNames.inexpensive,
      `e2e-manto-${suffix}`,
      'Descrição de manto para teste de ordenação',
      '89.90',
      otherCategoryId,
      productNames.otherCategory,
      `e2e-broche-${suffix}`,
      'Descrição de adereço para teste de categoria',
      '49.90',
    ],
  )
  productIds.push(...products.rows.map((row) => row.id))
})

test.afterAll(async () => {
  if (productIds.length) {
    await pool.query('DELETE FROM app.products WHERE id = ANY($1::uuid[])', [productIds])
  }
  if (categoryIds.length) {
    await pool.query('DELETE FROM app.categories WHERE id = ANY($1::uuid[])', [categoryIds])
  }
  await pool.end()
})

test('busca produtos pelo nome', async ({ page }) => {
  await page.goto('/produtos')

  await page.getByRole('searchbox', { name: 'Buscar produtos' }).fill(productNames.expensive)
  await page.getByRole('button', { name: 'Aplicar filtros' }).click()

  expect(new URL(page.url()).searchParams.get('q')).toBe(productNames.expensive)
  await expect(page.getByRole('heading', { name: productNames.expensive })).toBeVisible()
  await expect(page.locator('.catalog-grid article')).toHaveCount(1)
})

test('filtra por categoria e ordena pelo menor preço', async ({ page }) => {
  await page.goto('/produtos')

  await page.getByLabel('Categoria').selectOption(categorySlug)
  await page.getByLabel('Ordenar por').selectOption('price_asc')
  await page.getByRole('button', { name: 'Aplicar filtros' }).click()

  expect(new URL(page.url()).searchParams.get('category')).toBe(categorySlug)
  await expect(page.locator('.catalog-grid article')).toHaveCount(2)
  await expect(page.locator('.catalog-grid article h2').nth(0)).toHaveText(productNames.inexpensive)
  await expect(page.locator('.catalog-grid article h2').nth(1)).toHaveText(productNames.expensive)
})
