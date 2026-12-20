'use client'

import { useEffect, useState } from 'react'

export default function Menu() {
  const [open, setOpen] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const updateVisibility = () => setShowBackToTop(window.scrollY > 400)

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateVisibility)
  }, [])

  return (
    <>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setOpen(!open)}
      >
        <i />
        <i />
      </button>
      <nav
        id="site-nav"
        className={`site-nav${open ? ' is-open' : ''}`}
        aria-label="Navegação principal"
        onClick={() => setOpen(false)}
      >
        <a href="#universo">O universo</a>
        <a href="#colecoes">Coleções</a>
        <a href="#atelier">O atelier</a>
        <a href="#contato">Contato</a>
      </nav>
      {showBackToTop && (
        <a className="back-to-top" href="#inicio" aria-label="Voltar ao topo da página">
          <span aria-hidden="true">↑</span>
        </a>
      )}
    </>
  )
}
