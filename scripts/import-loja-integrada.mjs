// Importa o catálogo exportado da Loja Integrada (XLSX) para o Postgres.
//
// Uso:
//   node scripts/import-loja-integrada.mjs <produtos.xlsx>           # dry-run: só relatório
//   node scripts/import-loja-integrada.mjs <produtos.xlsx> --apply   # grava no banco
//
// A gravação usa DATABASE_URL_UNPOOLED (conexão direta), é transacional e
// idempotente: produtos são atualizados por slug e variações por SKU, então
// rodar de novo não duplica. Somente produtos ativos entram; inativos e
// variações órfãs são listados no relatório e ignorados.
// Recusa rodar em produção, igual ao seed de desenvolvimento.

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { inflateRawSync } from 'node:zlib'
import { resolveProductCategory } from '../src/catalog/categories.mjs'

const IMAGE_COLUMNS = ['imagem-1', 'imagem-2', 'imagem-3', 'imagem-4', 'imagem-5']
const FALLBACK_CATEGORY = 'Sem categoria'

export function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function decodeXmlEntities(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&')
}

export function htmlToText(html) {
  if (!html) return null
  const text = decodeXmlEntities(
    html
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\/\s*(p|div|li|h[1-6])\s*>/gi, '\n\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return text || null
}

// --- Leitura mínima de XLSX (zip + XML), sem dependência nova ---

function readZipEntries(buffer) {
  // Localiza o End of Central Directory e percorre o diretório central.
  let eocd = -1
  for (let i = buffer.length - 22; i >= 0; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('Arquivo XLSX inválido: diretório zip não encontrado.')

  const total = buffer.readUInt16LE(eocd + 10)
  let offset = buffer.readUInt32LE(eocd + 16)
  const entries = new Map()

  for (let i = 0; i < total; i++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) break
    const method = buffer.readUInt16LE(offset + 10)
    const compressedSize = buffer.readUInt32LE(offset + 20)
    const nameLength = buffer.readUInt16LE(offset + 28)
    const extraLength = buffer.readUInt16LE(offset + 30)
    const commentLength = buffer.readUInt16LE(offset + 32)
    const localOffset = buffer.readUInt32LE(offset + 42)
    const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLength)

    const localNameLength = buffer.readUInt16LE(localOffset + 26)
    const localExtraLength = buffer.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize)
    entries.set(name, method === 8 ? inflateRawSync(compressed) : Buffer.from(compressed))

    offset += 46 + nameLength + extraLength + commentLength
  }
  return entries
}

function stripNamespaces(xml) {
  return xml.replace(/<\/?[A-Za-z0-9]+:/g, (tag) => (tag.startsWith('</') ? '</' : '<'))
}

export function parseSharedStrings(rawXml) {
  const xml = stripNamespaces(rawXml)
  const strings = []
  for (const match of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    const parts = [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((part) =>
      decodeXmlEntities(part[1]),
    )
    strings.push(parts.join(''))
  }
  return strings
}

function columnIndex(cellRef) {
  const letters = cellRef.replace(/[0-9]/g, '')
  let index = 0
  for (const letter of letters) index = index * 26 + (letter.charCodeAt(0) - 64)
  return index - 1
}

export function parseSheetRows(rawXml, sharedStrings) {
  const xml = stripNamespaces(rawXml)
  const rows = []
  for (const rowMatch of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = []
    for (const cellMatch of rowMatch[1].matchAll(/<c\s+([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cellMatch[1]
      const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1]
      const type = /t="([^"]+)"/.exec(attrs)?.[1]
      const inline = /<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>/.exec(cellMatch[2])?.[1]
      const rawValue = /<v>([\s\S]*?)<\/v>/.exec(cellMatch[2])?.[1]
      let value = ''
      if (inline !== undefined) value = decodeXmlEntities(inline)
      else if (rawValue !== undefined) {
        value = type === 's' ? (sharedStrings[Number(rawValue)] ?? '') : decodeXmlEntities(rawValue)
      }
      if (ref) cells[columnIndex(ref)] = value
    }
    rows.push(cells)
  }
  return rows
}

export function readCatalogRows(xlsxPath) {
  const entries = readZipEntries(readFileSync(xlsxPath))
  const sheetName = [...entries.keys()].find((name) => /^xl\/worksheets\/sheet\d+\.xml$/.test(name))
  if (!sheetName) throw new Error('Arquivo XLSX inválido: planilha não encontrada.')

  const sharedStrings = entries.has('xl/sharedStrings.xml')
    ? parseSharedStrings(entries.get('xl/sharedStrings.xml').toString('utf8'))
    : []
  const rows = parseSheetRows(entries.get(sheetName).toString('utf8'), sharedStrings)
  if (rows.length === 0) throw new Error('Planilha vazia.')

  const headers = rows[0].map((header) => (header ?? '').trim())
  return rows.slice(1).map((cells) => {
    const row = {}
    headers.forEach((header, index) => {
      if (header) row[header] = (cells[index] ?? '').trim()
    })
    return row
  })
}

// --- Normalização para o schema atual (categories/products/variants/images) ---

export function normalizeCatalog(rows) {
  const products = []
  const skipped = []
  const warnings = []

  for (const row of rows) {
    const sku = row['sku'] ?? ''
    const name = row['nome'] ?? ''

    // Linhas de variação não têm nome próprio; a variação padrão do produto
    // é criada a partir da linha do produto, preservando o SKU.
    if (!name) {
      skipped.push({ sku, reason: 'linha de variação sem produto ativo correspondente' })
      continue
    }
    if ((row['ativo'] ?? '').toUpperCase() !== 'S') {
      skipped.push({ sku, name, reason: 'produto inativo na Loja Integrada' })
      continue
    }
    if (!sku) {
      skipped.push({ name, reason: 'produto ativo sem SKU' })
      continue
    }

    const price = Number(String(row['preco-cheio'] ?? '').replace(',', '.'))
    if (!Number.isFinite(price) || price <= 0) {
      skipped.push({ sku, name, reason: `preço inválido: "${row['preco-cheio'] ?? ''}"` })
      continue
    }

    const slug = slugify(name)
    const sourceCategoryName = row['categoria-nome-nivel-1'] || ''
    const sourceCategorySlug = sourceCategoryName ? slugify(sourceCategoryName) : ''
    const { category, usedFallback } = resolveProductCategory({
      sku,
      slug,
      sourceCategoryName,
      sourceCategorySlug,
      fallbackCategory: { name: FALLBACK_CATEGORY, slug: slugify(FALLBACK_CATEGORY) },
    })
    if (usedFallback) {
      warnings.push(`${name} (${sku}) está sem categoria; usando "${FALLBACK_CATEGORY}".`)
    }
    const leadTime = row['estoque-situacao-em-estoque']
    if (leadTime) {
      warnings.push(
        `${name} (${sku}): prazo "${leadTime}" ainda não tem campo no schema; não importado.`,
      )
    }

    products.push({
      sku,
      name,
      slug,
      description: htmlToText(row['descricao-completa']),
      price: price.toFixed(2),
      category,
      sourceCategory: sourceCategoryName || FALLBACK_CATEGORY,
      images: IMAGE_COLUMNS.map((column) => row[column]).filter((url) =>
        /^https?:\/\//.test(url ?? ''),
      ),
    })
  }

  return { products, skipped, warnings }
}

export function formatReport({ products, skipped, warnings }, apply) {
  const lines = [
    apply ? 'Importação aplicada.' : 'Dry-run: nada foi gravado. Use --apply para gravar.',
    `Produtos ativos a importar: ${products.length}`,
  ]
  for (const product of products) {
    const categoryLabel =
      product.sourceCategory && product.sourceCategory !== product.category.name
        ? `${product.category.name} (origem: ${product.sourceCategory})`
        : product.category.name
    lines.push(
      `  - ${product.name} (${product.sku}) · R$ ${product.price} · ${categoryLabel} · ${product.images.length} imagem(ns)`,
    )
  }
  if (skipped.length > 0) {
    lines.push(`Ignorados: ${skipped.length}`)
    for (const item of skipped) {
      lines.push(`  - ${item.name ?? item.sku ?? '(sem identificação)'}: ${item.reason}`)
    }
  }
  if (warnings.length > 0) {
    lines.push('Avisos:')
    for (const warning of warnings) lines.push(`  - ${warning}`)
  }
  return lines.join('\n')
}

async function applyCatalog(products) {
  if (process.env.APP_ENV === 'production' || process.env.VERCEL_ENV === 'production') {
    throw new Error('A importação do catálogo não pode rodar em produção.')
  }
  const connectionString = process.env.DATABASE_URL_UNPOOLED
  if (!connectionString) {
    throw new Error('A variável DATABASE_URL_UNPOOLED precisa estar configurada.')
  }

  const { default: pg } = await import('pg')
  const client = new pg.Client({ connectionString })
  await client.connect()
  try {
    await client.query('BEGIN')
    for (const product of products) {
      const category = await client.query(
        `INSERT INTO app.categories (name, slug) VALUES ($1, $2)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [product.category.name, product.category.slug],
      )
      const inserted = await client.query(
        `INSERT INTO app.products (category_id, name, slug, description, price)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (slug) DO UPDATE SET
           category_id = EXCLUDED.category_id,
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           price = EXCLUDED.price,
           updated_at = now()
         RETURNING id`,
        [category.rows[0].id, product.name, product.slug, product.description, product.price],
      )
      const productId = inserted.rows[0].id

      await client.query(
        `INSERT INTO app.product_variants (product_id, sku, size, color, stock)
         VALUES ($1, $2, NULL, NULL, 0)
         ON CONFLICT (sku) DO UPDATE SET product_id = EXCLUDED.product_id, updated_at = now()`,
        [productId, product.sku],
      )

      // storage_key guarda a URL atual da imagem; baixar para storage
      // próprio é um passo posterior, antes da virada do domínio.
      await client.query('DELETE FROM app.product_images WHERE product_id = $1', [productId])
      for (const [position, url] of product.images.entries()) {
        await client.query(
          `INSERT INTO app.product_images (product_id, storage_key, alt_text, position)
           VALUES ($1, $2, $3, $4)`,
          [productId, url, product.name, position],
        )
      }
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

async function main(argv) {
  const apply = argv.includes('--apply')
  const xlsxPath = argv.find((arg) => !arg.startsWith('--'))
  if (!xlsxPath) {
    throw new Error('Uso: node scripts/import-loja-integrada.mjs <produtos.xlsx> [--apply]')
  }
  if (apply && (process.env.APP_ENV === 'production' || process.env.VERCEL_ENV === 'production')) {
    throw new Error('A importação do catálogo não pode rodar em produção.')
  }
  const catalog = normalizeCatalog(readCatalogRows(xlsxPath))
  if (apply) await applyCatalog(catalog.products)
  console.log(formatReport(catalog, apply))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
