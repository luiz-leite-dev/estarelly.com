import { randomUUID } from 'node:crypto'
import { afterAll, expect, test } from 'vitest'
import { getPool } from '../src/db/client'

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
