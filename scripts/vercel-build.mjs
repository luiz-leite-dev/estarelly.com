import { spawnSync } from 'node:child_process'

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(args) {
  const result = spawnSync(npm, args, { stdio: 'inherit', env: process.env })

  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

if (process.env.VERCEL_ENV === 'preview') {
  run(['run', 'db:migrate'])
  run(['run', 'db:seed'])
}

run(['exec', '--', 'next', 'build'])
