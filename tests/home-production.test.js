import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { expect, test } from 'vitest'

async function getAvailablePort() {
  const probe = createServer()

  await new Promise((resolveListen, rejectListen) => {
    probe.once('error', rejectListen)
    probe.listen(0, '127.0.0.1', resolveListen)
  })

  const { port } = probe.address()
  await new Promise((resolveClose, rejectClose) => {
    probe.close((error) => (error ? rejectClose(error) : resolveClose()))
  })

  return port
}

async function waitForServer(server, url) {
  const deadline = Date.now() + 30_000
  let lastError

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js encerrou antes de iniciar (código ${server.exitCode}).`)
    }

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1_000) })
      await response.body?.cancel()
      return
    } catch (error) {
      lastError = error
      await delay(250)
    }
  }

  throw new Error(`Next.js não iniciou a tempo: ${lastError}`)
}

async function stopServer(server) {
  if (server.exitCode !== null || server.signalCode !== null) {
    return
  }

  const exit = once(server, 'exit')
  server.kill('SIGTERM')

  const stoppedGracefully = await Promise.race([
    exit.then(() => true),
    delay(5_000).then(() => false),
  ])

  if (!stoppedGracefully && server.exitCode === null) {
    const forcedExit = once(server, 'exit')
    server.kill('SIGKILL')
    await forcedExit
  }
}

test('build da produção serve a home com 200 e uma rota inexistente com 404', async () => {
  const nextCli = resolve('node_modules/next/dist/bin/next')

  execFileSync(process.execPath, [nextCli, 'build'], { stdio: 'inherit' })

  const port = await getAvailablePort()
  const origin = `http://127.0.0.1:${port}`
  const server = spawn(
    process.execPath,
    [nextCli, 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    { stdio: 'inherit' },
  )

  try {
    await waitForServer(server, origin)

    const [home, missingRoute] = await Promise.all([
      fetch(`${origin}/`),
      fetch(`${origin}/esta-rota-nao-existe`),
    ])

    expect(home.status).toBe(200)
    expect(missingRoute.status).toBe(404)
  } finally {
    await stopServer(server)
  }
}, 180_000)
