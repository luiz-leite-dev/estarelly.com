'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Heart, SlidersHorizontal, X } from 'lucide-react'
import {
  FormEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { existingFavoriteIds } from '@/src/catalog/favorites'
import { matchesCatalogQuery, normalizeCatalogText } from '@/src/catalog/search'

export type CatalogProduct = {
  id: string
  name: string
  slug: string
  description: string | null
  price: string
  created_at: string
  category_name: string
  category_slug: string
  sizes: string[]
  colors: string[]
  image_src: string | null
  image_alt: string | null
  production_lead_time_days?: number | null
}

export type CatalogCategory = { name: string; slug: string }

type Filters = {
  q: string
  category: string
  size: string
  color: string
  min: string
  max: string
  sort: string
}

const FAVORITES_KEY = 'estarelly:favorites:v1'
const FAVORITES_EVENT = 'estarelly:favorites-change'
const SORTS = [
  { value: 'relevance', label: 'Relevância' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'newest', label: 'Data de cadastro' },
]

function subscribeToFavorites(onChange: () => void): () => void {
  window.addEventListener('storage', onChange)
  window.addEventListener(FAVORITES_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(FAVORITES_EVENT, onChange)
  }
}

function getFavoritesSnapshot(): string {
  try {
    return window.localStorage.getItem(FAVORITES_KEY) ?? '[]'
  } catch {
    return '[]'
  }
}

function saveFavorites(ids: string[]): void {
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids))
    window.dispatchEvent(new Event(FAVORITES_EVENT))
  } catch {
    // A falta de espaço ou o bloqueio do navegador não impede a navegação.
  }
}

function parseFavorites(snapshot: string): string[] {
  try {
    const saved: unknown = JSON.parse(snapshot)
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function getFilters(search: URLSearchParams): Filters {
  return {
    q: search.get('q') ?? '',
    category: search.get('category') ?? '',
    size: search.get('size') ?? '',
    color: search.get('color') ?? '',
    min: search.get('min') ?? '',
    max: search.get('max') ?? '',
    sort: search.get('sort') ?? 'relevance',
  }
}

function uniqueValues(products: CatalogProduct[], field: 'sizes' | 'colors'): string[] {
  return [...new Set(products.flatMap((product) => product[field]))].toSorted((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  )
}

function hasInvalidPriceRange(filters: Filters): boolean {
  if (!filters.min || !filters.max) return false
  const minimum = Number(filters.min)
  const maximum = Number(filters.max)
  return Number.isFinite(minimum) && Number.isFinite(maximum) && minimum > maximum
}

function matchesFilters(product: CatalogProduct, filters: Filters, ignore = ''): boolean {
  if (
    !matchesCatalogQuery(
      product.name,
      product.description ?? '',
      product.category_name,
      product.sizes,
      product.colors,
      ignore === 'q' ? '' : filters.q,
    )
  )
    return false
  if (ignore !== 'category' && filters.category && product.category_slug !== filters.category)
    return false
  if (ignore !== 'size' && filters.size && !product.sizes.includes(filters.size)) return false
  if (ignore !== 'color' && filters.color && !product.colors.includes(filters.color)) return false
  const price = Number(product.price)
  if (!hasInvalidPriceRange(filters)) {
    if (filters.min && ignore !== 'min' && price < Number(filters.min)) return false
    if (filters.max && ignore !== 'max' && price > Number(filters.max)) return false
  }
  return true
}

function sortProducts(products: CatalogProduct[], filters: Filters): CatalogProduct[] {
  const list = [...products]
  if (filters.sort === 'price_asc')
    return list.toSorted((a, b) => Number(a.price) - Number(b.price))
  if (filters.sort === 'price_desc')
    return list.toSorted((a, b) => Number(b.price) - Number(a.price))
  if (filters.sort === 'newest') {
    return list.toSorted((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  }
  if (filters.q) {
    const query = normalizeCatalogText(filters.q)
    return list.toSorted((a, b) => {
      const aName = normalizeCatalogText(a.name).includes(query) ? 0 : 1
      const bName = normalizeCatalogText(b.name).includes(query) ? 0 : 1
      return aName - bName || a.name.localeCompare(b.name, 'pt-BR')
    })
  }
  return list.toSorted((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

function formatPrice(price: string): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    Number(price),
  )
}

function FilterFields({
  products,
  categories,
  filters,
  update,
}: {
  products: CatalogProduct[]
  categories: CatalogCategory[]
  filters: Filters
  update: (key: keyof Filters, value: string) => void
}) {
  const categoryProducts = products.filter((product) =>
    matchesFilters(product, filters, 'category'),
  )
  const sizeProducts = products.filter((product) => matchesFilters(product, filters, 'size'))
  const colorProducts = products.filter((product) => matchesFilters(product, filters, 'color'))
  const categorySlugs = new Set(categoryProducts.map((product) => product.category_slug))
  const sizes = uniqueValues(sizeProducts, 'sizes')
  const colors = uniqueValues(colorProducts, 'colors')

  return (
    <>
      <label className="catalog-control">
        <span>Categoria</span>
        <select
          value={filters.category}
          onChange={(event) => update('category', event.target.value)}
        >
          <option value="">Todas</option>
          {categories
            .filter(
              (category) => categorySlugs.has(category.slug) || category.slug === filters.category,
            )
            .map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
        </select>
      </label>
      {sizes.length > 0 && (
        <label className="catalog-control">
          <span>Tamanho</span>
          <select value={filters.size} onChange={(event) => update('size', event.target.value)}>
            <option value="">Todos</option>
            {sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      )}
      {colors.length > 0 && (
        <label className="catalog-control">
          <span>Cor</span>
          <select value={filters.color} onChange={(event) => update('color', event.target.value)}>
            <option value="">Todas</option>
            {colors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </label>
      )}
      <fieldset className="catalog-price-range">
        <legend>Faixa de preço</legend>
        <label>
          <span className="sr-only">Preço mínimo em reais</span>
          <input
            aria-label="Preço mínimo em reais"
            key={filters.min}
            inputMode="decimal"
            min="0"
            name="min"
            placeholder="De R$"
            step="0.01"
            type="number"
            defaultValue={filters.min}
            onBlur={(event) => update('min', event.currentTarget.value)}
          />
        </label>
        <span aria-hidden="true">até</span>
        <label>
          <span className="sr-only">Preço máximo em reais</span>
          <input
            aria-label="Preço máximo em reais"
            key={filters.max}
            inputMode="decimal"
            min="0"
            name="max"
            placeholder="Até R$"
            step="0.01"
            type="number"
            defaultValue={filters.max}
            onBlur={(event) => update('max', event.currentTarget.value)}
          />
        </label>
      </fieldset>
      {hasInvalidPriceRange(filters) && (
        <p className="catalog-price-error" role="alert">
          O preço mínimo não pode ser maior que o máximo.
        </p>
      )}
    </>
  )
}

function ProductCard({
  product,
  priority,
  favorite,
  toggleFavorite,
}: {
  product: CatalogProduct
  priority: boolean
  favorite: boolean
  toggleFavorite: (id: string) => void
}) {
  return (
    <article className="catalog-card">
      <div className="catalog-card-image-wrap">
        <Link className="catalog-card-image-link" href={`/produtos/${product.slug}`}>
          {product.image_src ? (
            <Image
              alt={
                product.image_alt || `Peça ${product.name} da categoria ${product.category_name}`
              }
              className="catalog-card-image"
              fill
              priority={priority}
              sizes="(max-width: 600px) 48vw, (max-width: 900px) 32vw, 25vw"
              src={product.image_src}
              unoptimized={!product.image_src.startsWith('/')}
            />
          ) : (
            <div className="catalog-image-unavailable" aria-label="Foto ainda não cadastrada">
              <span aria-hidden="true">✦</span>
              <span>Imagem indisponível</span>
              <span className="sr-only">Ver {product.name}</span>
            </div>
          )}
        </Link>
        <button
          aria-label={
            favorite
              ? `Remover ${product.name} dos favoritos`
              : `Salvar ${product.name} nos favoritos`
          }
          aria-pressed={favorite}
          className={`catalog-favorite${favorite ? ' is-favorite' : ''}`}
          onClick={() => toggleFavorite(product.id)}
          type="button"
        >
          <Heart aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} size={19} />
        </button>
      </div>
      <div className="catalog-card-copy">
        <p className="catalog-card-category">{product.category_name}</p>
        <h2>
          <Link href={`/produtos/${product.slug}`} tabIndex={-1}>
            {product.name}
          </Link>
        </h2>
        <p className="catalog-made-to-order">
          <span>Feito sob encomenda</span>
          {product.production_lead_time_days != null &&
            Number.isFinite(product.production_lead_time_days) &&
            product.production_lead_time_days > 0 && (
              <span>
                Produção em até {product.production_lead_time_days}{' '}
                {product.production_lead_time_days === 1 ? 'dia útil' : 'dias úteis'}
              </span>
            )}
        </p>
        <p className="catalog-card-price">{formatPrice(product.price)}</p>
      </div>
    </article>
  )
}

export default function ProductListing({
  products,
  categories,
}: {
  products: CatalogProduct[]
  categories: CatalogCategory[]
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const filters = getFilters(new URLSearchParams(searchParams.toString()))
  const currentParamsRef = useRef(new URLSearchParams(searchParams.toString()))
  const [searchDraft, setSearchDraft] = useState({ query: filters.q, value: filters.q })
  const [filterOpen, setFilterOpen] = useState(false)
  const [showFavorites, setShowFavorites] = useState(false)
  const favoritesSnapshot = useSyncExternalStore(
    subscribeToFavorites,
    getFavoritesSnapshot,
    () => '[]',
  )
  const favorites = useMemo(() => parseFavorites(favoritesSnapshot), [favoritesSnapshot])
  const catalogFavoriteIds = useMemo(
    () =>
      existingFavoriteIds(
        favorites,
        products.map((product) => product.id),
      ),
    [favorites, products],
  )
  const search = searchDraft.query === filters.q ? searchDraft.value : filters.q
  const filterTriggerRef = useRef<HTMLButtonElement>(null)
  const filterCloseRef = useRef<HTMLButtonElement>(null)
  const filterPanelRef = useRef<HTMLElement>(null)
  const filterWasOpen = useRef(false)

  useEffect(() => {
    currentParamsRef.current = new URLSearchParams(searchParams.toString())
  }, [searchParams])

  useLayoutEffect(() => {
    if (filterOpen) {
      filterWasOpen.current = true
      filterCloseRef.current?.focus()
      return
    }
    if (filterWasOpen.current) {
      filterWasOpen.current = false
      filterTriggerRef.current?.focus()
    }
  }, [filterOpen])

  const results = useMemo(
    () =>
      sortProducts(
        products.filter(
          (product) =>
            matchesFilters(product, filters) &&
            (!showFavorites || catalogFavoriteIds.includes(product.id)),
        ),
        filters,
      ),
    [catalogFavoriteIds, filters, products, showFavorites],
  )
  const populatedCategories = useMemo(() => {
    const slugsWithProducts = new Set(products.map((product) => product.category_slug))
    return categories.filter((category) => slugsWithProducts.has(category.slug))
  }, [categories, products])
  const activeChips: Array<{ key: keyof Filters; label: string }> = []
  if (filters.q) activeChips.push({ key: 'q', label: `Busca: ${filters.q}` })
  if (filters.category) {
    activeChips.push({
      key: 'category',
      label:
        categories.find((category) => category.slug === filters.category)?.name ?? filters.category,
    })
  }
  if (filters.size) activeChips.push({ key: 'size', label: `Tamanho: ${filters.size}` })
  if (filters.color) activeChips.push({ key: 'color', label: `Cor: ${filters.color}` })
  if (filters.min)
    activeChips.push({ key: 'min', label: `A partir de ${formatPrice(filters.min)}` })
  if (filters.max) activeChips.push({ key: 'max', label: `Até ${formatPrice(filters.max)}` })

  function updateFilter(key: keyof Filters, value: string, history: 'push' | 'replace' = 'push') {
    const params = new URLSearchParams(currentParamsRef.current)
    if (!value || (key === 'sort' && value === 'relevance')) params.delete(key)
    else params.set(key, value)
    currentParamsRef.current = params
    const query = params.toString()
    router[history](`/produtos${query ? `?${query}` : ''}`, { scroll: false })
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateFilter('q', search.trim())
    setSearchDraft({ query: search.trim(), value: search.trim() })
  }

  function clearFilters() {
    currentParamsRef.current = new URLSearchParams()
    router.push('/produtos', { scroll: false })
    setSearchDraft({ query: '', value: '' })
    setShowFavorites(false)
  }

  function toggleFavorite(id: string) {
    saveFavorites(
      catalogFavoriteIds.includes(id)
        ? catalogFavoriteIds.filter((favoriteId) => favoriteId !== id)
        : [...catalogFavoriteIds, id],
    )
  }

  function chooseSuggestion(category: string) {
    const params = new URLSearchParams(currentParamsRef.current)
    params.delete('q')
    params.set('category', category)
    currentParamsRef.current = params
    setSearchDraft({ query: '', value: '' })
    router.push(`/produtos?${params.toString()}`, { scroll: false })
  }

  return (
    <>
      <div className="catalog-intro">
        <p className="eyebrow">The Medieval Atelier</p>
        <h1>Peças para mundos próprios</h1>
        <p>Roupas de inspiração medieval para vestir a sua próxima história.</p>
      </div>

      <form className="catalog-search" onSubmit={submitSearch} role="search">
        <label htmlFor="product-search">Buscar no atelier</label>
        <div className="catalog-search-row">
          <input
            autoComplete="off"
            id="product-search"
            maxLength={100}
            name="q"
            onChange={(event) => setSearchDraft({ query: filters.q, value: event.target.value })}
            placeholder="Experimente “túnica”, “capa” ou “vestido”…"
            type="search"
            value={search}
          />
          <button className="catalog-search-submit" type="submit">
            Buscar
          </button>
        </div>
      </form>

      <div className="catalog-toolbar">
        <button
          aria-expanded={filterOpen}
          aria-controls="catalog-filter-panel"
          className="catalog-filter-trigger"
          ref={filterTriggerRef}
          onClick={() => setFilterOpen(true)}
          type="button"
        >
          <SlidersHorizontal aria-hidden="true" size={18} />
          Filtros{activeChips.length ? ` (${activeChips.length})` : ''}
        </button>
        <button
          aria-pressed={showFavorites}
          className={`catalog-favorites-link${showFavorites ? ' is-active' : ''}`}
          onClick={() => setShowFavorites((current) => !current)}
          type="button"
        >
          <Heart aria-hidden="true" fill={showFavorites ? 'currentColor' : 'none'} size={17} />
          Favoritos ({catalogFavoriteIds.length})
        </button>
        <label className="catalog-sort">
          <span>Ordenar por</span>
          <select
            value={filters.sort}
            onChange={(event) => updateFilter('sort', event.target.value)}
          >
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.value === 'relevance' && !filters.q ? 'Nome (A–Z)' : sort.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section
        aria-label="Filtros do catálogo"
        aria-labelledby="catalog-filter-title"
        aria-modal={filterOpen ? true : undefined}
        className={`catalog-filter-panel${filterOpen ? ' is-open' : ''}`}
        id="catalog-filter-panel"
        onKeyDown={(event) => {
          if (!filterOpen) return
          if (event.key === 'Escape') {
            setFilterOpen(false)
            return
          }
          if (event.key !== 'Tab') return
          const focusable = filterPanelRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled])',
          )
          if (!focusable?.length) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }}
        ref={filterPanelRef}
        role={filterOpen ? 'dialog' : undefined}
        tabIndex={-1}
      >
        <div className="catalog-filter-panel-heading">
          <h2 id="catalog-filter-title">Refinar peças</h2>
          <button
            aria-label="Fechar filtros"
            className="catalog-filter-close"
            ref={filterCloseRef}
            onClick={() => setFilterOpen(false)}
            type="button"
          >
            <X aria-hidden="true" size={21} />
          </button>
        </div>
        <FilterFields
          products={products}
          categories={categories}
          filters={filters}
          update={(key, value) =>
            updateFilter(key, value, key === 'min' || key === 'max' ? 'replace' : 'push')
          }
        />
        <div className="catalog-filter-actions">
          <button className="catalog-clear" onClick={clearFilters} type="button">
            Limpar tudo
          </button>
          <button className="catalog-apply" onClick={() => setFilterOpen(false)} type="button">
            Ver {results.length} {results.length === 1 ? 'peça' : 'peças'}
          </button>
        </div>
      </section>
      {filterOpen && (
        <button
          aria-label="Fechar filtros"
          className="catalog-backdrop"
          onClick={() => setFilterOpen(false)}
          type="button"
        />
      )}

      {activeChips.length > 0 && (
        <div aria-label="Filtros aplicados" className="catalog-chips">
          {activeChips.map((chip) => (
            <button
              aria-label={`Remover filtro ${chip.label}`}
              className="catalog-chip"
              key={chip.key}
              onClick={() => {
                updateFilter(chip.key, '')
                if (chip.key === 'q') setSearchDraft({ query: '', value: '' })
              }}
              type="button"
            >
              {chip.label}
              <X aria-hidden="true" size={14} />
            </button>
          ))}
          <button className="catalog-clear-inline" onClick={clearFilters} type="button">
            Limpar tudo
          </button>
        </div>
      )}

      <section aria-labelledby="catalog-results-title" className="catalog-results">
        <div className="catalog-results-heading">
          <h2 id="catalog-results-title">O catálogo</h2>
          <p aria-live="polite" role="status">
            {results.length} {results.length === 1 ? 'peça encontrada' : 'peças encontradas'}
          </p>
        </div>

        {products.length === 0 ? (
          <div className="catalog-empty">
            <span aria-hidden="true">✧</span>
            <h3>As próximas peças estão sendo preparadas</h3>
            <p>
              O catálogo ainda não tem produtos cadastrados. Volte em breve para conhecer as
              criações.
            </p>
          </div>
        ) : results.length > 0 ? (
          <div className="catalog-grid">
            {results.map((product, index) => (
              <ProductCard
                favorite={catalogFavoriteIds.includes(product.id)}
                key={product.id}
                priority={index < 2}
                product={product}
                toggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="catalog-empty catalog-no-results">
            <span aria-hidden="true">✧</span>
            <h3>Nenhuma peça por aqui com essa combinação</h3>
            <p>Experimente outra palavra ou explore uma categoria do atelier.</p>
            <div className="catalog-suggestions">
              {populatedCategories.slice(0, 4).map((category) => (
                <button
                  key={category.slug}
                  onClick={() => chooseSuggestion(category.slug)}
                  type="button"
                >
                  {category.name}
                </button>
              ))}
            </div>
            <button className="catalog-clear" onClick={clearFilters} type="button">
              Ver todas as peças
            </button>
          </div>
        )}
      </section>
    </>
  )
}
