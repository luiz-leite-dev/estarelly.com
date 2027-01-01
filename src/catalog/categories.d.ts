export type CategoryDefinition = { name: string; slug: string }

export const CATALOG_CATEGORIES: readonly CategoryDefinition[]
export const LEGACY_CATEGORY_SLUGS: readonly string[]
export const PRODUCT_CATEGORY_BY_SKU: Record<string, string>
export const PRODUCT_CATEGORY_BY_SLUG: Record<string, string>
export const LEGACY_CATEGORY_SLUG_MAP: Record<string, string>

export function resolveProductCategory(input: {
  sku?: string
  slug?: string
  sourceCategoryName?: string
  sourceCategorySlug?: string
  fallbackCategory?: CategoryDefinition
}): {
  category: CategoryDefinition
  mapped: boolean
  usedFallback: boolean
}

export function applyCategoryRedesign(client: {
  query: <T = Record<string, unknown>>(
    sql: string,
    values?: unknown[],
  ) => Promise<{ rows: T[]; rowCount: number | null }>
}): Promise<{
  categoriesEnsured: number
  recategorizedProducts: number
  recategorized: Array<{ slug: string; categorySlug: string; matchedBy: 'sku' | 'slug' }>
  removedLegacyCategories: string[]
  keptLegacyCategories: string[]
}>
