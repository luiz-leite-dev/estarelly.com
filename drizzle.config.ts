import { defineConfig } from 'drizzle-kit'

const url = process.env.DATABASE_URL_UNPOOLED

if (!url) {
  throw new Error('A variável DATABASE_URL_UNPOOLED precisa estar configurada.')
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: { url },
})
