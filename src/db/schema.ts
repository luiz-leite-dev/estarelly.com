import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  numeric,
  pgSchema,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

export const appSchema = pgSchema('app')

export const categories = appSchema.table(
  'categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('categories_slug_unique').on(table.slug)],
)

export const PRODUCT_STATUSES = ['made_to_order', 'in_stock', 'inactive'] as const
export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

export const products = appSchema.table(
  'products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description'),
    price: numeric('price', { precision: 12, scale: 2, mode: 'string' }).notNull(),
    salePrice: numeric('sale_price', { precision: 12, scale: 2, mode: 'string' }),
    status: text('status').$type<ProductStatus>().default('made_to_order').notNull(),
    productionLeadTimeDays: integer('production_lead_time_days'),
    weightGrams: integer('weight_grams'),
    heightCm: numeric('height_cm', { precision: 8, scale: 2, mode: 'string' }),
    widthCm: numeric('width_cm', { precision: 8, scale: 2, mode: 'string' }),
    lengthCm: numeric('length_cm', { precision: 8, scale: 2, mode: 'string' }),
    legacyStoreId: text('legacy_store_id'),
    legacyUrl: text('legacy_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('products_slug_unique').on(table.slug),
    uniqueIndex('products_legacy_store_id_unique').on(table.legacyStoreId),
    uniqueIndex('products_legacy_url_unique').on(table.legacyUrl),
    index('products_category_id_idx').on(table.categoryId),
    index('products_status_idx').on(table.status),
    check('products_price_nonnegative', sql`${table.price} >= 0`),
    check(
      'products_sale_price_nonnegative',
      sql`${table.salePrice} IS NULL OR ${table.salePrice} >= 0`,
    ),
    check(
      'products_sale_price_lte_price',
      sql`${table.salePrice} IS NULL OR ${table.salePrice} <= ${table.price}`,
    ),
    check(
      'products_status_valid',
      sql`${table.status} IN ('made_to_order', 'in_stock', 'inactive')`,
    ),
    check(
      'products_production_lead_time_nonnegative',
      sql`${table.productionLeadTimeDays} IS NULL OR ${table.productionLeadTimeDays} >= 0`,
    ),
    check(
      'products_weight_grams_positive',
      sql`${table.weightGrams} IS NULL OR ${table.weightGrams} > 0`,
    ),
    check('products_height_cm_positive', sql`${table.heightCm} IS NULL OR ${table.heightCm} > 0`),
    check('products_width_cm_positive', sql`${table.widthCm} IS NULL OR ${table.widthCm} > 0`),
    check('products_length_cm_positive', sql`${table.lengthCm} IS NULL OR ${table.lengthCm} > 0`),
    check(
      'products_legacy_store_id_not_blank',
      sql`${table.legacyStoreId} IS NULL OR btrim(${table.legacyStoreId}) <> ''`,
    ),
    check(
      'products_legacy_url_not_blank',
      sql`${table.legacyUrl} IS NULL OR btrim(${table.legacyUrl}) <> ''`,
    ),
  ],
)

export const productVariants = appSchema.table(
  'product_variants',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    sku: text('sku').notNull(),
    size: text('size'),
    color: text('color'),
    stock: integer('stock').default(0).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('product_variants_sku_unique').on(table.sku),
    index('product_variants_product_id_idx').on(table.productId),
    check('product_variants_stock_nonnegative', sql`${table.stock} >= 0`),
  ],
)

export const productImages = appSchema.table(
  'product_images',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    storageKey: text('storage_key').notNull(),
    altText: text('alt_text').notNull(),
    position: integer('position').default(0).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('product_images_product_id_idx').on(table.productId),
    check('product_images_position_nonnegative', sql`${table.position} >= 0`),
  ],
)
