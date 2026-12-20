import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const ROOT = resolve(import.meta.dirname, '..')
const WRANGLER = join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js')
const CONFIG = join(ROOT, 'stats-worker', 'wrangler.jsonc')
const KEY = 'think/ai-test/2026-01-01-demo.md'
const OTHER_KEY = 'think/ai-test/2026-01-02-demo.md'
const VISITOR_A = '11111111-1111-4111-8111-111111111111'
const VISITOR_B = '22222222-2222-4222-8222-222222222222'
const ORIGIN = 'https://livebug.github.io'
const SECRET = 'test-secret'

const results = []
let devServer = null
let persistDir = ''
let baseUrl = ''

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
}

function env() {
  return { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' }
}

function runWrangler(args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [WRANGLER, ...args], {
      cwd: ROOT,
      env: env(),
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => (stdout += chunk))
    child.stderr.on('data', (chunk) => (stderr += chunk))
    child.on('error', reject)
    child.on('exit', (code) => {
      if (code === 0) resolvePromise({ stdout, stderr })
      else {
        reject(
          new Error(
            `wrangler ${args.join(' ')} exited with ${code}\n${stdout.slice(-2000)}\n${stderr.slice(-2000)}`,
          ),
        )
      }
    })
  })
}

function freePort() {
  return new Promise((resolvePromise, reject) => {
    const server = net.createServer()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolvePromise(port))
    })
  })
}

async function stopServer() {
  if (!devServer || devServer.exitCode !== null) return
  if (process.platform === 'win32') {
    await new Promise((resolvePromise) => {
      const killer = spawn('taskkill', ['/pid', String(devServer.pid), '/T', '/F'], {
        stdio: 'ignore',
      })
      killer.on('exit', resolvePromise)
      killer.on('error', resolvePromise)
    })
  } else {
    devServer.kill('SIGTERM')
    await Promise.race([once(devServer, 'exit'), delay(5000)])
    if (devServer.exitCode === null) devServer.kill('SIGKILL')
  }
  await Promise.race([once(devServer, 'exit'), delay(2000)]).catch(() => {})
}

async function call(method, path, { visitor, body, origin = ORIGIN, rawBody } = {}) {
  const headers = {}
  if (origin !== null) headers.Origin = origin
  if (visitor) headers['X-Visitor-Id'] = visitor
  if (body !== undefined || rawBody !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body:
      rawBody !== undefined
        ? rawBody
        : body === undefined
          ? undefined
          : JSON.stringify(body),
  })
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    // non-JSON error body is still asserted through status/header
  }
  return { status: response.status, data, headers: response.headers }
}

function stats(key = KEY, visitor, origin = ORIGIN) {
  return call('GET', `/api/stats?key=${encodeURIComponent(key)}`, { visitor, origin })
}

function view(key = KEY, visitor = VISITOR_A, origin = ORIGIN) {
  return call('POST', '/api/view', { visitor, body: { key }, origin })
}

function like(liked, key = KEY, visitor = VISITOR_A, origin = ORIGIN) {
  return call('PUT', '/api/like', { visitor, body: { key, liked }, origin })
}

async function waitForWorker() {
  for (let attempt = 0; attempt < 160; attempt += 1) {
    if (devServer.exitCode !== null) {
      throw new Error('wrangler dev exited before it became ready')
    }
    try {
      const response = await fetch(`${baseUrl}/api/stats?key=${encodeURIComponent(KEY)}`)
      if (response.status > 0) return
    } catch {
      // server not listening yet
    }
    await delay(250)
  }
  throw new Error('wrangler dev did not become ready in time')
}

const tests = [
  {
    name: 'fresh stats are zero',
    async run() {
      const response = await stats(KEY)
      assertEqual(response.status, 200, 'status')
      assertEqual(response.data.views, 0, 'views')
      assertEqual(response.data.likes, 0, 'likes')
      assertEqual(response.data.liked, false, 'liked')
    },
  },
  {
    name: 'CORS allows the site origin and rejects others',
    async run() {
      const allowed = await stats(KEY)
      assertEqual(allowed.headers.get('access-control-allow-origin'), ORIGIN, 'allow-origin')
      assertEqual(allowed.headers.get('cache-control'), 'no-store', 'cache-control')

      const preflight = await call('OPTIONS', '/api/stats')
      assertEqual(preflight.status, 204, 'preflight status')
      assertEqual(preflight.headers.get('access-control-allow-origin'), ORIGIN, 'preflight allow-origin')
      assert(
        (preflight.headers.get('access-control-allow-methods') ?? '').includes('PUT'),
        'preflight should allow PUT',
      )

      const rejected = await stats(KEY, undefined, 'https://evil.example')
      assertEqual(rejected.status, 403, 'rejected status')
      assertEqual(rejected.headers.get('access-control-allow-origin'), null, 'rejected allow-origin')
    },
  },
  {
    name: 'views are per visitor and per day',
    async run() {
      const first = await view(KEY, VISITOR_A)
      assertEqual(first.data.views, 1, 'first visit')
      const duplicate = await view(KEY, VISITOR_A)
      assertEqual(duplicate.data.views, 1, 'same visitor repeated')
      const second = await view(KEY, VISITOR_B)
      assertEqual(second.data.views, 2, 'second visitor')
      const other = await stats(OTHER_KEY)
      assertEqual(other.data.views, 0, 'other article is independent')
    },
  },
  {
    name: 'likes are per visitor and idempotent',
    async run() {
      const first = await like(true, KEY, VISITOR_A)
      assertEqual(first.data.likes, 1, 'first like')
      assertEqual(first.data.liked, true, 'liked after first like')
      const duplicate = await like(true, KEY, VISITOR_A)
      assertEqual(duplicate.data.likes, 1, 'duplicate like')
      const second = await like(true, KEY, VISITOR_B)
      assertEqual(second.data.likes, 2, 'second visitor like')
      const readA = await stats(KEY, VISITOR_A)
      assertEqual(readA.data.liked, true, 'visitor A liked flag')
      const removed = await like(false, KEY, VISITOR_A)
      assertEqual(removed.data.likes, 1, 'after unlike')
      assertEqual(removed.data.liked, false, 'liked after unlike')
      const removedAgain = await like(false, KEY, VISITOR_A)
      assertEqual(removedAgain.data.likes, 1, 'duplicate unlike')
    },
  },
  {
    name: 'invalid keys, visitors and bodies are rejected',
    async run() {
      const badKey = await call('GET', `/api/stats?key=${encodeURIComponent('../etc/passwd')}`)
      assertEqual(badKey.status, 400, 'bad key status')
      assertEqual(badKey.data?.error?.code, 'INVALID_KEY', 'bad key code')

      const traversal = await call('POST', '/api/view', {
        visitor: VISITOR_A,
        body: { key: 'learn/x/../../x.md' },
      })
      assertEqual(traversal.status, 400, 'traversal status')
      assertEqual(traversal.data?.error?.code, 'INVALID_KEY', 'traversal code')

      const missingVisitor = await call('POST', '/api/view', { body: { key: KEY } })
      assertEqual(missingVisitor.status, 400, 'missing visitor status')
      assertEqual(missingVisitor.data?.error?.code, 'INVALID_VISITOR', 'missing visitor code')

      const badVisitor = await stats(KEY, 'not-a-uuid')
      assertEqual(badVisitor.status, 400, 'bad visitor status')
      assertEqual(badVisitor.data?.error?.code, 'INVALID_VISITOR', 'bad visitor code')

      const badLike = await call('PUT', '/api/like', {
        visitor: VISITOR_A,
        body: { key: KEY, liked: 'yes' },
      })
      assertEqual(badLike.status, 400, 'bad liked status')
      assertEqual(badLike.data?.error?.code, 'INVALID_BODY', 'bad liked code')

      const badJson = await call('POST', '/api/view', {
        visitor: VISITOR_A,
        rawBody: '{not json',
      })
      assertEqual(badJson.status, 400, 'bad json status')
      assertEqual(badJson.data?.error?.code, 'INVALID_BODY', 'bad json code')

      const unknown = await call('GET', '/api/nope')
      assertEqual(unknown.status, 404, 'unknown endpoint status')

      const wrongMethod = await call('GET', '/api/view')
      assertEqual(wrongMethod.status, 405, 'wrong method status')
      assertEqual(wrongMethod.headers.get('allow'), 'POST', 'wrong method allow')
    },
  },
  {
    name: 'raw visitor ids are not stored in D1',
    async run() {
      const { stdout } = await runWrangler([
        'd1',
        'execute',
        'vpblogs-stats',
        '--local',
        '--persist-to',
        persistDir,
        '--config',
        CONFIG,
        '--command',
        'SELECT visitor_hash FROM page_views UNION ALL SELECT visitor_hash FROM page_likes',
        '--json',
      ])
      const parsed = JSON.parse(stdout.trim())
      const rows = parsed.flatMap((entry) => entry.results ?? [])
      assert(rows.length > 0, 'expected stored visitor hashes')
      for (const row of rows) {
        assert(/^[0-9a-f]{64}$/.test(row.visitor_hash), 'stored hash should be 64 hex characters')
        assert(row.visitor_hash !== VISITOR_A && row.visitor_hash !== VISITOR_B, 'raw visitor id stored')
      }
    },
  },
]

async function main() {
  persistDir = await mkdtemp(join(tmpdir(), 'vpblogs-stats-'))
  await runWrangler([
    'd1',
    'migrations',
    'apply',
    'vpblogs-stats',
    '--local',
    '--persist-to',
    persistDir,
    '--config',
    CONFIG,
    '--force',
  ])

  const port = await freePort()
  baseUrl = `http://127.0.0.1:${port}`
  let logs = ''
  devServer = spawn(
    process.execPath,
    [
      WRANGLER,
      'dev',
      '--config',
      CONFIG,
      '--local',
      '--ip',
      '127.0.0.1',
      '--port',
      String(port),
      '--persist-to',
      persistDir,
      '--var',
      `VISITOR_HASH_SECRET:${SECRET}`,
    ],
    {
      cwd: ROOT,
      env: env(),
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  devServer.stdout.on('data', (chunk) => (logs += chunk))
  devServer.stderr.on('data', (chunk) => (logs += chunk))

  await waitForWorker()

  for (let index = 0; index < tests.length; index += 1) {
    const test = tests[index]
    try {
      await test.run()
      results.push({ name: test.name, ok: true })
      console.log(`✓ ${index + 1}/${tests.length} ${test.name}`)
    } catch (error) {
      results.push({ name: test.name, ok: false, error })
      console.error(`✗ ${index + 1}/${tests.length} ${test.name}`)
      console.error(`  ${error.message}`)
    }
  }

  if (results.some((result) => !result.ok)) {
    console.error('\n--- wrangler dev logs (tail) ---')
    console.error(logs.slice(-4000))
  }
}

let exitCode = 0
try {
  await main()
  exitCode = results.every((result) => result.ok) ? 0 : 1
  if (exitCode === 0) console.log(`\nAll ${results.length} stats tests passed.`)
  else console.error(`\n${results.filter((result) => !result.ok).length} test(s) failed.`)
} catch (error) {
  exitCode = 1
  console.error(`\nStats test setup failed: ${error.message}`)
} finally {
  await stopServer()
  if (persistDir) {
    await rm(persistDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(
      () => {},
    )
  }
}
process.exitCode = exitCode
