export function existingFavoriteIds(favoriteIds: string[], catalogIds: Iterable<string>): string[] {
  const catalog = new Set(catalogIds)
  const seen = new Set<string>()

  return favoriteIds.filter((id) => {
    if (!catalog.has(id) || seen.has(id)) return false
    seen.add(id)
    return true
  })
}
