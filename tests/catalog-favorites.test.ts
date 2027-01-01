import { describe, expect, it } from 'vitest'
import { existingFavoriteIds } from '../src/catalog/favorites'

describe('favoritos do catálogo atual', () => {
  it('ignora IDs órfãos e repetições do armazenamento local', () => {
    expect(existingFavoriteIds(['p-1', 'removido', 'p-1', 'p-2'], ['p-1', 'p-2'])).toEqual([
      'p-1',
      'p-2',
    ])
  })
})
