import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

import {
  htmlToText,
  normalizeCatalog,
  parseSharedStrings,
  parseSheetRows,
  slugify,
} from '../scripts/import-loja-integrada.mjs'

const root = process.cwd()

test('slugify remove acentos e normaliza separadores', () => {
  expect(slugify('TÚNICA DE ELDOR')).toBe('tunica-de-eldor')
  expect(slugify('Vestido Ébano')).toBe('vestido-ebano')
})

test('htmlToText limpa a descrição exportada', () => {
  expect(htmlToText('<p>Vestido <strong>medieval</strong>.</p><p>Tecido: linho</p>')).toBe(
    'Vestido medieval.\n\nTecido: linho',
  )
  expect(htmlToText('')).toBeNull()
})

test('parse de XLSX aceita namespace x: e shared strings', () => {
  const shared = parseSharedStrings(
    '<x:sst xmlns:x="urn:x"><x:si><x:t>nome</x:t></x:si><x:si><x:t>Bata</x:t></x:si></x:sst>',
  )
  const rows = parseSheetRows(
    '<x:worksheet xmlns:x="urn:x"><x:sheetData>' +
      '<x:row r="1"><x:c r="A1" t="s"><x:v>0</x:v></x:c></x:row>' +
      '<x:row r="2"><x:c r="A2" t="s"><x:v>1</x:v></x:c><x:c r="B2"><x:v>250</x:v></x:c></x:row>' +
      '</x:sheetData></x:worksheet>',
    shared,
  )
  expect(rows).toEqual([['nome'], ['Bata', '250']])
})

test('normalizeCatalog importa só ativos e preserva o SKU', () => {
  const { products, skipped, warnings } = normalizeCatalog([
    {
      sku: 'ABC123',
      nome: 'VESTIDO ÉBANO',
      ativo: 'S',
      'preco-cheio': '200',
      'descricao-completa': '<p>Vestido longo.</p>',
      'categoria-nome-nivel-1': 'Medieval',
      'estoque-situacao-em-estoque': '10 dias',
      'imagem-1': 'https://cdn.exemplo/1.jpg',
      'imagem-2': '',
    },
    { sku: 'INATIVO1', nome: 'Teste', ativo: 'N', 'preco-cheio': '5' },
    { sku: 'ABC123-p', nome: '', ativo: 'S', 'preco-cheio': '200' },
    {
      sku: 'SEM-CAT',
      nome: 'Vestido Merida',
      ativo: 'S',
      'preco-cheio': '350,00',
      'categoria-nome-nivel-1': '',
    },
  ])

  expect(products).toHaveLength(2)
  expect(products[0]).toMatchObject({
    sku: 'ABC123',
    slug: 'vestido-ebano',
    price: '200.00',
    description: 'Vestido longo.',
    category: { name: 'Vestidos', slug: 'vestidos' },
    images: ['https://cdn.exemplo/1.jpg'],
  })
  expect(products[1].category).toEqual({ name: 'Vestidos', slug: 'vestidos' })
  expect(skipped).toHaveLength(2)
  expect(warnings.some((warning) => warning.includes('prazo "10 dias"'))).toBe(true)
  expect(warnings.some((warning) => warning.includes('sem categoria'))).toBe(false)
})

test('normalizeCatalog mapeia os 9 produtos e categorias legadas para a nova taxonomia', () => {
  const { products, warnings } = normalizeCatalog([
    {
      sku: 'S1',
      nome: 'Vestido Ébano',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S2',
      nome: 'Vestido Elidriana',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S3',
      nome: 'Vestido Tharamor',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S4',
      nome: 'Vestido Merida',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': '',
    },
    {
      sku: 'S5',
      nome: 'Bata Durnheim',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S6',
      nome: 'Bata de Skarn',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S7',
      nome: 'Bata Aegir',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S8',
      nome: 'Bata Legado',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Medieval',
    },
    {
      sku: 'S9',
      nome: 'Túnica de Eldor',
      ativo: 'S',
      'preco-cheio': '200',
      'categoria-nome-nivel-1': 'Túnica',
    },
    {
      sku: 'S10',
      nome: 'Peça Nova Sem Mapa',
      ativo: 'S',
      'preco-cheio': '150',
      'categoria-nome-nivel-1': 'Túnica',
    },
    {
      sku: 'S11',
      nome: 'Peça Misteriosa',
      ativo: 'S',
      'preco-cheio': '150',
      'categoria-nome-nivel-1': '',
    },
  ])

  const byName = Object.fromEntries(products.map((product) => [product.name, product.category]))
  expect(byName['Vestido Ébano']).toEqual({ name: 'Vestidos', slug: 'vestidos' })
  expect(byName['Vestido Elidriana']).toEqual({ name: 'Vestidos', slug: 'vestidos' })
  expect(byName['Vestido Tharamor']).toEqual({ name: 'Vestidos', slug: 'vestidos' })
  expect(byName['Vestido Merida']).toEqual({ name: 'Vestidos', slug: 'vestidos' })
  expect(byName['Bata Durnheim']).toEqual({ name: 'Túnicas e Batas', slug: 'tunicas-e-batas' })
  expect(byName['Bata de Skarn']).toEqual({ name: 'Túnicas e Batas', slug: 'tunicas-e-batas' })
  expect(byName['Bata Aegir']).toEqual({ name: 'Túnicas e Batas', slug: 'tunicas-e-batas' })
  expect(byName['Bata Legado']).toEqual({ name: 'Túnicas e Batas', slug: 'tunicas-e-batas' })
  expect(byName['Túnica de Eldor']).toEqual({ name: 'Túnicas e Batas', slug: 'tunicas-e-batas' })
  expect(byName['Peça Nova Sem Mapa']).toEqual({ name: 'Túnicas e Batas', slug: 'tunicas-e-batas' })
  expect(byName['Peça Misteriosa']).toEqual({ name: 'Sem categoria', slug: 'sem-categoria' })
  expect(warnings.some((warning) => warning.includes('Peça Misteriosa'))).toBe(true)
})

test('o importador recusa gravar em produção', () => {
  expect(() =>
    execFileSync('node', ['scripts/import-loja-integrada.mjs', 'inexistente.xlsx', '--apply'], {
      cwd: resolve(root),
      env: { ...process.env, APP_ENV: 'production' },
      stdio: 'pipe',
    }),
  ).toThrow()
})
