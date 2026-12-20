import pg from 'pg'

if (process.env.NODE_ENV === 'production') {
  throw new Error('O seed de desenvolvimento não pode rodar em produção.')
}

const connectionString = process.env.DATABASE_URL_UNPOOLED

if (!connectionString) {
  throw new Error('A variável DATABASE_URL_UNPOOLED precisa estar configurada.')
}

const pool = new pg.Pool({ connectionString, max: 1 })

try {
  await pool.query('CREATE SCHEMA IF NOT EXISTS app')
} finally {
  await pool.end()
}
