import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('o Worker de teste usa o binding Hyperdrive informado e APP_ENV de produção', () => {
  const config = readFileSync('wrangler.jsonc', 'utf8')

  expect(config).toContain('"binding": "HYPERDRIVE"')
  expect(config).toContain('"id": "d1965b9cc4144df0abcdfc17d7dd07b2"')
  expect(config).toContain('"APP_ENV": "production"')
  expect(config).toContain('"nodejs_compat"')
})

test('o workflow manual publica o Worker usando somente os segredos Cloudflare', () => {
  const workflow = readFileSync('.github/workflows/cloudflare-test-deploy.yml', 'utf8')

  expect(workflow).toContain('workflow_dispatch:')
  expect(workflow).toContain('secrets.CLOUDFLARE_API_TOKEN')
  expect(workflow).toContain('secrets.CLOUDFLARE_ACCOUNT_ID')
  expect(workflow).not.toMatch(/NEON|DATABASE_URL/i)
})
