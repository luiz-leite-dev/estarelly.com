import { expect, test } from 'vitest'
import { BRAND_LINKS, getBrandLinks } from '../src/links'

test('BRAND_LINKS contém exatamente os três canais oficiais na ordem definida', () => {
  expect(BRAND_LINKS.map((link) => ({ label: link.label, href: link.href }))).toEqual([
    { label: 'Loja', href: '/produtos' },
    { label: 'Instagram', href: 'https://www.instagram.com/estarellybyclau' },
    { label: 'WhatsApp', href: 'https://wa.me/5541991479258' },
  ])
})

test('links externos usam https e apenas a loja é o destaque primário', () => {
  for (const link of BRAND_LINKS) {
    if (link.external) {
      expect(new URL(link.href).protocol).toBe('https:')
    } else {
      expect(link.href.startsWith('/') && !link.href.startsWith('//')).toBe(true)
    }
  }

  expect(BRAND_LINKS.filter((link) => link.primary).map((link) => link.id)).toEqual(['loja'])
})

test('STORE_URL troca o destino do botão Loja sem mexer nos demais canais', () => {
  const links = getBrandLinks('https://estarelly.lojaintegrada.com.br')

  expect(links[0]).toMatchObject({
    id: 'loja',
    href: 'https://estarelly.lojaintegrada.com.br',
    external: true,
    primary: true,
  })
  expect(links.slice(1)).toEqual(BRAND_LINKS.slice(1))
  expect(getBrandLinks(undefined)[0].href).toBe('/produtos')
})
