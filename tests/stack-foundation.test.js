import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('fundação de configuração e stack', () => {
  it('documenta as variáveis locais sem incluir valores reais', () => {
    const example = readFileSync('.env.example', 'utf8')
    const assignments = example
      .split('\n')
      .filter((line) => line.trim() && !line.trim().startsWith('#'))

    expect(assignments).toContain('DATABASE_URL=')
    expect(assignments.length).toBeGreaterThan(0)
    expect(assignments.every((line) => /^[A-Z0-9_]+=$/.test(line))).toBe(true)
  })

  it('registra a stack e as consequências em um ADR', () => {
    const adr = readFileSync('docs/adr/0001-stack.md', 'utf8')

    expect(adr).toContain('## Contexto')
    expect(adr).toContain('## Decisão')
    expect(adr).toContain('## Consequências')
    expect(adr).toContain('Drizzle')
    expect(adr).toContain('Neon')
    expect(adr).toContain('Cloudflare')
  })
})
