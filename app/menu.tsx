'use client'

import { useState } from 'react'

export default function Menu() {
  const [open, setOpen] = useState(false)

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
    </>
  )
}
