import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

test('Dev Container prepara Node LTS, Playwright e Codex CLI', () => {
  const configPath = resolve(process.cwd(), '.devcontainer/devcontainer.json')
  const config = JSON.parse(readFileSync(configPath, 'utf8'))
  const setupCommand = config.postCreateCommand

  expect(config.image).toBe('mcr.microsoft.com/devcontainers/typescript-node:24')
  expect(setupCommand).toContain('npm ci')
  expect(setupCommand).toContain('npx playwright install --with-deps chromium')
  expect(setupCommand).toContain('npm install --global @openai/codex')
  expect(config.forwardPorts).toContain(3000)
})
