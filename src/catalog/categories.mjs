// Proposta de taxonomia do catálogo (aguardando aprovação de Kayo e Clau no preview).
// Fonte única de verdade usada pelo seed, pelo importador da Loja Integrada e pelos testes.

export const CATALOG_CATEGORIES = [
  { name: 'Vestidos', slug: 'vestidos' },
  { name: 'Túnicas e Batas', slug: 'tunicas-e-batas' },
  { name: 'Capas e Hoods', slug: 'capas-e-hoods' },
  { name: 'Coletes e Jubões', slug: 'coletes-e-juboes' },
  { name: 'Conjuntos e Trajes', slug: 'conjuntos-e-trajes' },
  { name: 'Acessórios', slug: 'acessorios' },
]

export const LEGACY_CATEGORY_SLUGS = ['medieval', 'tunica', 'sem-categoria']

// Mapeamento opcional por SKU da Loja Integrada (tem prioridade sobre slug quando preenchido).
export const PRODUCT_CATEGORY_BY_SKU = {}

// Mapeamento explícito dos 9 produtos atuais da Loja Integrada (por slug).
export const PRODUCT_CATEGORY_BY_SLUG = {
  'vestido-ebano': 'vestidos',
  'vestido-elidriana': 'vestidos',
  'vestido-tharamor': 'vestidos',
  'vestido-merida': 'vestidos',
  'bata-durnheim': 'tunicas-e-batas',
  'bata-de-skarn': 'tunicas-e-batas',
  'bata-aegir': 'tunicas-e-batas',
  'bata-legado': 'tunicas-e-batas',
  'tunica-de-eldor': 'tunicas-e-batas',
}

// Mapeamento de categorias de origem quando o produto não está no mapa por SKU ou slug.
// "medieval" e "sem-categoria" não são assumidas automaticamente para evitar classificação errada.
export const LEGACY_CATEGORY_SLUG_MAP = {
  tunica: 'tunicas-e-batas',
}

const CATEGORIES_BY_SLUG = new Map(CATALOG_CATEGORIES.map((category) => [category.slug, category]))

/**
 * Resolve a categoria final de um produto importado da Loja Integrada.
 */
export function resolveProductCategory({
  sku,
  slug,
  sourceCategoryName,
  sourceCategorySlug,
  fallbackCategory = { name: 'Sem categoria', slug: 'sem-categoria' },
}) {
  const bySku = sku ? PRODUCT_CATEGORY_BY_SKU[sku] : undefined
  if (bySku && CATEGORIES_BY_SLUG.has(bySku)) {
    return { category: CATEGORIES_BY_SLUG.get(bySku), mapped: true, usedFallback: false }
  }

  const bySlug = slug ? PRODUCT_CATEGORY_BY_SLUG[slug] : undefined
  if (bySlug && CATEGORIES_BY_SLUG.has(bySlug)) {
    return { category: CATEGORIES_BY_SLUG.get(bySlug), mapped: true, usedFallback: false }
  }

  if (sourceCategorySlug && CATEGORIES_BY_SLUG.has(sourceCategorySlug)) {
    return {
      category: CATEGORIES_BY_SLUG.get(sourceCategorySlug),
      mapped: false,
      usedFallback: false,
    }
  }

  const mappedLegacySlug = sourceCategorySlug ? LEGACY_CATEGORY_SLUG_MAP[sourceCategorySlug] : null
  if (mappedLegacySlug && CATEGORIES_BY_SLUG.has(mappedLegacySlug)) {
    return {
      category: CATEGORIES_BY_SLUG.get(mappedLegacySlug),
      mapped: true,
      usedFallback: false,
    }
  }

  if (!sourceCategoryName) {
    return { category: fallbackCategory, mapped: false, usedFallback: true }
  }

  return {
    category: { name: sourceCategoryName, slug: sourceCategorySlug },
    mapped: false,
    usedFallback: sourceCategorySlug === fallbackCategory.slug,
  }
}

/**
 * Cria as 6 categorias novas, recategoriza os produtos conhecidos pelo slug/SKU
 * (sem apagar produtos, variantes ou imagens) e remove categorias antigas apenas
 * se ficarem vazias. Totalmente idempotente e transacional.
 */
export async function applyCategoryRedesign(client) {
  await client.query('BEGIN')
  try {
    const categoryIds = new Map()
    for (const category of CATALOG_CATEGORIES) {
      const result = await client.query(
        `INSERT INTO app.categories (name, slug)
         VALUES ($1, $2)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [category.name, category.slug],
      )
      categoryIds.set(category.slug, result.rows[0].id)
    }

    const recategorized = []

    for (const [sku, targetSlug] of Object.entries(PRODUCT_CATEGORY_BY_SKU)) {
      const targetId = categoryIds.get(targetSlug)
      if (!targetId) continue
      const updated = await client.query(
        `UPDATE app.products p
         SET category_id = $1, updated_at = now()
         FROM app.product_variants v
         WHERE v.product_id = p.id
           AND v.sku = $2
           AND p.category_id <> $1
         RETURNING p.slug`,
        [targetId, sku],
      )
      for (const row of updated.rows) {
        recategorized.push({ slug: row.slug, categorySlug: targetSlug, matchedBy: 'sku' })
      }
    }

    for (const [productSlug, targetSlug] of Object.entries(PRODUCT_CATEGORY_BY_SLUG)) {
      const targetId = categoryIds.get(targetSlug)
      if (!targetId) continue
      const updated = await client.query(
        `UPDATE app.products
         SET category_id = $1, updated_at = now()
         WHERE slug = $2
           AND category_id <> $1
         RETURNING slug`,
        [targetId, productSlug],
      )
      for (const row of updated.rows) {
        recategorized.push({ slug: row.slug, categorySlug: targetSlug, matchedBy: 'slug' })
      }
    }

    const removedLegacyCategories = []
    const keptLegacyCategories = []
    for (const legacySlug of LEGACY_CATEGORY_SLUGS) {
      const deleted = await client.query(
        `DELETE FROM app.categories c
         WHERE c.slug = $1
           AND NOT EXISTS (SELECT 1 FROM app.products p WHERE p.category_id = c.id)
         RETURNING c.slug`,
        [legacySlug],
      )
      if (deleted.rowCount > 0) {
        removedLegacyCategories.push(legacySlug)
        continue
      }
      const stillExists = await client.query('SELECT slug FROM app.categories WHERE slug = $1', [
        legacySlug,
      ])
      if (stillExists.rowCount > 0) {
        keptLegacyCategories.push(legacySlug)
      }
    }

    await client.query('COMMIT')
    return {
      categoriesEnsured: CATALOG_CATEGORIES.length,
      recategorizedProducts: recategorized.length,
      recategorized,
      removedLegacyCategories,
      keptLegacyCategories,
    }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  }
}
