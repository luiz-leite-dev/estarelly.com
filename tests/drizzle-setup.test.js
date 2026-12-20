import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const root = process.cwd()

test('Drizzle usa DATABASE_URL_UNPOOLED e arquivos de migração versionados', () => {
  const config = readFileSync(resolve(root, 'drizzle.config.ts'), 'utf8')
  expect(config).toContain('DATABASE_URL_UNPOOLED')
  expect(config).toContain("dialect: 'postgresql'")
  expect(existsSync(resolve(root, 'drizzle/meta/_journal.json'))).toBe(true)
  expect(existsSync(resolve(root, 'drizzle/0000_initial.sql'))).toBe(true)
})

test('o seed recusa ambiente de produção antes de acessar o banco', () => {
  expect(() =>
    execFileSync('node', ['--env-file-if-exists=.env.local', 'scripts/seed.mjs'], {
      cwd: root,
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: 'pipe',
    }),
  ).toThrow()
})

test('o seed pode ser repetido no banco local', () => {
  execFileSync('node', ['--env-file-if-exists=.env.local', 'scripts/seed.mjs'], {
    cwd: root,
    stdio: 'pipe',
  })
  execFileSync('node', ['--env-file-if-exists=.env.local', 'scripts/seed.mjs'], {
    cwd: root,
    stdio: 'pipe',
  })
})
