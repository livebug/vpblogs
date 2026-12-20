const MAX_BODY_BYTES = 2048
const ARTICLE_KEY_RE =
  /^(?:learn|note|think|write|regwatch)\/[\p{L}\p{N}._~/-]+\.md$/u
const VISITOR_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SHANGHAI_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const BASE_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
}

class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin')
    const cors = buildCors(env, origin)

    if (request.method === 'OPTIONS') {
      if (origin && !cors) return forbiddenOrigin()
      return new Response(null, { status: 204, headers: cors ?? {} })
    }
    if (origin && !cors) return forbiddenOrigin()

    const headers = { ...BASE_HEADERS, ...(cors ?? {}) }

    try {
      if (url.pathname === '/api/stats') {
        if (request.method !== 'GET') return methodNotAllowed('GET', headers)
        const key = url.searchParams.get('key')
        assertKey(key)
        const visitorHash = await visitorHashFor(
          env,
          key,
          request.headers.get('X-Visitor-Id'),
          false,
        )
        return json({ key, ...(await readStats(env.DB, key, visitorHash)) }, 200, headers)
      }

      if (url.pathname === '/api/view') {
        if (request.method !== 'POST') return methodNotAllowed('POST', headers)
        const body = await readJson(request)
        assertKey(body.key)
        const visitorHash = await visitorHashFor(
          env,
          body.key,
          request.headers.get('X-Visitor-Id'),
          true,
        )
        const now = new Date().toISOString()
        const day = shanghaiDay()
        const inserted = await env.DB.prepare(
          'INSERT OR IGNORE INTO page_views (key, visitor_hash, day, created_at) VALUES (?, ?, ?, ?)',
        )
          .bind(body.key, visitorHash, day, now)
          .run()

        if (Number(inserted.meta?.changes ?? 0) > 0) {
          await env.DB.batch([
            env.DB.prepare(
              'INSERT OR IGNORE INTO page_stats (key, views, updated_at) VALUES (?, 0, ?)',
            ).bind(body.key, now),
            env.DB.prepare(
              'UPDATE page_stats SET views = views + 1, updated_at = ? WHERE key = ?',
            ).bind(now, body.key),
          ])
        }

        return json(
          { key: body.key, ...(await readStats(env.DB, body.key, visitorHash)) },
          200,
          headers,
        )
      }

      if (url.pathname === '/api/like') {
        if (request.method !== 'PUT') return methodNotAllowed('PUT', headers)
        const body = await readJson(request)
        assertKey(body.key)
        if (typeof body.liked !== 'boolean') {
          throw new HttpError(400, 'INVALID_BODY', 'liked must be a boolean')
        }
        const visitorHash = await visitorHashFor(
          env,
          body.key,
          request.headers.get('X-Visitor-Id'),
          true,
        )
        const now = new Date().toISOString()

        if (body.liked) {
          await env.DB.prepare(
            'INSERT OR IGNORE INTO page_likes (key, visitor_hash, created_at) VALUES (?, ?, ?)',
          )
            .bind(body.key, visitorHash, now)
            .run()
        } else {
          await env.DB.prepare(
            'DELETE FROM page_likes WHERE key = ? AND visitor_hash = ?',
          )
            .bind(body.key, visitorHash)
            .run()
        }

        return json(
          { key: body.key, ...(await readStats(env.DB, body.key, visitorHash)) },
          200,
          headers,
        )
      }

      throw new HttpError(404, 'NOT_FOUND', 'Unknown endpoint')
    } catch (error) {
      if (error instanceof HttpError) {
        return json(
          { error: { code: error.code, message: error.message } },
          error.status,
          headers,
        )
      }
      console.error('stats worker error', error)
      return json(
        { error: { code: 'INTERNAL', message: 'Internal error' } },
        500,
        headers,
      )
    }
  },
}

function buildCors(env, origin) {
  if (!origin) return null
  const allowed = String(env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
  if (!allowed.includes(origin)) return null
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
    'access-control-allow-headers': 'Content-Type, X-Visitor-Id',
    'access-control-max-age': '86400',
    vary: 'Origin',
  }
}

function forbiddenOrigin() {
  return json(
    { error: { code: 'FORBIDDEN_ORIGIN', message: 'Origin is not allowed' } },
    403,
    BASE_HEADERS,
  )
}

function methodNotAllowed(allow, headers) {
  return json(
    { error: { code: 'METHOD_NOT_ALLOWED', message: `Use ${allow}` } },
    405,
    { ...headers, allow },
  )
}

function json(payload, status, headers) {
  return new Response(JSON.stringify(payload), { status, headers })
}

function assertKey(key) {
  if (
    typeof key !== 'string' ||
    key.length > 200 ||
    !ARTICLE_KEY_RE.test(key) ||
    key.includes('..') ||
    key.includes('//')
  ) {
    throw new HttpError(400, 'INVALID_KEY', 'key must be an article path ending in .md')
  }
}

async function readJson(request) {
  const rawLength = Number(request.headers.get('Content-Length') ?? 0)
  if (Number.isFinite(rawLength) && rawLength > MAX_BODY_BYTES) {
    throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large')
  }
  const text = await request.text()
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
    throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large')
  }
  let body
  try {
    body = JSON.parse(text)
  } catch {
    throw new HttpError(400, 'INVALID_BODY', 'Body must be valid JSON')
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'INVALID_BODY', 'Body must be a JSON object')
  }
  return body
}

async function visitorHashFor(env, key, visitorId, required) {
  if (visitorId === null || visitorId === '') {
    if (required) {
      throw new HttpError(400, 'INVALID_VISITOR', 'X-Visitor-Id is required')
    }
    return ''
  }
  if (!VISITOR_ID_RE.test(visitorId)) {
    throw new HttpError(400, 'INVALID_VISITOR', 'X-Visitor-Id must be a UUID')
  }
  if (!env.VISITOR_HASH_SECRET) {
    throw new HttpError(500, 'WORKER_MISCONFIGURED', 'VISITOR_HASH_SECRET is not configured')
  }
  const encoder = new TextEncoder()
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(env.VISITOR_HASH_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign(
    'HMAC',
    cryptoKey,
    encoder.encode(`${key}:${visitorId}`),
  )
  return Array.from(new Uint8Array(signature), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

async function readStats(db, key, visitorHash) {
  const [statsResult, likesResult] = await db.batch([
    db.prepare('SELECT views FROM page_stats WHERE key = ?').bind(key),
    db
      .prepare(
        'SELECT COUNT(*) AS likes, COALESCE(SUM(CASE WHEN visitor_hash = ? THEN 1 ELSE 0 END), 0) AS liked FROM page_likes WHERE key = ?',
      )
      .bind(visitorHash, key),
  ])
  const views = Number(statsResult.results?.[0]?.views ?? 0)
  const likesRow = likesResult.results?.[0] ?? {}
  return {
    views,
    likes: Number(likesRow.likes ?? 0),
    liked: Number(likesRow.liked ?? 0) > 0,
  }
}

function shanghaiDay(date = new Date()) {
  const parts = Object.fromEntries(
    SHANGHAI_FORMATTER.formatToParts(date).map((part) => [part.type, part.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}`
}
