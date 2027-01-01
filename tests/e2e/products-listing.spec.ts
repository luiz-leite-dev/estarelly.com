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
  expensive: `Túnica Lunar ${suffix}`,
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
      `e2e-tunica-${suffix}`,
      'Descrição de túnica para teste de busca',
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

  await pool.query(
    `INSERT INTO app.product_variants (product_id, sku, size, color, stock)
     VALUES ($1, $2, 'M', 'Verde', 2)`,
    [products.rows[0].id, `e2e-${suffix}`],
  )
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

  await page.getByRole('searchbox', { name: 'Buscar no atelier' }).fill(productNames.expensive)
  await page.getByRole('button', { name: 'Buscar' }).click()

  await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe(productNames.expensive)
  await expect(page.getByRole('heading', { name: productNames.expensive })).toBeVisible()
  await expect(page.locator('.catalog-grid article')).toHaveCount(1)
  await expect(page.locator('.catalog-grid article').getByText('Feito sob encomenda')).toBeVisible()
  await expect(page.locator('.catalog-grid article a[tabindex="-1"]')).toHaveCount(1)
})

test('filtra por categoria e ordena pelo menor preço', async ({ page }) => {
  await page.goto('/produtos')

  await page.getByLabel('Categoria').selectOption(categorySlug)
  await page.getByLabel('Ordenar por').selectOption('price_asc')

  await expect.poll(() => new URL(page.url()).searchParams.get('category')).toBe(categorySlug)
  await expect.poll(() => new URL(page.url()).searchParams.get('sort')).toBe('price_asc')
  await expect(page.locator('.catalog-grid article')).toHaveCount(2)
  await expect(page.locator('.catalog-grid article h2').nth(0)).toHaveText(productNames.inexpensive)
  await expect(page.locator('.catalog-grid article h2').nth(1)).toHaveText(productNames.expensive)
})

test('busca sem acento e relaciona capa com manto', async ({ page }) => {
  await page.goto('/produtos')
  await page.getByRole('searchbox', { name: 'Buscar no atelier' }).fill('tunica')
  await page.getByRole('button', { name: 'Buscar' }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('tunica')
  await expect(page.getByRole('heading', { name: productNames.expensive })).toBeVisible()

  await page.getByRole('searchbox', { name: 'Buscar no atelier' }).fill('capa')
  await page.getByRole('button', { name: 'Buscar' }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('capa')
  await expect(page.getByRole('heading', { name: productNames.inexpensive })).toBeVisible()
})

test('preserva tamanho e cor na URL e nos resultados', async ({ page }) => {
  await page.goto('/produtos')
  await page.getByLabel('Categoria').selectOption(categorySlug)
  await page.getByLabel('Tamanho').selectOption('M')
  await page.getByLabel('Cor').selectOption('Verde')

  await expect.poll(() => new URL(page.url()).searchParams.get('color')).toBe('Verde')
  const currentUrl = new URL(page.url())
  expect(currentUrl.searchParams.get('category')).toBe(categorySlug)
  expect(currentUrl.searchParams.get('size')).toBe('M')
  expect(currentUrl.searchParams.get('color')).toBe('Verde')
  await expect(page.locator('.catalog-grid article')).toHaveCount(1)
  await expect(page.locator('.catalog-grid article h2')).toHaveText(productNames.expensive)
})

test('mantém favoritos de visitante depois de recarregar', async ({ page }) => {
  await page.goto('/produtos')
  const favorite = page.getByRole('button', {
    name: `Salvar ${productNames.expensive} nos favoritos`,
  })
  await favorite.click()
  await expect(
    page.getByRole('button', { name: `Remover ${productNames.expensive} dos favoritos` }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(
    page.getByRole('button', { name: `Remover ${productNames.expensive} dos favoritos` }),
  ).toHaveAttribute('aria-pressed', 'true')
})

test('ignora favoritos órfãos na contagem e na lista', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('estarelly:favorites:v1', JSON.stringify(['produto-removido']))
  })
  await page.goto('/produtos')

  const favoritesButton = page.getByRole('button', { name: 'Favoritos (0)' })
  await expect(favoritesButton).toBeVisible()
  await favoritesButton.click()
  await expect(
    page.getByRole('heading', { name: 'Nenhuma peça por aqui com essa combinação' }),
  ).toBeVisible()
})

test('mostra sugestões quando a busca não encontra peças', async ({ page }) => {
  await page.goto('/produtos?q=palavra-inexistente-para-teste')
  await expect(
    page.getByRole('heading', { name: 'Nenhuma peça por aqui com essa combinação' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ver todas as peças' })).toBeVisible()
})

test('oculta categorias vazias no filtro e nas sugestões', async ({ page }) => {
  const emptySlug = `e2e-vazia-${suffix}`
  const emptyName = `Categoria Vazia E2E ${suffix}`
  const inserted = await pool.query<{ id: string }>(
    'INSERT INTO app.categories (name, slug) VALUES ($1, $2) RETURNING id',
    [emptyName, emptySlug],
  )
  categoryIds.push(inserted.rows[0].id)

  await page.goto('/produtos')
  const categoryOptions = await page.getByLabel('Categoria').locator('option').allTextContents()
  expect(categoryOptions).not.toContain(emptyName)

  await page.goto('/produtos?q=palavra-inexistente-para-teste')
  await expect(page.getByRole('button', { name: emptyName })).toHaveCount(0)
})

test('faixa de preço inválida explica o estado e preserva resultados', async ({ page }) => {
  await page.goto('/produtos?min=200&max=100')
  await expect(page.locator('.catalog-price-error')).toHaveText(
    'O preço mínimo não pode ser maior que o máximo.',
  )
  await expect(page.locator('.catalog-grid article')).toHaveCount(3)
})

test('gaveta de filtros abre e fecha por teclado com foco restaurado', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/produtos')
  const trigger = page.getByRole('button', { name: 'Filtros' })
  await trigger.click()

  const dialog = page.getByRole('dialog', { name: 'Refinar peças' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Fechar filtros' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})
