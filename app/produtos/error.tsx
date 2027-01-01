'use client'

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="catalog-page catalog-error" id="conteudo" role="alert">
      <span aria-hidden="true">✧</span>
      <h1>Não conseguimos abrir o catálogo agora</h1>
      <p>Confira sua conexão e tente carregar as peças novamente.</p>
      <button className="catalog-apply" onClick={reset} type="button">
        Tentar novamente
      </button>
    </main>
  )
}
