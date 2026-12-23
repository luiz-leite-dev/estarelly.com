import { getPool } from '@/src/db/client'
import Link from 'next/link'
import { z } from 'zod'
import Menu from '../menu'

export const metadata = {
  title: 'Loja | Estarelly — The Medieval Atelier',
  description: 'Explore o catálogo Estarelly por nome, categoria e preço.',
}

const searchSchema = z.object({
  q: z.string().trim().max(100).catch(''),
  category: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .catch(''),
  sort: z.enum(['recent', 'name', 'price_asc', 'price_desc']).catch('recent'),
})

type SearchParams = Promise<Record<string, string | string[] | undefined>>
type SortOrder = z.infer<typeof searchSchema>['sort']

type Product = {
  id: string
  name: string
  description: string | null
  price: string
  category_name: string
}

type Category = {
  name: string
  slug: string
}

const orderBy: Record<SortOrder, string> = {
  recent: 'p.created_at DESC, p.name ASC',
  name: 'LOWER(p.name) ASC, p.id ASC',
  price_asc: 'p.price ASC, p.name ASC',
  price_desc: 'p.price DESC, p.name ASC',
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '')
}

function formatPrice(price: string): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(price))
}

async function getCategories(): Promise<Category[]> {
  const result = await getPool().query<Category>(
    'SELECT name, slug FROM app.categories ORDER BY name ASC',
  )
  return result.rows
}

async function getProducts(filters: z.infer<typeof searchSchema>): Promise<Product[]> {
  const conditions: string[] = []
  const values: string[] = []

  if (filters.q) {
    values.push(`%${filters.q}%`)
    const placeholder = `$${values.length}`
    conditions.push(
      `(p.name ILIKE ${placeholder} OR COALESCE(p.description, '') ILIKE ${placeholder})`,
    )
  }

  if (filters.category) {
    values.push(filters.category)
    conditions.push(`c.slug = $${values.length}`)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const result = await getPool().query<Product>(
    `SELECT p.id, p.name, p.description, p.price, c.name AS category_name
     FROM app.products p
     JOIN app.categories c ON c.id = p.category_id
     ${where}
     ORDER BY ${orderBy[filters.sort]}`,
    values,
  )

  return result.rows
}

function productCountLabel(count: number): string {
  return count === 1 ? '1 peça encontrada' : `${count} peças encontradas`
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const filters = searchSchema.parse({
    q: firstValue(params.q),
    category: firstValue(params.category),
    sort: firstValue(params.sort),
  })
  const [categories, products] = await Promise.all([getCategories(), getProducts(filters)])

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header catalog-header">
        <Link className="wordmark" href="/#inicio" aria-label="Estarelly, início">
          Estarelly<span>✦</span>
        </Link>
        <Menu />
      </header>
      <main id="conteudo" className="catalog-page">
        <div className="catalog-heading">
          <p className="eyebrow">The Medieval Atelier</p>
          <h1>Peças para mundos próprios</h1>
          <p>Encontre peças por nome, categoria ou preço.</p>
        </div>

        <form action="/produtos" method="get" className="catalog-filters" role="search">
          <label className="catalog-search-field" htmlFor="product-search">
            Buscar produtos
            <input
              id="product-search"
              type="search"
              name="q"
              defaultValue={filters.q}
              maxLength={100}
              placeholder="Nome ou descrição"
            />
          </label>
          <label htmlFor="product-category">
            Categoria
            <select id="product-category" name="category" defaultValue={filters.category}>
              <option value="">Todas as categorias</option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="product-sort">
            Ordenar por
            <select id="product-sort" name="sort" defaultValue={filters.sort}>
              <option value="recent">Mais recentes</option>
              <option value="name">Nome (A–Z)</option>
              <option value="price_asc">Menor preço</option>
              <option value="price_desc">Maior preço</option>
            </select>
          </label>
          <button className="catalog-submit" type="submit">
            Aplicar filtros
          </button>
        </form>

        <section className="catalog-results" aria-labelledby="catalog-results-title">
          <div className="catalog-results-heading">
            <h2 id="catalog-results-title">Catálogo</h2>
            <p role="status">{productCountLabel(products.length)}</p>
          </div>
          {products.length ? (
            <div className="catalog-grid">
              {products.map((product) => (
                <article className="catalog-product" key={product.id}>
                  <div className="catalog-product-mark" aria-hidden="true">
                    ✦
                  </div>
                  <p className="catalog-product-category">{product.category_name}</p>
                  <h2>{product.name}</h2>
                  {product.description && (
                    <p className="catalog-product-description">{product.description}</p>
                  )}
                  <p className="catalog-product-price">{formatPrice(product.price)}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="catalog-empty">Nenhuma peça encontrada. Ajuste a busca ou os filtros.</p>
          )}
        </section>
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
