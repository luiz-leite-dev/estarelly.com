import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'

const nodeImage = 'mcr.microsoft.com/devcontainers/typescript-node:24'

function readDevcontainerFile(name) {
  const path = resolve(process.cwd(), '.devcontainer', name)
  return readFileSync(path, 'utf8')
}

test('Dev Container prepara Node LTS, Playwright e Codex CLI', () => {
  const config = JSON.parse(readDevcontainerFile('devcontainer.json'))
  const compose = readDevcontainerFile('docker-compose.yml')
  const setupCommand = config.postCreateCommand

  expect(config.dockerComposeFile).toBe('docker-compose.yml')
  expect(config.service).toBe('app')
  expect(config.image).toBeUndefined()
  expect(compose).toContain(`image: ${nodeImage}`)
  expect(compose).toContain('image: postgres:17-alpine')
  expect(setupCommand).toContain('npm ci')
  expect(setupCommand).toContain('npx playwright install --with-deps chromium')
  expect(setupCommand).toContain('npm install --global @openai/codex')
  expect(config.forwardPorts).toContain(3000)
})
