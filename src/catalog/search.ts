const synonyms: Record<string, string[]> = {
  capa: ['manto', 'capa'],
  capas: ['manto', 'capa'],
  manto: ['manto', 'capa'],
  mantos: ['manto', 'capa'],
  tunica: ['tunica', 'túnica'],
  tunicas: ['tunica', 'túnica'],
  vestido: ['vestido', 'vestidos'],
  vestidos: ['vestido', 'vestidos'],
  viking: ['viking', 'medieval'],
  medieval: ['medieval', 'viking'],
}

export function normalizeCatalogText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function matchesCatalogQuery(
  name: string,
  description: string,
  category: string,
  sizes: string[],
  colors: string[],
  query: string,
): boolean {
  const terms = normalizeCatalogText(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return true

  const searchable = ` ${normalizeCatalogText(
    [name, description, category, ...sizes, ...colors].join(' '),
  )} `
  return terms.every((term) => {
    const equivalents = synonyms[term] ?? [term]
    return equivalents.some((equivalent) => {
      const normalized = normalizeCatalogText(equivalent)
      return searchable.includes(` ${normalized} `)
    })
  })
}
