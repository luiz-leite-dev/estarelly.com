export type BrandLinkIcon = 'store' | 'instagram' | 'whatsapp'

export type BrandLink = {
  id: string
  label: string
  description: string
  href: string
  icon: BrandLinkIcon
  external: boolean
  primary?: boolean
}

/**
 * Lista única de botões exibidos na página /links.
 * Para adicionar, remover ou reordenar canais, edite apenas este array.
 * O destino do botão Loja pode ser trocado pela variável STORE_URL
 * (em produção, enquanto a loja nova não vira, aponta para a Loja Integrada).
 */
export const BRAND_LINKS: readonly BrandLink[] = [
  {
    id: 'loja',
    label: 'Loja',
    description: 'Ver peças do atelier',
    href: '/produtos',
    icon: 'store',
    external: false,
    primary: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    description: '@estarellybyclau',
    href: 'https://www.instagram.com/estarellybyclau',
    icon: 'instagram',
    external: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    description: 'Atendimento pelo WhatsApp',
    href: 'https://wa.me/5541991479258',
    icon: 'whatsapp',
    external: true,
  },
] as const

export function getBrandLinks(storeUrl: string | undefined = process.env.STORE_URL): BrandLink[] {
  if (!storeUrl) {
    return [...BRAND_LINKS]
  }

  return BRAND_LINKS.map((link) =>
    link.id === 'loja'
      ? { ...link, href: storeUrl, external: /^https?:\/\//.test(storeUrl) }
      : link,
  )
}
