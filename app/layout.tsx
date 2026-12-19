import './globals.css'
import type { ReactNode } from 'react'

export const metadata = {
  title: 'Estarelly — The Medieval Atelier',
  description: 'Estarelly — moda, poesia e imaginação em um universo de inspiração medieval.',
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
