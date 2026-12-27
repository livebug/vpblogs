#!/usr/bin/env node
// 用 Firefox WebDriver BiDi 的 browsingContext.print 把页面打印成 PDF。
// 走真实打印管线（应用 @media print 样式），用于验证「导出 PDF」的排版效果。
//
// 用法：
//   node scripts/print-pdf.mjs <url> [输出文件.pdf] [--landscape] [--background] [--port 9333]
//
// 示例（先本地起服务映射 dist）：
//   node scripts/print-pdf.mjs http://127.0.0.1:8791/vpblogs/regwatch/weekly/2026-11-17.html out.pdf

import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const FIREFOX = process.env.FIREFOX_BIN ?? '/usr/lib/firefox-esr/firefox-esr'
const args = process.argv.slice(2)
const url = args[0]
const out = args.find((a, i) => i > 0 && !a.startsWith('--')) ?? 'page.pdf'
const landscape = args.includes('--landscape')
const background = args.includes('--background')
const portArgIdx = args.indexOf('--port')
const port = portArgIdx >= 0 ? Number(args[portArgIdx + 1]) : 9333 + Math.floor(Math.random() * 500)

if (!url) {
  console.error('用法: node scripts/print-pdf.mjs <url> [输出.pdf] [--landscape] [--background]')
  process.exit(1)
}

const profile = mkdtempSync(join(tmpdir(), 'ffprint-'))
const proc = spawn(FIREFOX, [
  '--headless', '--no-remote', '--profile', profile,
  '--remote-debugging-port', String(port),
  '--remote-allow-origins', '*',
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] })

let wsUrl = null
const stderr = []
proc.stderr.on('data', (d) => {
  stderr.push(String(d))
  const m = String(d).match(/WebDriver BiDi listening on (ws:\/\/\S+)/)
  if (m) wsUrl = m[1]
})
proc.on('error', (e) => { console.error('启动 Firefox 失败:', e.message); process.exit(2) })

try {
  // 等待 BiDi 端口就绪
  const deadline = Date.now() + 20000
  while (!wsUrl && Date.now() < deadline) await sleep(200)
  if (!wsUrl) {
    console.error('未等到 WebDriver BiDi 端口。stderr:\n' + stderr.join(''))
    process.exit(2)
  }

  const ws = new WebSocket(`${wsUrl}/session`)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WebSocket 连接失败')) })

  let id = 0
  const pending = new Map()
  const events = []
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result)
    } else if (msg.method) {
      events.push(msg)
    }
  }
  const call = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id
    pending.set(mid, { res, rej })
    ws.send(JSON.stringify({ id: mid, method, params }))
  })

  const session = await call('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: true } } })
  console.error('session:', JSON.stringify(session).slice(0, 200))
  const { contexts } = await call('browsingContext.getTree', {})
  console.error('contexts:', JSON.stringify(contexts).slice(0, 200))
  const ctx = contexts[0]?.context
    ?? (await call('browsingContext.create', { type: 'tab' })).context

  await call('browsingContext.navigate', { context: ctx, url, wait: 'complete' })
  // 等水合/字体/图片稳定
  await sleep(1800)

  // 若页面暴露了导出前的分组逻辑（ExportPdf.vue），先执行以保证「标题+图+图注」同页。
  // 模块作用域函数不挂到 window，这里直接内联等价的 DOM 分组操作。
  try {
    await call('script.evaluate', {
      expression: `(() => {
        const doc = document.querySelector('.vp-doc') ?? document.body
        let changed = false
        doc.querySelectorAll('p img').forEach((img) => {
          const p = img.closest('p')
          if (!p || p.closest('.print-keep')) return
          const prev = p.previousElementSibling
          const next = p.nextElementSibling
          const wrap = document.createElement('div')
          wrap.className = 'print-keep'
          p.parentNode?.insertBefore(wrap, p)
          if (prev && /^H[1-6]$/.test(prev.tagName)) wrap.appendChild(prev)
          wrap.appendChild(p)
          if (next && next.tagName === 'BLOCKQUOTE') wrap.appendChild(next)
          changed = true
        })
        return String(changed)
      })()`,
      target: { context: ctx },
      awaitPromise: false,
    })
  } catch { /* 非 VitePress 页面忽略 */ }

  const result = await call('browsingContext.print', {
    context: ctx,
    background,
    orientation: landscape ? 'landscape' : 'portrait',
    page: landscape ? { width: 29.7, height: 21.0 } : { width: 21.0, height: 29.7 },
    margin: { top: 0, bottom: 0, left: 0, right: 0 },
    scale: 1,
    shrinkToFit: true,
  })

  writeFileSync(out, Buffer.from(result.data, 'base64'))
  console.log(`已生成 ${out}`)
  ws.close()
} finally {
  proc.kill('SIGTERM')
  await sleep(300)
  rmSync(profile, { recursive: true, force: true })
}
