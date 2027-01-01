import { randomUUID } from 'node:crypto'
import { afterAll, expect, test } from 'vitest'
import { getPool } from '../src/db/client'

const createdProductIds: string[] = []
const createdCategorySlugs = new Set<string>()

afterAll(async () => {
  const pool = getPool()
  if (createdProductIds.length > 0) {
    await pool.query('DELETE FROM app.products WHERE id = ANY($1::uuid[])', [createdProductIds])
  }
  if (createdCategorySlugs.size > 0) {
    await pool.query(
      `DELETE FROM app.categories c
       WHERE c.slug = ANY($1::text[])
         AND NOT EXISTS (SELECT 1 FROM app.products p WHERE p.category_id = c.id)`,
      [[...createdCategorySlugs]],
    )
  }
  await pool.end()
})

test('recategorização cria as 6 categorias, move os 9 produtos preservando variantes/imagens e remove antigas vazias de forma idempotente', async () => {
  const {
    CATALOG_CATEGORIES,
    LEGACY_CATEGORY_SLUGS,
    PRODUCT_CATEGORY_BY_SLUG,
    applyCategoryRedesign,
  } = await import('../src/catalog/categories.mjs')

  expect(CATALOG_CATEGORIES).toEqual([
    { name: 'Vestidos', slug: 'vestidos' },
    { name: 'Túnicas e Batas', slug: 'tunicas-e-batas' },
    { name: 'Capas e Hoods', slug: 'capas-e-hoods' },
    { name: 'Coletes e Jubões', slug: 'coletes-e-juboes' },
    { name: 'Conjuntos e Trajes', slug: 'conjuntos-e-trajes' },
    { name: 'Acessórios', slug: 'acessorios' },
  ])
  expect(LEGACY_CATEGORY_SLUGS).toEqual(['medieval', 'tunica', 'sem-categoria'])

  const pool = getPool()
  const client = await pool.connect()
  const suffix = randomUUID()
  const sampleProducts = [
    { name: 'Vestido Ébano', slug: 'vestido-ebano', oldSlug: 'medieval', expected: 'vestidos' },
    {
      name: 'Vestido Elidriana',
      slug: 'vestido-elidriana',
      oldSlug: 'medieval',
      expected: 'vestidos',
    },
    {
      name: 'Vestido Tharamor',
      slug: 'vestido-tharamor',
      oldSlug: 'medieval',
      expected: 'vestidos',
    },
    {
      name: 'Vestido Merida',
      slug: 'vestido-merida',
      oldSlug: 'sem-categoria',
      expected: 'vestidos',
    },
    {
      name: 'Bata Durnheim',
      slug: 'bata-durnheim',
      oldSlug: 'medieval',
      expected: 'tunicas-e-batas',
    },
    {
      name: 'Bata de Skarn',
      slug: 'bata-de-skarn',
      oldSlug: 'medieval',
      expected: 'tunicas-e-batas',
    },
    { name: 'Bata Aegir', slug: 'bata-aegir', oldSlug: 'medieval', expected: 'tunicas-e-batas' },
    { name: 'Bata Legado', slug: 'bata-legado', oldSlug: 'medieval', expected: 'tunicas-e-batas' },
    {
      name: 'Túnica de Eldor',
      slug: 'tunica-de-eldor',
      oldSlug: 'tunica',
      expected: 'tunicas-e-batas',
    },
  ]

  // Verifica se algum slug dos 9 produtos já existe no banco local para não sobrescrever dados pré-existentes.
  const existingCheck = await client.query<{ slug: string }>(
    'SELECT slug FROM app.products WHERE slug = ANY($1::text[])',
    [sampleProducts.map((p) => p.slug)],
  )
  const existingSlugs = new Set(existingCheck.rows.map((r) => r.slug))

  try {
    expect(Object.keys(PRODUCT_CATEGORY_BY_SLUG)).toHaveLength(9)

    const legacyIds = new Map<string, string>()
    for (const [name, slug] of [
      ['Medieval', 'medieval'],
      ['Túnica', 'tunica'],
      ['Sem categoria', 'sem-categoria'],
    ]) {
      const result = await client.query<{ id: string }>(
        `INSERT INTO app.categories (name, slug)
         VALUES ($1, $2)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [name, slug],
      )
      legacyIds.set(slug, result.rows[0].id)
      createdCategorySlugs.add(slug)
    }

    for (const category of CATALOG_CATEGORIES) {
      createdCategorySlugs.add(category.slug)
    }

    const insertedIdsBySlug = new Map<string, string>()
    for (const item of sampleProducts) {
      if (existingSlugs.has(item.slug)) continue
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO app.products (category_id, name, slug, price)
         VALUES ($1, $2, $3, '199.90')
         RETURNING id`,
        [legacyIds.get(item.oldSlug), item.name, item.slug],
      )
      const productId = inserted.rows[0].id
      createdProductIds.push(productId)
      insertedIdsBySlug.set(item.slug, productId)

      await client.query(
        `INSERT INTO app.product_variants (product_id, sku, stock)
         VALUES ($1, $2, 1)`,
        [productId, `sku-${item.slug}-${suffix}`],
      )
      await client.query(
        `INSERT INTO app.product_images (product_id, storage_key, alt_text, position)
         VALUES ($1, $2, $3, 0)`,
        [productId, `https://cdn.exemplo/${item.slug}.jpg`, item.name],
      )
    }

    // Adiciona um produto extra em 'sem-categoria' para garantir que categoria NÃO vazia é preservada.
    const orphanSlug = `peca-extra-${suffix}`
    const orphan = await client.query<{ id: string }>(
      `INSERT INTO app.products (category_id, name, slug, price)
       VALUES ($1, $2, $3, '99.90')
       RETURNING id`,
      [legacyIds.get('sem-categoria'), `Peça Extra ${suffix}`, orphanSlug],
    )
    createdProductIds.push(orphan.rows[0].id)

    // 1ª execução
    const firstRun = await applyCategoryRedesign(client)
    expect(firstRun.categoriesEnsured).toBe(6)
    expect(firstRun.removedLegacyCategories).toEqual(['medieval', 'tunica'])
    expect(firstRun.keptLegacyCategories).toEqual(['sem-categoria'])

    // Confere os 9 produtos nas categorias novas e com variantes e imagens intactas
    const productsResult = await client.query<{
      slug: string
      category_slug: string
      variants: string
      images: string
    }>(
      `SELECT p.slug, c.slug AS category_slug,
         (SELECT count(*) FROM app.product_variants v WHERE v.product_id = p.id)::text AS variants,
         (SELECT count(*) FROM app.product_images i WHERE i.product_id = p.id)::text AS images
       FROM app.products p
       JOIN app.categories c ON c.id = p.category_id
       WHERE p.slug = ANY($1::text[])`,
      [sampleProducts.map((p) => p.slug)],
    )
    expect(productsResult.rows).toHaveLength(9)
    for (const item of sampleProducts) {
      const row = productsResult.rows.find((r) => r.slug === item.slug)
      expect(row?.category_slug).toBe(item.expected)
      if (insertedIdsBySlug.has(item.slug)) {
        expect(row?.variants).toBe('1')
        expect(row?.images).toBe('1')
      }
    }

    // 2ª execução (idempotência: não duplica categorias nem falha nem altera produtos)
    const secondRun = await applyCategoryRedesign(client)
    expect(secondRun.categoriesEnsured).toBe(6)
    expect(secondRun.recategorizedProducts).toBe(0)
    expect(secondRun.removedLegacyCategories).toEqual([])
    expect(secondRun.keptLegacyCategories).toEqual(['sem-categoria'])

    const catCount = await client.query<{ slug: string; total: string }>(
      `SELECT slug, count(*)::text AS total
       FROM app.categories
       WHERE slug = ANY($1::text[])
       GROUP BY slug`,
      [CATALOG_CATEGORIES.map((c) => c.slug)],
    )
    expect(catCount.rows).toHaveLength(6)
    for (const row of catCount.rows) {
      expect(row.total).toBe('1')
    }

    // Remove o produto extra e verifica que na 3ª execução 'sem-categoria' é removida com segurança.
    await client.query('DELETE FROM app.products WHERE id = $1', [orphan.rows[0].id])
    const thirdRun = await applyCategoryRedesign(client)
    expect(thirdRun.removedLegacyCategories).toEqual(['sem-categoria'])
    expect(thirdRun.keptLegacyCategories).toEqual([])
  } finally {
    client.release()
  }
})
