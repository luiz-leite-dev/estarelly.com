import pg from 'pg'
import { applyCategoryRedesign } from '../src/catalog/categories.mjs'

if (process.env.APP_ENV === 'production') {
  throw new Error('O seed de desenvolvimento não pode rodar em produção.')
}

const connectionString = process.env.DATABASE_URL_UNPOOLED

if (!connectionString) {
  throw new Error('A variável DATABASE_URL_UNPOOLED precisa estar configurada.')
}

const pool = new pg.Pool({ connectionString, max: 1 })

try {
  await pool.query('CREATE SCHEMA IF NOT EXISTS app')
  const client = await pool.connect()
  try {
    const summary = await applyCategoryRedesign(client)
    console.log(
      [
        `Categorias garantidas: ${summary.categoriesEnsured}`,
        `Produtos recategorizados: ${summary.recategorizedProducts}`,
        summary.removedLegacyCategories.length > 0
          ? `Categorias antigas removidas (vazias): ${summary.removedLegacyCategories.join(', ')}`
          : null,
        summary.keptLegacyCategories.length > 0
          ? `Categorias antigas mantidas (ainda têm produtos): ${summary.keptLegacyCategories.join(', ')}`
          : null,
      ]
        .filter(Boolean)
        .join(' · '),
    )
  } finally {
    client.release()
  }
} finally {
  await pool.end()
}
