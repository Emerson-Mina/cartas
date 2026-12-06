import { chromium } from 'playwright-core'
import fs from 'node:fs'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--hide-scrollbars'] })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(() => {
  window.open = () => null
  const css = `nextjs-portal{display:none!important}
  .tap-dot{position:fixed;z-index:99999;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;
   background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.85);pointer-events:none;
   box-shadow:0 0 0 0 rgba(1,65,252,.5);animation:tapA .55s ease-out forwards}
  @keyframes tapA{0%{transform:scale(.4);opacity:0}25%{transform:scale(1);opacity:1}100%{transform:scale(1.5);opacity:0}}`
  addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s) })
})
const p = await ctx.newPage()
const cdp = await ctx.newCDPSession(p)
const frames = []
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
  const i = frames.length
  fs.writeFileSync(`frames/f${String(i).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64'))
  frames.push(metadata.timestamp)
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
})
const W = (ms) => p.waitForTimeout(ms)
async function scrollTo(y, ms = 1400) {
  await p.evaluate(([y, ms]) => new Promise(r => {
    const y0 = scrollY, t0 = performance.now(), e = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2
    const f = now => { const t = Math.min(1, (now - t0) / ms); scrollTo(0, y0 + (y - y0) * e(t)); t < 1 ? requestAnimationFrame(f) : r() }
    requestAnimationFrame(f)
  }), [y, ms])
}
async function scrollBy(dy, ms) { const y = await p.evaluate(() => scrollY); await scrollTo(y + dy, ms) }
async function scrollEl(sel, offset = 120, ms = 1400) {
  const y = await p.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY - o, [sel, offset])
  await scrollTo(y, ms)
}
async function tap(sel, pause = 250) {
  const el = p.locator(sel).first()
  const box = await el.boundingBox()
  await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = 'tap-dot'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 700) }, [box.x + box.width / 2, box.y + box.height / 2])
  await W(pause)
  await el.click()
}
async function typeIn(sel, text) { await tap(sel, 200); await W(300); await p.keyboard.type(text, { delay: 70 }) }

await p.goto('about:blank')
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 })
await p.goto('http://localhost:3000/carta', { waitUntil: 'networkidle' })
await W(3800)                                   // splash + hero
await tap('a.btn:has-text("Ver la carta")'); await W(1600)
await scrollBy(260, 1600); await W(500)
await tap('[aria-label="Agregar Doble queso"]'); await W(1300)
await scrollBy(300, 1500); await W(400)
await tap('nav.tabs a:has-text("Papas")'); await W(1500)
await tap('[aria-label="Agregar Salchipapa de la casa"]'); await W(1300)
await tap('nav.tabs a:has-text("Bebidas")'); await W(1500)
await tap('[aria-label="Agregar Gaseosa 400 ml"]'); await W(1500)
await tap('.cart-btn'); await W(1500)
await tap('dialog[open] [aria-label="Agregar uno"]'); await W(900)
await typeIn('dialog[open] input[name="nombre"]', 'Laura Gómez'); await W(400)
await typeIn('dialog[open] input[name="direccion"]', 'Cra 5 # 10-20, Centro'); await W(500)
await p.keyboard.press('Tab').catch(() => {}); await W(200)
await tap('dialog[open] label:has-text("Nequi")'); await W(1200)
await p.evaluate(() => { const d = document.querySelector('dialog[open]'); const sc = [d, ...d.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && getComputedStyle(e).overflowY !== 'visible'); sc && sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' }) }); await W(1400)
await tap('dialog[open] .btn-wa', 350); await W(2200)
await cdp.send('Page.stopScreencast')
fs.writeFileSync('times.json', JSON.stringify(frames))
console.log('frames', frames.length, 'dur', (frames.at(-1) - frames[0]).toFixed(2))
await b.close()
