import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, MessageCircle, ShoppingBag } from 'lucide-react'
import { getBrandLinks, type BrandLinkIcon } from '@/src/links'
import styles from './links.module.css'

const PAGE_TITLE = 'Links | Estarelly — The Medieval Atelier'
const PAGE_DESCRIPTION =
  'Acesse a loja, o Instagram (@estarellybyclau) e o WhatsApp da Estarelly — The Medieval Atelier.'

export const metadata: Metadata = {
  metadataBase: new URL('https://estarelly.com'),
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Estarelly — The Medieval Atelier',
    url: '/links',
    images: [
      {
        url: '/references/estarelly-logo.png',
        width: 872,
        height: 872,
        alt: 'Estarelly — The Medieval Atelier',
      },
    ],
  },
}

export const dynamic = 'force-dynamic'

function ChannelIcon({ icon }: { icon: BrandLinkIcon }) {
  switch (icon) {
    case 'store':
      return <ShoppingBag aria-hidden="true" size={21} strokeWidth={1.75} />
    case 'instagram':
      return (
        <svg
          aria-hidden="true"
          fill="none"
          height="21"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.75"
          viewBox="0 0 24 24"
          width="21"
        >
          <rect height="20" rx="5" ry="5" width="20" x="2" y="2" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" fill="currentColor" r="1" stroke="none" />
        </svg>
      )
    case 'whatsapp':
      return <MessageCircle aria-hidden="true" size={21} strokeWidth={1.75} />
  }
}

export default function LinksPage() {
  return (
    <div className={styles.page}>
      <a className="skip-link" href="#conteudo">
        Pular para os links
      </a>
      <div className={styles.grain} aria-hidden="true" />

      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.medallion}>
            <Image
              alt="Logo da Estarelly"
              className={styles.logo}
              height={872}
              priority
              sizes="104px"
              src="/references/estarelly-logo.png"
              width={872}
            />
          </div>
          <p className={styles.eyebrow}>
            <span aria-hidden="true" className={styles.eyebrowLine} />
            The Medieval Atelier
            <span aria-hidden="true" className={styles.eyebrowLine} />
          </p>
          <h1 className={styles.title}>
            Estarelly
            <span aria-hidden="true" className={styles.titleOrnament}>
              ✦
            </span>
          </h1>
          <p className={styles.tagline}>Moda, poesia e imaginação em um universo medieval.</p>
        </header>

        <main className={styles.main} id="conteudo">
          <nav aria-label="Canais da Estarelly" className={styles.nav}>
            <ul className={styles.list}>
              {getBrandLinks().map((item) => {
                const className = `${styles.linkButton} ${item.primary ? styles.primary : styles.secondary}`
                const content = (
                  <>
                    <span className={styles.iconBox}>
                      <ChannelIcon icon={item.icon} />
                    </span>
                    <span className={styles.textGroup}>
                      <span className={styles.label}>{item.label}</span>
                      <span className={styles.description}>{item.description}</span>
                    </span>
                    <span className={styles.trailing}>
                      {item.external ? (
                        <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.75} />
                      ) : (
                        <ArrowRight aria-hidden="true" size={20} strokeWidth={1.75} />
                      )}
                    </span>
                    {item.external && <span className="sr-only"> (abre em nova aba)</span>}
                  </>
                )

                return (
                  <li key={item.id}>
                    {item.external ? (
                      <a
                        className={className}
                        href={item.href}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {content}
                      </a>
                    ) : (
                      <Link className={className} href={item.href}>
                        {content}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>
        </main>

        <footer className={styles.footer}>
          <span aria-hidden="true" className={styles.ornament}>
            ✧
          </span>
          <small>© {new Date().getFullYear()} Estarelly</small>
        </footer>
      </div>
    </div>
  )
}
