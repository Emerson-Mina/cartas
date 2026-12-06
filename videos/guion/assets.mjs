import { chromium } from 'playwright-core'
const L = {
  v: { W: 1080, H: 1920, sx: 220, sy: 430, sw: 640, sh: 1385 },
  h: { W: 1920, H: 1080, sx: 1210, sy: 104, sw: 400, sh: 866 },
}
const font = `<link href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,400;0,700;0,900;1,900&display=swap" rel="stylesheet">`
const base = `*{margin:0;box-sizing:border-box}body{font-family:Lato,sans-serif;color:#fff;overflow:hidden}`
function bg(k) {
  const l = L[k], v = k === 'v'
  const copy = v
    ? `<div style="position:absolute;top:110px;left:0;right:0;text-align:center">
        <div style="display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:34px">
          <img src="logo.webp" style="height:58px"><div style="text-align:left;font-weight:900;font-size:34px;line-height:1">Selupin<div style="font-weight:700;font-size:15px;letter-spacing:.18em;color:#9aa3b8;margin-top:6px">CARTAS DIGITALES</div></div></div>
        <div style="font-weight:900;font-size:78px;line-height:1.02;letter-spacing:-.02em">Tu carta digital,<br><em style="color:#4d7bff">lista hoy.</em></div></div>
       <div style="position:absolute;bottom:38px;left:0;right:0;text-align:center;font-size:24px;color:#9aa3b8;font-weight:700">Pedidos directo a tu WhatsApp · Sin comisión</div>`
    : `<div style="position:absolute;left:150px;top:50%;transform:translateY(-50%);width:880px">
        <div style="display:flex;align-items:center;gap:18px;margin-bottom:48px">
          <img src="logo.webp" style="height:62px"><div style="font-weight:900;font-size:36px;line-height:1">Selupin<div style="font-weight:700;font-size:16px;letter-spacing:.18em;color:#9aa3b8;margin-top:6px">CARTAS DIGITALES</div></div></div>
        <div style="font-weight:900;font-size:104px;line-height:1;letter-spacing:-.025em">Tu carta digital,<br><em style="color:#4d7bff">lista hoy.</em></div>
        <div style="font-size:30px;line-height:1.45;color:#c3c9d6;margin-top:36px;max-width:720px">Tus clientes ven los platos con foto, arman el pedido y te llega por WhatsApp.</div>
        <div style="display:flex;gap:14px;margin-top:40px;font-size:22px;font-weight:700">${['14 días gratis','Sin comisión','Sin descargar apps'].map(t=>`<span style="border:1.5px solid #2a3350;border-radius:99px;padding:12px 22px">${t}</span>`).join('')}</div></div>`
  const gx = l.sx + l.sw / 2, gy = l.sy + l.sh / 2
  return `${font}<style>${base}body{width:${l.W}px;height:${l.H}px;background:
    radial-gradient(${v?900:1000}px ${v?900:800}px at ${gx}px ${gy}px, rgba(1,65,252,.42), transparent 70%),
    radial-gradient(700px 500px at ${v?'90% 0%':'0% 100%'}, rgba(77,123,255,.16), transparent 70%), #08090d}</style><body>${copy}`
}
function frame(k) {
  const l = L[k], b = 16, r = 58
  return `<style>${base}body{width:${l.W}px;height:${l.H}px;background:transparent}
   .ph{position:absolute;left:${l.sx-b}px;top:${l.sy-b}px;width:${l.sw+2*b}px;height:${l.sh+2*b}px;border-radius:${r+b}px;
     border:${b}px solid #14161d;box-shadow:0 0 0 2px #3a3f4c, 0 0 0 3px #0b0c10, 0 60px 120px rgba(0,0,0,.55)}
   .isl{position:absolute;left:${l.sx+l.sw/2-62}px;top:${l.sy+14}px;width:124px;height:34px;border-radius:20px;background:#000}</style>
   <body><div class="ph"></div>`
}
function mask(k) {
  const l = L[k]
  return `<style>${base}body{width:${l.sw}px;height:${l.sh}px;background:#000}</style><body><div style="width:100%;height:100%;border-radius:58px;background:#fff"></div>`
}
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage()
const fs = await import('node:fs')
for (const k of ['v', 'h']) {
  for (const [name, html, transp] of [['bg', bg(k), false], ['frame', frame(k), true], ['mask', mask(k), false]]) {
    const l = L[k]
    await p.setViewportSize(name === 'mask' ? { width: l.sw, height: l.sh } : { width: l.W, height: l.H })
    fs.writeFileSync(`_${name}.html`, html)
    await p.goto('file://' + process.cwd() + `/_${name}.html`, { waitUntil: 'networkidle' })
    await p.screenshot({ path: `${name}-${k}.png`, omitBackground: transp })
  }
}
fs.writeFileSync('layout.json', JSON.stringify(L))
await b.close()
