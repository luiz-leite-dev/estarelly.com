import Link from 'next/link'
import { withPool } from '@/src/db/client'
import Menu from '../menu'
import ProductListing, { type CatalogCategory, type CatalogProduct } from './product-listing'

export const metadata = {
  title: 'Loja | Estarelly — The Medieval Atelier',
  description: 'Descubra roupas de inspiração medieval feitas no atelier Estarelly.',
}

export const dynamic = 'force-dynamic'

async function getCatalog() {
  const [categoryResult, productResult] = await withPool((pool) =>
    Promise.all([
      pool.query<CatalogCategory>('SELECT name, slug FROM app.categories ORDER BY name ASC'),
      pool.query<CatalogProduct>(`
      SELECT
        p.id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.created_at,
        c.name AS category_name,
        c.slug AS category_slug,
        COALESCE(variants.sizes, ARRAY[]::text[]) AS sizes,
        COALESCE(variants.colors, ARRAY[]::text[]) AS colors,
        image.storage_key AS image_src,
        image.alt_text AS image_alt
      FROM app.products p
      JOIN app.categories c ON c.id = p.category_id
      LEFT JOIN LATERAL (
        SELECT
          array_agg(DISTINCT v.size) FILTER (WHERE v.size IS NOT NULL) AS sizes,
          array_agg(DISTINCT v.color) FILTER (WHERE v.color IS NOT NULL) AS colors
        FROM app.product_variants v
        WHERE v.product_id = p.id
      ) variants ON TRUE
      LEFT JOIN LATERAL (
        SELECT i.storage_key, i.alt_text
        FROM app.product_images i
        WHERE i.product_id = p.id
        ORDER BY i.position ASC, i.created_at ASC
        LIMIT 1
      ) image ON TRUE
      ORDER BY p.created_at DESC, p.name ASC
    `),
    ]),
  )

  const products = productResult.rows.map((product) => ({
    ...product,
    image_src: isDisplayableImage(product.image_src) ? product.image_src : null,
    sizes: product.sizes ?? [],
    colors: product.colors ?? [],
  }))

  return { categories: categoryResult.rows, products }
}

function isDisplayableImage(value: string | null): value is string {
  if (!value) return false
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

export default async function ProductsPage() {
  const { categories, products } = await getCatalog()

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header catalog-header">
        <Link aria-label="Estarelly, início" className="wordmark" href="/#inicio">
          Estarelly<span>✦</span>
        </Link>
        <Menu />
      </header>
      <main className="catalog-page" id="conteudo">
        <ProductListing categories={categories} products={products} />
      </main>
      <footer className="site-footer">
        <Link className="wordmark" href="/#inicio">
          Estarelly<span>✦</span>
        </Link>
        <span>The Medieval Atelier</span>
        <Link href="/#inicio">Voltar ao início ↑</Link>
        <small>© {new Date().getFullYear()} Estarelly</small>
      </footer>
    </>
  )
}
