import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const root = process.cwd()

test('Codespace inicia um Postgres local persistente', () => {
  const composePath = resolve(root, '.devcontainer/docker-compose.yml')
  expect(existsSync(composePath)).toBe(true)

  const compose = readFileSync(composePath, 'utf8')
  expect(compose).toContain('postgres:')
  expect(compose).toContain('pg_isready')
  expect(compose).toContain('estarelly-postgres-data')
})

test('o Dev Container usa o serviço Postgres e encaminha sua porta', () => {
  const config = JSON.parse(readFileSync(resolve(root, '.devcontainer/devcontainer.json'), 'utf8'))

  expect(config.dockerComposeFile).toBe('docker-compose.yml')
  expect(config.service).toBe('app')
  expect(config.forwardPorts).toContain(5432)
})

test('o template documenta as URLs e o arquivo local fica fora do Git', () => {
  const envExample = readFileSync(resolve(root, '.env.example'), 'utf8')
  const gitignore = readFileSync(resolve(root, '.gitignore'), 'utf8')

  expect(envExample).toContain('DATABASE_URL=')
  expect(envExample).toContain('DATABASE_URL_UNPOOLED=')
  expect(gitignore).toContain('.env*')
  expect(gitignore).toContain('!.env.example')
})

test('o cliente centraliza pg e Drizzle', () => {
  const client = readFileSync(resolve(root, 'src/db/client.ts'), 'utf8')
  expect(client).toContain("from 'pg'")
  expect(client).toContain("from 'drizzle-orm/node-postgres'")
  expect(client).toContain('DATABASE_URL')
})

test('pg e Drizzle estão declarados como dependências de produção', () => {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
  expect(pkg.dependencies.pg).toBeDefined()
  expect(pkg.dependencies['drizzle-orm']).toBeDefined()
})

test('o seed recusa APP_ENV de produção sem depender de NODE_ENV', () => {
  const seed = readFileSync(resolve(root, 'scripts/seed.mjs'), 'utf8')

  expect(seed).toContain("process.env.APP_ENV === 'production'")
  expect(seed).not.toContain('process.env.NODE_ENV')
})

test('o build de preview Vercel migra e semeia antes do build', () => {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
  const build = readFileSync(resolve(root, 'scripts/vercel-build.mjs'), 'utf8')
  const vercel = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'))

  expect(vercel.buildCommand).toBe('npm run vercel-build')
  expect(pkg.scripts['vercel-build']).toBe('node scripts/vercel-build.mjs')
  expect(build).toContain("process.env.VERCEL_ENV === 'preview'")
  expect(build.indexOf('db:migrate')).toBeLessThan(build.indexOf('db:seed'))
  expect(build.indexOf('db:seed')).toBeLessThan(build.indexOf("'next', 'build'"))
})
