import './globals.css'

export const metadata = {
  title: 'Estarelly — The Medieval Atelier',
  description:
    'Estarelly — moda, poesia e imaginação em um universo de inspiração medieval.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
