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

test('as URLs locais apontam para o serviço Postgres do Dev Container', () => {
  const env = readFileSync(resolve(root, '.env.local'), 'utf8')
  expect(env).toContain('DATABASE_URL=postgres://')
  expect(env).toContain('DATABASE_URL_UNPOOLED=postgres://')
  expect(env).toContain('@postgres:5432/')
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
