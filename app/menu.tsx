'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Menu() {
  const [open, setOpen] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const pathname = usePathname()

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
        <Link href="/produtos">Loja</Link>
        <Link href="/#universo">O universo</Link>
        <Link href="/#colecoes">Coleções</Link>
        <Link href="/#atelier">O atelier</Link>
        <Link href="/#contato">Contato</Link>
      </nav>
      {showBackToTop && (
        <Link
          className="back-to-top"
          href={pathname === '/' ? '#inicio' : '#conteudo'}
          aria-label="Voltar ao topo da página"
        >
          <span aria-hidden="true">↑</span>
        </Link>
      )}
    </>
  )
}
