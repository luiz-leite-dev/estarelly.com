import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('o Worker de teste usa o binding Hyperdrive informado e APP_ENV de produção', () => {
  const config = readFileSync('wrangler.jsonc', 'utf8')

  expect(config).toContain('"binding": "HYPERDRIVE"')
  expect(config).toContain('"id": "d1965b9cc4144df0abcdfc17d7dd07b2"')
  expect(config).toContain('"APP_ENV": "production"')
  expect(config).toContain('"nodejs_compat"')
})

function parseWranglerJsonc(content) {
  const withoutComments = content.replace(/^\s*\/\/.*$/gm, '')
  const withoutTrailingCommas = withoutComments.replace(/,(\s*[}\]])/g, '$1')
  return JSON.parse(withoutTrailingCommas)
}

test('o workflow manual publica o Worker usando somente os segredos Cloudflare', () => {
  const workflow = readFileSync('.github/workflows/cloudflare-test-deploy.yml', 'utf8')

  expect(workflow).toContain('workflow_dispatch:')
  expect(workflow).toContain('secrets.CLOUDFLARE_API_TOKEN')
  expect(workflow).toContain('secrets.CLOUDFLARE_ACCOUNT_ID')
  expect(workflow).not.toMatch(/NEON|DATABASE_URL/i)
})

test('env.staging configura o Worker de homologação separado do Worker de teste', () => {
  const raw = readFileSync('wrangler.jsonc', 'utf8')
  const config = parseWranglerJsonc(raw)

  expect(config.name).toBe('estarelly-cloudflare-test')
  expect(config.hyperdrive).toEqual([
    {
      binding: 'HYPERDRIVE',
      id: 'd1965b9cc4144df0abcdfc17d7dd07b2',
    },
  ])
  expect(config.vars.APP_ENV).toBe('production')

  const staging = config.env?.staging
  expect(staging).toBeDefined()
  expect(staging.name).toBe('estarelly-homologacao')
  expect(staging.vars).toEqual({ APP_ENV: 'staging' })
  expect(staging.hyperdrive).toEqual([
    {
      binding: 'HYPERDRIVE',
      id: 'fbd526d6e527497e9988afdde7a5cddd',
    },
  ])
  expect(staging.assets).toEqual({
    directory: '.open-next/assets',
    binding: 'ASSETS',
  })
  expect(staging.services).toEqual([
    {
      binding: 'WORKER_SELF_REFERENCE',
      service: 'estarelly-homologacao',
    },
  ])
  expect(raw).not.toMatch(/postgres(ql)?:\/\//i)
})

test('o workflow de homologação publica no push da main com concurrency e sem rodar em PR', () => {
  const workflow = readFileSync('.github/workflows/cloudflare-staging-deploy.yml', 'utf8')

  expect(workflow).toMatch(/on:\s*\n\s*push:\s*\n\s*branches:\s*\n\s*-\s*main/)
  expect(workflow).not.toContain('pull_request:')
  expect(workflow).toContain('concurrency:')
  expect(workflow).toContain('secrets.CLOUDFLARE_API_TOKEN')
  expect(workflow).toContain('secrets.CLOUDFLARE_ACCOUNT_ID')
  expect(workflow).toContain('--env staging')
  expect(workflow).not.toMatch(/NEON|DATABASE_URL/i)
})
