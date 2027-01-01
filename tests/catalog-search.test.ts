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

  it('não encontra parte de uma palavra como se fosse um termo inteiro', () => {
    expect(matchesCatalogQuery('Mantovana medieval', '', 'Acessórios', [], [], 'manto')).toBe(false)
  })

  it('não amplia vestido para qualquer produto descrito genericamente como roupa', () => {
    expect(
      matchesCatalogQuery('Capa de viagem', 'Roupa histórica', 'Capas', [], [], 'vestido'),
    ).toBe(false)
  })
})
