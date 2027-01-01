import { describe, expect, it } from 'vitest'
import { matchesCatalogQuery, normalizeCatalogText } from '../src/catalog/search'

describe('busca do catálogo', () => {
  it('normaliza acentos e caixa', () => {
    expect(normalizeCatalogText('Túnica Élfica')).toBe('tunica elfica')
  })

  it('relaciona capa e manto sem exigir correspondência literal', () => {
    expect(matchesCatalogQuery('Manto de veludo', '', 'Capas', [], [], 'capa')).toBe(true)
    expect(matchesCatalogQuery('Capa de viagem', '', 'Mantos', [], [], 'manto')).toBe(true)
  })

  it('encontra tamanho e cor disponíveis nos dados da variação', () => {
    expect(
      matchesCatalogQuery('Túnica', 'Linho', 'Vestidos', ['M'], ['Verde'], 'tunica verde m'),
    ).toBe(true)
  })
})
