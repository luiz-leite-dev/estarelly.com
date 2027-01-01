export default function ProductsLoading() {
  return (
    <main aria-label="Carregando catálogo" className="catalog-page" id="conteudo" role="status">
      <div className="catalog-skeleton-heading">
        <div className="catalog-skeleton-line short" />
        <div className="catalog-skeleton-line title" />
        <div className="catalog-skeleton-line medium" />
      </div>
      <div className="catalog-grid catalog-skeleton-grid">
        {Array.from({ length: 8 }, (_, index) => (
          <div aria-hidden="true" className="catalog-skeleton-card" key={index}>
            <div className="catalog-skeleton-image" />
            <div className="catalog-skeleton-line" />
            <div className="catalog-skeleton-line short" />
          </div>
        ))}
      </div>
    </main>
  )
}
