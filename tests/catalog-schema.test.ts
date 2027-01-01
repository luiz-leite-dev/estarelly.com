import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { afterAll, expect, test } from 'vitest'
import { getDb, getPool } from '../src/db/client'
import { categories, products } from '../src/db/schema'

afterAll(async () => {
  await getPool().end()
})

test('cria e lê categoria, produto, variação, imagem e estoque', async () => {
  const suffix = randomUUID()
  const categorySlug = `categoria-${suffix}`
  const productSlug = `produto-${suffix}`
  const sku = `SKU-${suffix}`
  let categoryId: string | undefined
  let productId: string | undefined

  try {
    const category = await getPool().query<{ id: string }>(
      'INSERT INTO app.categories (name, slug) VALUES ($1, $2) RETURNING id',
      ['Categoria de teste', categorySlug],
    )
    categoryId = category.rows[0].id

    const product = await getPool().query<{ id: string }>(
      `INSERT INTO app.products (category_id, name, slug, description, price)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [categoryId, 'Produto de teste', productSlug, 'Descrição de teste', '125.00'],
    )
    productId = product.rows[0].id

    const variant = await getPool().query<{ id: string }>(
      `INSERT INTO app.product_variants (product_id, sku, size, color, stock)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [productId, sku, 'M', 'Preto', 3],
    )

    await getPool().query(
      `INSERT INTO app.product_images (product_id, storage_key, alt_text, position)
       VALUES ($1, $2, $3, $4)`,
      [productId, `catalogo/${suffix}.webp`, 'Produto de teste em fundo neutro', 0],
    )

    const result = await getPool().query<{
      category_name: string
      product_name: string
      price: string
      sku: string
      size: string
      color: string
      stock: number
      storage_key: string
      alt_text: string
    }>(
      `SELECT c.name AS category_name, p.name AS product_name, p.price,
         v.sku, v.size, v.color, v.stock, i.storage_key, i.alt_text
       FROM app.products p
       JOIN app.categories c ON c.id = p.category_id
       JOIN app.product_variants v ON v.product_id = p.id
       JOIN app.product_images i ON i.product_id = p.id
       WHERE p.id = $1 AND v.id = $2`,
      [productId, variant.rows[0].id],
    )

    expect(result.rows[0]).toMatchObject({
      category_name: 'Categoria de teste',
      product_name: 'Produto de teste',
      price: '125.00',
      sku,
      size: 'M',
      color: 'Preto',
      stock: 3,
      storage_key: `catalogo/${suffix}.webp`,
      alt_text: 'Produto de teste em fundo neutro',
    })

    const priceColumn = await getPool().query<{
      data_type: string
      numeric_precision: string
      numeric_scale: string
    }>(
      `SELECT data_type, numeric_precision::text, numeric_scale::text
       FROM information_schema.columns
       WHERE table_schema = 'app' AND table_name = 'products' AND column_name = 'price'`,
    )

    expect(priceColumn.rows[0]).toMatchObject({
      data_type: 'numeric',
      numeric_precision: '12',
      numeric_scale: '2',
    })
  } finally {
    if (productId) await getPool().query('DELETE FROM app.products WHERE id = $1', [productId])
    if (categoryId) await getPool().query('DELETE FROM app.categories WHERE id = $1', [categoryId])
  }
})

test('rejeita estoque negativo no banco de dados', async () => {
  const suffix = randomUUID()
  const categorySlug = `categoria-estoque-${suffix}`
  const productSlug = `produto-estoque-${suffix}`
  let categoryId: string | undefined
  let productId: string | undefined

  try {
    const category = await getPool().query<{ id: string }>(
      'INSERT INTO app.categories (name, slug) VALUES ($1, $2) RETURNING id',
      ['Categoria de teste', categorySlug],
    )
    categoryId = category.rows[0].id

    const product = await getPool().query<{ id: string }>(
      `INSERT INTO app.products (category_id, name, slug, price)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [categoryId, 'Produto de estoque de teste', productSlug, '10.00'],
    )
    productId = product.rows[0].id

    await expect(
      getPool().query(
        `INSERT INTO app.product_variants (product_id, sku, stock)
         VALUES ($1, $2, $3)`,
        [productId, `SKU-${suffix}`, -1],
      ),
    ).rejects.toMatchObject({ code: '23514' })
  } finally {
    if (productId) await getPool().query('DELETE FROM app.products WHERE id = $1', [productId])
    if (categoryId) await getPool().query('DELETE FROM app.categories WHERE id = $1', [categoryId])
  }
})

test('salva campos operacionais e legados com tipos e padrões esperados', async () => {
  const suffix = randomUUID()
  const categorySlug = `categoria-operacional-${suffix}`
  const legacyStoreId = `LI-${suffix}`
  const legacyUrl = `https://www.estarelly.com.br/produto-${suffix}`
  let categoryId: string | undefined
  const productIds: string[] = []

  try {
    const [category] = await getDb()
      .insert(categories)
      .values({ name: 'Categoria operacional', slug: categorySlug })
      .returning({ id: categories.id })
    categoryId = category.id

    const [complete] = await getDb()
      .insert(products)
      .values({
        categoryId,
        name: 'Túnica de teste completa',
        slug: `produto-completo-${suffix}`,
        price: '200.00',
        salePrice: '169.90',
        status: 'in_stock',
        productionLeadTimeDays: 7,
        weightGrams: 450,
        heightCm: '5.50',
        widthCm: '25.00',
        lengthCm: '30.25',
        legacyStoreId,
        legacyUrl,
      })
      .returning()
    productIds.push(complete.id)

    const [found] = await getDb().select().from(products).where(eq(products.id, complete.id))
    expect(found).toMatchObject({
      price: '200.00',
      salePrice: '169.90',
      status: 'in_stock',
      productionLeadTimeDays: 7,
      weightGrams: 450,
      heightCm: '5.50',
      widthCm: '25.00',
      lengthCm: '30.25',
      legacyStoreId,
      legacyUrl,
    })

    const [minimal] = await getDb()
      .insert(products)
      .values({
        categoryId,
        name: 'Túnica de teste mínima',
        slug: `produto-minimo-${suffix}`,
        price: '150.00',
      })
      .returning()
    productIds.push(minimal.id)

    const [minimalTwo] = await getDb()
      .insert(products)
      .values({
        categoryId,
        name: 'Túnica de teste mínima 2',
        slug: `produto-minimo-2-${suffix}`,
        price: '150.00',
      })
      .returning()
    productIds.push(minimalTwo.id)

    expect(minimal).toMatchObject({
      salePrice: null,
      status: 'made_to_order',
      productionLeadTimeDays: null,
      weightGrams: null,
      heightCm: null,
      widthCm: null,
      lengthCm: null,
      legacyStoreId: null,
      legacyUrl: null,
    })

    const [inactive] = await getDb()
      .insert(products)
      .values({
        categoryId,
        name: 'Túnica inativa',
        slug: `produto-inativo-${suffix}`,
        price: '150.00',
        salePrice: '150.00',
        status: 'inactive',
        productionLeadTimeDays: 0,
      })
      .returning()
    productIds.push(inactive.id)

    expect(inactive.status).toBe('inactive')
    expect(inactive.productionLeadTimeDays).toBe(0)
    expect(inactive.salePrice).toBe('150.00')

    const columns = await getPool().query<{
      column_name: string
      data_type: string
      is_nullable: string
      numeric_precision: string | null
      numeric_scale: string | null
    }>(
      `SELECT column_name, data_type, is_nullable,
         numeric_precision::text, numeric_scale::text
       FROM information_schema.columns
       WHERE table_schema = 'app' AND table_name = 'products'
         AND column_name = ANY($1::text[])`,
      [
        [
          'sale_price',
          'status',
          'production_lead_time_days',
          'weight_grams',
          'height_cm',
          'width_cm',
          'length_cm',
          'legacy_store_id',
          'legacy_url',
        ],
      ],
    )

    const byName = Object.fromEntries(columns.rows.map((row) => [row.column_name, row]))
    expect(byName.sale_price).toMatchObject({
      data_type: 'numeric',
      is_nullable: 'YES',
      numeric_precision: '12',
      numeric_scale: '2',
    })
    expect(byName.status).toMatchObject({ data_type: 'text', is_nullable: 'NO' })
    expect(byName.production_lead_time_days).toMatchObject({
      data_type: 'integer',
      is_nullable: 'YES',
    })
    expect(byName.weight_grams).toMatchObject({ data_type: 'integer', is_nullable: 'YES' })
    expect(byName.height_cm).toMatchObject({
      data_type: 'numeric',
      is_nullable: 'YES',
      numeric_precision: '8',
      numeric_scale: '2',
    })
    expect(byName.width_cm).toMatchObject({
      data_type: 'numeric',
      is_nullable: 'YES',
      numeric_precision: '8',
      numeric_scale: '2',
    })
    expect(byName.length_cm).toMatchObject({
      data_type: 'numeric',
      is_nullable: 'YES',
      numeric_precision: '8',
      numeric_scale: '2',
    })
    expect(byName.legacy_store_id).toMatchObject({ data_type: 'text', is_nullable: 'YES' })
    expect(byName.legacy_url).toMatchObject({ data_type: 'text', is_nullable: 'YES' })
  } finally {
    if (productIds.length) {
      await getPool().query('DELETE FROM app.products WHERE id = ANY($1::uuid[])', [productIds])
    }
    if (categoryId) await getPool().query('DELETE FROM app.categories WHERE id = $1', [categoryId])
  }
})

test('valida restrições de prazo, status, preço promocional, frete e campos legados', async () => {
  const suffix = randomUUID()
  const categorySlug = `categoria-restricoes-${suffix}`
  const legacyStoreId = `LI-UNICO-${suffix}`
  const legacyUrl = `https://www.estarelly.com.br/unico-${suffix}`
  let categoryId: string | undefined
  let existingProductId: string | undefined

  try {
    const category = await getPool().query<{ id: string }>(
      'INSERT INTO app.categories (name, slug) VALUES ($1, $2) RETURNING id',
      ['Categoria restrições', categorySlug],
    )
    categoryId = category.rows[0].id

    const existing = await getPool().query<{ id: string }>(
      `INSERT INTO app.products (category_id, name, slug, price, legacy_store_id, legacy_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [categoryId, 'Produto base', `produto-base-${suffix}`, '100.00', legacyStoreId, legacyUrl],
    )
    existingProductId = existing.rows[0].id

    const invalidCases: Array<{
      label: string
      column: string
      value: string | number
      code: string
    }> = [
      { label: 'status inválido', column: 'status', value: 'rascunho', code: '23514' },
      {
        label: 'prazo negativo',
        column: 'production_lead_time_days',
        value: -1,
        code: '23514',
      },
      { label: 'preço promocional negativo', column: 'sale_price', value: '-1.00', code: '23514' },
      {
        label: 'preço promocional maior que o preço base',
        column: 'sale_price',
        value: '100.01',
        code: '23514',
      },
      { label: 'peso zero', column: 'weight_grams', value: 0, code: '23514' },
      { label: 'peso negativo', column: 'weight_grams', value: -50, code: '23514' },
      { label: 'altura zero', column: 'height_cm', value: '0.00', code: '23514' },
      { label: 'largura negativa', column: 'width_cm', value: '-1.00', code: '23514' },
      { label: 'comprimento zero', column: 'length_cm', value: '0.00', code: '23514' },
      { label: 'legacy_store_id vazio', column: 'legacy_store_id', value: '   ', code: '23514' },
      { label: 'legacy_url vazia', column: 'legacy_url', value: '', code: '23514' },
      {
        label: 'legacy_store_id duplicado',
        column: 'legacy_store_id',
        value: legacyStoreId,
        code: '23505',
      },
      { label: 'legacy_url duplicada', column: 'legacy_url', value: legacyUrl, code: '23505' },
    ]

    for (const [index, invalid] of invalidCases.entries()) {
      await expect(
        getPool().query(
          `INSERT INTO app.products (category_id, name, slug, price, ${invalid.column})
           VALUES ($1, $2, $3, $4, $5)`,
          [categoryId, invalid.label, `invalido-${index}-${suffix}`, '100.00', invalid.value],
        ),
        invalid.label,
      ).rejects.toMatchObject({ code: invalid.code })
    }
  } finally {
    if (existingProductId) {
      await getPool().query('DELETE FROM app.products WHERE id = $1', [existingProductId])
    }
    if (categoryId) await getPool().query('DELETE FROM app.categories WHERE id = $1', [categoryId])
  }
})
