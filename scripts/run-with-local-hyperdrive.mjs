import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const [task, ...args] = process.argv.slice(2)

if (
  process.env.DATABASE_URL &&
  !process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE
) {
  process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE = process.env.DATABASE_URL
}

const entrypoints = {
  dev: ['next/dist/bin/next', 'dev'],
  e2e: ['@playwright/test/cli', 'test'],
  preview: ['wrangler/bin/wrangler.js', 'dev'],
}

const entrypoint = entrypoints[task]

if (!entrypoint) {
  throw new Error('Use dev, e2e ou preview como tarefa local.')
}

const result = spawnSync(
  process.execPath,
  [resolve('node_modules', entrypoint[0]), ...entrypoint.slice(1), ...args],
  { stdio: 'inherit', env: process.env },
)

if (result.error) throw result.error
process.exit(result.status ?? 1)
