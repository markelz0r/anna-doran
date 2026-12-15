// Draws the Christmas illustrations for the "Christmas without the bloat" blog article and saves
// them as PNGs in src/scripts/assets/christmas/. Each one is a round festive badge (600 x 600);
// the garland is a wide divider (1600 x 200).
// Usage: node src/scripts/illustrations/make-christmas-illustrations.mjs
import { createRequire } from 'module'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const require = createRequire(import.meta.url)
const sharp = require('sharp')
const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/christmas')
fs.mkdirSync(outDir, { recursive: true })

// Seeded random numbers, so the pictures come out the same every time.
let seed = 20261225
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const rr = (a, b) => a + (b - a) * rnd()
const f = (n) => n.toFixed(1)

const DEFS = `<defs>
  <clipPath id="badgeClip"><circle cx="300" cy="300" r="282"/></clipPath>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
  <radialGradient id="badge" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stop-color="#FFFBF4"/><stop offset="1" stop-color="#FCEBD6"/></radialGradient>
  <radialGradient id="bRed" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.32"><stop offset="0" stop-color="#FF6B6B"/><stop offset="0.55" stop-color="#D62828"/><stop offset="1" stop-color="#7A0E14"/></radialGradient>
  <radialGradient id="bGold" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.32"><stop offset="0" stop-color="#FFF1B8"/><stop offset="0.5" stop-color="#E5B53E"/><stop offset="1" stop-color="#8A6212"/></radialGradient>
  <radialGradient id="bOrange" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.32"><stop offset="0" stop-color="#FFD3A8"/><stop offset="0.5" stop-color="#F38F3B"/><stop offset="1" stop-color="#9C4A0C"/></radialGradient>
  <radialGradient id="berry" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.3"><stop offset="0" stop-color="#FF6A6A"/><stop offset="0.6" stop-color="#D0102A"/><stop offset="1" stop-color="#7C0012"/></radialGradient>
  <radialGradient id="citrus" cx="0.5" cy="0.5" r="0.5" fx="0.36" fy="0.32"><stop offset="0" stop-color="#FFC27A"/><stop offset="0.6" stop-color="#F7902A"/><stop offset="1" stop-color="#D2650F"/></radialGradient>
  <radialGradient id="sprout" cx="0.5" cy="0.5" r="0.5" fx="0.38" fy="0.32"><stop offset="0" stop-color="#B5DE7A"/><stop offset="0.6" stop-color="#6FAE45"/><stop offset="1" stop-color="#3D7A2A"/></radialGradient>
  <radialGradient id="kiwi" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#E9F3B0"/><stop offset="0.35" stop-color="#B4D94A"/><stop offset="1" stop-color="#6FA82B"/></radialGradient>
  <radialGradient id="pudding" cx="0.5" cy="0.5" r="0.6" fx="0.38" fy="0.3"><stop offset="0" stop-color="#9A6238"/><stop offset="0.6" stop-color="#6E4021"/><stop offset="1" stop-color="#4A2812"/></radialGradient>
  <radialGradient id="shell" cx="0.5" cy="0.5" r="0.5" fx="0.38" fy="0.34"><stop offset="0" stop-color="#FFC98F"/><stop offset="0.6" stop-color="#F38F3B"/><stop offset="1" stop-color="#C0601A"/></radialGradient>
  <linearGradient id="fizz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE6A0"/><stop offset="1" stop-color="#EDC25A"/></linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDF0F8"/><stop offset="1" stop-color="#B9DDEC"/></linearGradient>
</defs>`

// ---------- shared pieces ----------
const snowflake = (cx, cy, r, color = '#C3D4E0', sw = 3) => {
  let s = `<g stroke="${color}" stroke-width="${sw}" stroke-linecap="round" fill="none">`
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a)
    s += `<line x1="${cx}" y1="${cy}" x2="${f(cx + r * ca)}" y2="${f(cy + r * sa)}"/>`
    const bx = cx + r * 0.55 * ca, by = cy + r * 0.55 * sa
    for (const d of [-1, 1]) { const b = a + (d * Math.PI) / 4; s += `<line x1="${f(bx)}" y1="${f(by)}" x2="${f(bx + r * 0.32 * Math.cos(b))}" y2="${f(by + r * 0.32 * Math.sin(b))}"/>` }
  }
  return s + '</g>'
}
const star = (cx, cy, r, color = '#E7B84A') => {
  let p = ''
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r; p += `${i ? 'L' : 'M'}${f(cx + rad * Math.cos(a))},${f(cy + rad * Math.sin(a))}` }
  return `<path d="${p}Z" fill="${color}"/>`
}
const sparkle = (cx, cy, r, color = '#F2C94C') =>
  `<path d="M${cx},${cy - r} Q${cx + r * 0.18},${cy - r * 0.18} ${cx + r},${cy} Q${cx + r * 0.18},${cy + r * 0.18} ${cx},${cy + r} Q${cx - r * 0.18},${cy + r * 0.18} ${cx - r},${cy} Q${cx - r * 0.18},${cy - r * 0.18} ${cx},${cy - r}Z" fill="${color}"/>`
const bauble = (cx, cy, r, grad, stringFromY) => {
  let s = ''
  if (stringFromY != null) s += `<line x1="${cx}" y1="${stringFromY}" x2="${cx}" y2="${cy - r - 8}" stroke="#B08A3E" stroke-width="2.5"/>`
  s += `<rect x="${f(cx - r * 0.28)}" y="${f(cy - r - 8)}" width="${f(r * 0.56)}" height="10" rx="3" fill="#C9A44C" stroke="#8C6A22" stroke-width="1.5"/>`
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${grad})"/>`
  s += `<ellipse cx="${f(cx - r * 0.35)}" cy="${f(cy - r * 0.38)}" rx="${f(r * 0.22)}" ry="${f(r * 0.13)}" transform="rotate(-35 ${f(cx - r * 0.35)} ${f(cy - r * 0.38)})" fill="#FFFFFF" opacity="0.75"/>`
  return s
}
const hollyLeafPath = (L, Wd, n = 4) => {
  const pts = []
  for (let j = 0; j <= n; j++) { const x = (L * j) / n; pts.push({ x, y: j === 0 || j === n ? 0 : Wd * Math.sin((Math.PI * x) / L) + 4 }) }
  let d = 'M0,0'
  for (let j = 1; j <= n; j++) { const xm = (pts[j - 1].x + pts[j].x) / 2; d += ` Q${f(xm)},${f(-Wd * 0.55 * Math.sin((Math.PI * xm) / L))} ${f(pts[j].x)},${f(-pts[j].y)}` }
  for (let j = n - 1; j >= 0; j--) { const xm = (pts[j + 1].x + pts[j].x) / 2; d += ` Q${f(xm)},${f(Wd * 0.55 * Math.sin((Math.PI * xm) / L))} ${f(pts[j].x)},${f(pts[j].y)}` }
  return d + 'Z'
}
const LEAF = hollyLeafPath(110, 30)
// A holly sprig: leaves at the given angles, three berries in the middle.
const holly = (cx, cy, scale = 1, angles = [-150, -30]) => {
  let s = `<g transform="translate(${cx} ${cy}) scale(${scale})">`
  for (const rot of angles) {
    s += `<g transform="rotate(${rot})"><path d="${LEAF}" fill="#1F6B3A" stroke="#123F22" stroke-width="3" stroke-linejoin="round"/><path d="M6,0 L104,0" stroke="#5FA874" stroke-width="3" stroke-linecap="round"/></g>`
  }
  for (const [bx, by] of [[-11, -4], [11, -7], [0, 13]]) {
    s += `<circle cx="${bx}" cy="${by}" r="14" fill="url(#berry)"/><circle cx="${bx - 4}" cy="${by - 5}" r="4" fill="#FFFFFF" opacity="0.75"/>`
  }
  return s + '</g>'
}
// Falling snow and a few stars inside the badge, kept away from the drawing in the middle.
const sky = (spots) => spots.map(([x, y, kind, r]) => (kind === 's' ? snowflake(x, y, r) : kind === 't' ? star(x, y, r) : `<circle cx="${x}" cy="${y}" r="${r}" fill="#D6E2EA"/>`)).join('')

// The round badge every illustration sits on.
const badge = (inner, { hollyAt = [470, 495], extraSky = [] } = {}) => {
  const ring = `<circle cx="300" cy="300" r="282" fill="url(#badge)"/>` +
    `<circle cx="300" cy="300" r="270" fill="none" stroke="#F3D9B8" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`
  return svg(600, 600, ring + `<g clip-path="url(#badgeClip)">${sky(extraSky) + inner}</g>` + (hollyAt ? holly(hollyAt[0], hollyAt[1], 0.62, [-160, -95, -25]) : ''))
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DEFS}${body}</svg>`
const shadow = (cx, cy, rx, ry, o = 0.14) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#7A5A3A" opacity="${o}" filter="url(#soft)"/>`

// ---------- 1. New Year tree with presents (the "confession" section) ----------
function tree() {
  let s = shadow(300, 478, 190, 18)
  // presents
  s += `<rect x="150" y="410" width="92" height="70" rx="6" fill="#D62828"/><rect x="190" y="410" width="12" height="70" fill="#F2C94C"/><rect x="150" y="438" width="92" height="12" fill="#F2C94C"/>`
  s += `<path d="M196,410 C170,380 160,402 196,410 C232,380 236,402 196,410Z" fill="none" stroke="#F2C94C" stroke-width="7"/>`
  s += `<rect x="372" y="425" width="80" height="56" rx="6" fill="#F38F3B"/><rect x="406" y="425" width="11" height="56" fill="#1F6B3A"/><rect x="372" y="448" width="80" height="11" fill="#1F6B3A"/>`
  s += `<path d="M411,425 C390,400 382,418 411,425 C440,400 444,418 411,425Z" fill="none" stroke="#1F6B3A" stroke-width="6"/>`
  // trunk and three tiers
  s += `<rect x="282" y="420" width="36" height="46" rx="4" fill="#7A4A2A"/>`
  const tier = (top, bottom, half, c1) =>
    `<path d="M300,${top} L${300 + half},${bottom} Q300,${bottom + 22} ${300 - half},${bottom} Z" fill="${c1}" stroke="#123F22" stroke-width="3" stroke-linejoin="round"/>`
  s += tier(262, 425, 150, '#1E5A34') + tier(190, 345, 118, '#256B3E') + tier(128, 262, 84, '#2F7D49')
  // snow on the tier edges
  for (const [y, half] of [[425, 150], [345, 118], [262, 84]]) s += `<path d="M${300 - half + 6},${y - 2} Q300,${y + 18} ${300 + half - 6},${y - 2}" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/>`
  // fairy lights
  const lights = [[250, 228], [300, 238], [348, 226], [226, 312], [272, 322], [324, 322], [372, 310], [200, 394], [252, 404], [304, 406], [356, 402], [404, 390]]
  const cols = ['#FFD54F', '#FF6B6B', '#FFE9A8', '#F38F3B']
  lights.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="11" fill="${cols[i % 4]}" opacity="0.5" filter="url(#glow)"/><circle cx="${x}" cy="${y}" r="6" fill="${cols[i % 4]}"/>` })
  // baubles
  s += bauble(272, 280, 14, 'bRed') + bauble(340, 362, 16, 'bGold') + bauble(236, 370, 15, 'bOrange') + bauble(318, 196, 12, 'bGold')
  s += star(300, 122, 34, '#F2C94C')
  return badge(s, { hollyAt: null, extraSky: [[110, 220, 's', 20], [490, 215, 's', 18], [140, 330, 't', 10], [470, 330, 't', 11], [92, 300, 'd', 4], [512, 290, 'd', 4], [180, 150, 'd', 5], [420, 150, 'd', 5], [205, 105, 't', 8], [395, 100, 'd', 4]] })
}

// ---------- 2. Breakfast: bagel with smoked salmon, and clementines ----------
function breakfast() {
  let s = shadow(262, 330, 165, 150, 0.16)
  s += `<circle cx="258" cy="318" r="158" fill="#FFFFFF" stroke="#EADFD0" stroke-width="3"/><circle cx="258" cy="318" r="122" fill="none" stroke="#F1E8DC" stroke-width="3"/>`
  // two bagel halves
  for (const [cx, cy] of [[208, 300], [308, 348]]) {
    s += `<circle cx="${cx}" cy="${cy}" r="70" fill="#D39652" stroke="#A8692C" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="56" fill="#F3DDB7"/>`
  }
  // cream cheese on the left half, smoked salmon on the right half
  s += `<path d="M162,292 Q170,250 210,250 Q252,252 254,296 Q256,340 212,346 Q166,348 162,292Z" fill="#FFFFFF"/><circle cx="208" cy="300" r="14" fill="#F3DDB7"/>`
  s += `<path d="M262,334 Q268,296 306,292 Q330,290 348,312 Q362,336 346,364 Q326,396 294,392 Q262,386 262,356Z" fill="#F48C6A"/>`
  for (const d of ['M276,322 Q306,312 338,322', 'M272,346 Q306,336 346,346', 'M280,370 Q306,362 336,372']) s += `<path d="${d}" stroke="#FFC2A8" stroke-width="5" fill="none" stroke-linecap="round"/>`
  s += `<circle cx="308" cy="348" r="12" fill="#F3DDB7"/>`
  // chives / dill
  for (const [x, y, a] of [[226, 278, -20], [196, 318, 30], [322, 330, 10]]) s += `<path d="M${x},${y} l${f(12 * Math.cos((a * Math.PI) / 180))},${f(12 * Math.sin((a * Math.PI) / 180))}" stroke="#4C9F63" stroke-width="4" stroke-linecap="round"/>`
  // sesame on the visible crust
  for (let i = 0; i < 16; i++) { const a = rr(0, Math.PI * 2), r = rr(58, 66), c = i % 2 ? [208, 300] : [308, 348]; s += `<ellipse cx="${f(c[0] + r * Math.cos(a))}" cy="${f(c[1] + r * Math.sin(a))}" rx="3.2" ry="1.8" transform="rotate(${f(rr(0, 180))} ${f(c[0] + r * Math.cos(a))} ${f(c[1] + r * Math.sin(a))})" fill="#FFF3D6"/>` }
  // clementines
  for (const [cx, cy, r] of [[452, 432, 52], [478, 330, 46]]) {
    s += shadow(cx + 4, cy + r - 4, r * 0.8, 10, 0.18) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#citrus)"/>`
    for (let i = 0; i < 9; i++) { const a = rr(0, Math.PI * 2), d = rr(0.2, 0.8) * r; s += `<circle cx="${f(cx + d * Math.cos(a))}" cy="${f(cy + d * Math.sin(a))}" r="1.8" fill="#D96E14" opacity="0.6"/>` }
    s += `<ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.38}" rx="${r * 0.2}" ry="${r * 0.12}" transform="rotate(-35 ${cx - r * 0.35} ${cy - r * 0.38})" fill="#FFFFFF" opacity="0.6"/>`
    s += `<path d="M${cx},${cy - r + 4} q14,-22 38,-14 q-14,22 -38,14Z" fill="#3B8F56" stroke="#1F6B3A" stroke-width="2"/><circle cx="${cx}" cy="${cy - r + 5}" r="4" fill="#5A7A2A"/>`
  }
  return badge(s, { hollyAt: [128, 470], extraSky: [[470, 160, 's', 18], [140, 125, 't', 10], [400, 120, 'd', 4], [520, 230, 'd', 4], [90, 230, 'd', 4]] })
}

// ---------- 3. A snail in a Santa hat (slow down) ----------
function snail() {
  let s = `<path d="M60,438 Q300,410 540,438 L540,470 Q300,500 60,470Z" fill="#FFFFFF" opacity="0.9"/>` + shadow(310, 440, 200, 14, 0.12)
  // body: foot along the ground and a neck rising to the head
  s += `<path d="M118,432 Q140,396 220,392 L420,392 Q438,392 438,372 L438,318 Q438,268 472,262 Q512,258 516,306 L512,418 Q510,440 480,440 L150,442 Q112,444 118,432Z" fill="#EFCFA0" stroke="#C39A62" stroke-width="4" stroke-linejoin="round"/>`
  // shell with a spiral
  s += `<circle cx="292" cy="300" r="108" fill="url(#shell)" stroke="#B5601C" stroke-width="5"/>`
  let sp = ''
  for (let i = 0; i <= 150; i++) { const th = (i / 150) * 3.4 * Math.PI, r = 8 + 27 * th / Math.PI; sp += `${i ? 'L' : 'M'}${f(292 + r * Math.cos(th + 2.2))},${f(300 + r * Math.sin(th + 2.2))}` }
  s += `<path d="${sp}" stroke="#B5601C" stroke-width="6" fill="none" stroke-linecap="round"/>`
  s += `<ellipse cx="250" cy="236" rx="26" ry="13" transform="rotate(-35 250 236)" fill="#FFFFFF" opacity="0.45"/>`
  // face
  s += `<circle cx="470" cy="306" r="9" fill="#2B2B2B"/><circle cx="496" cy="304" r="8" fill="#2B2B2B"/><circle cx="473" cy="303" r="3" fill="#FFFFFF"/><circle cx="498" cy="301" r="2.6" fill="#FFFFFF"/>`
  s += `<path d="M472,328 Q486,342 502,326" stroke="#7A4A2A" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="460" cy="326" r="8" fill="#F28B82" opacity="0.5"/>`
  // Santa hat flopping to the left
  s += `<path d="M440,276 Q446,214 488,196 Q470,214 416,222 Q396,226 392,246 Q404,232 428,240 Q446,248 440,276Z" fill="#D62828"/>`
  s += `<path d="M444,272 Q478,250 518,276" stroke="#FFFFFF" stroke-width="18" fill="none" stroke-linecap="round"/>`
  s += `<path d="M440,276 Q450,216 490,196 Q520,232 516,276Z" fill="#D62828"/>`
  s += `<path d="M436,278 Q478,256 522,280" stroke="#FFFFFF" stroke-width="18" fill="none" stroke-linecap="round"/>`
  s += `<circle cx="396" cy="248" r="15" fill="#FFFFFF"/>`
  // slow little motion lines behind
  for (const [y, w] of [[402, 40], [420, 60]]) s += `<path d="M${100 - w * 0.2},${y} h-${w * 0.6}" stroke="#E6CBA8" stroke-width="5" stroke-linecap="round"/>`
  return badge(s, { hollyAt: [128, 170], extraSky: [[480, 140, 's', 20], [180, 120, 'd', 5], [380, 120, 't', 10], [110, 290, 'd', 4], [540, 360, 'd', 4], [300, 160, 'd', 4]] })
}

// ---------- 4. Champagne flutes clinking (go easy on the bubbles) ----------
function bubbles() {
  const flute = (x, y, rot, id) => {
    const bowl = 'M-34,-190 Q-36,-70 -10,-30 Q0,-20 10,-30 Q36,-70 34,-190 Z'
    let g = `<g transform="translate(${x} ${y}) rotate(${rot})">`
    g += `<clipPath id="c${id}"><path d="${bowl}"/></clipPath>`
    g += `<rect x="-40" y="-150" width="80" height="140" fill="url(#fizz)" clip-path="url(#c${id})"/>`
    g += `<path d="M-38,-150 h76" stroke="#FFFBEA" stroke-width="5" clip-path="url(#c${id})"/>`
    for (let i = 0; i < 12; i++) g += `<circle cx="${f(rr(-20, 20))}" cy="${f(rr(-140, -45))}" r="${f(rr(2, 4.5))}" fill="#FFFFFF" opacity="0.85" clip-path="url(#c${id})"/>`
    g += `<path d="${bowl}" fill="#FFFFFF" fill-opacity="0.25" stroke="#9DB4C0" stroke-width="4" stroke-linejoin="round"/>`
    g += `<path d="M-22,-176 Q-24,-100 -12,-62" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/>`
    g += `<rect x="-3.5" y="-28" width="7" height="118" fill="#DCE7EC" stroke="#9DB4C0" stroke-width="2.5"/>`
    g += `<ellipse cx="0" cy="92" rx="44" ry="10" fill="#E8F0F3" stroke="#9DB4C0" stroke-width="3"/>`
    return g + '</g>'
  }
  let s = shadow(300, 500, 150, 14, 0.14)
  s += flute(232, 400, 13, 'a') + flute(368, 400, -13, 'b')
  // sparkles where the glasses meet, and bubbles rising
  s += sparkle(300, 168, 26) + sparkle(258, 140, 13, '#F38F3B') + sparkle(346, 136, 15) + sparkle(300, 112, 9, '#F38F3B')
  for (const [x, y, r] of [[232, 178, 6], [214, 150, 4], [380, 172, 5], [396, 146, 4], [286, 92, 4], [322, 84, 3]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#E5B53E" stroke-width="2.5"/>`
  // a ribbon bow on one stem
  s += `<g transform="translate(260 470) rotate(13)"><path d="M0,0 C-24,-18 -30,8 0,0 C24,-18 30,8 0,0Z" fill="#D62828"/><path d="M0,0 l-12,22 M0,0 l10,22" stroke="#D62828" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="0" r="6" fill="#A81E1E"/></g>`
  return badge(s, { hollyAt: [470, 470], extraSky: [[120, 200, 's', 22], [480, 215, 's', 18], [130, 360, 't', 11], [470, 340, 'd', 5], [110, 290, 'd', 4], [180, 470, 'd', 4], [520, 280, 'd', 4]] })
}

// ---------- 5. Christmas pudding and a few sprouts (smaller portions) ----------
function pudding() {
  let s = shadow(260, 440, 170, 26, 0.18)
  s += `<ellipse cx="255" cy="420" rx="168" ry="44" fill="#FFFFFF" stroke="#EADFD0" stroke-width="3"/><ellipse cx="255" cy="416" rx="120" ry="28" fill="none" stroke="#F1E8DC" stroke-width="3"/>`
  s += `<path d="M130,410 C130,300 186,236 255,236 C324,236 380,300 380,410 Q255,440 130,410Z" fill="url(#pudding)"/>`
  for (let i = 0; i < 34; i++) { const x = rr(150, 360), y = rr(300, 405); s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr(3, 6))}" ry="${f(rr(2.5, 4.5))}" fill="${['#3A1E0C', '#B07440', '#8A2E1E'][i % 3]}" opacity="0.9"/>` }
  // brandy butter / custard dripping from the top
  s += `<path d="M166,300 Q176,248 255,240 Q334,248 344,300 Q338,318 328,306 Q322,334 310,312 Q300,346 286,314 Q274,330 262,312 Q248,340 236,310 Q222,326 210,306 Q196,336 186,304 Q176,318 166,300Z" fill="#FFF7E6" stroke="#F0DDB8" stroke-width="2"/>`
  s += holly(255, 246, 0.6, [-160, -20])
  // sprouts
  const sprout = (cx, cy, r) => {
    let g = shadow(cx + 3, cy + r - 2, r * 0.8, 8, 0.2) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sprout)" stroke="#3D7A2A" stroke-width="2.5"/>`
    g += `<path d="M${cx - r * 0.9},${cy + r * 0.1} Q${cx - r * 0.2},${cy - r * 0.9} ${cx + r * 0.6},${cy - r * 0.6}" stroke="#D6EFA8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`
    g += `<path d="M${cx - r * 0.7},${cy + r * 0.6} Q${cx},${cy - r * 0.1} ${cx + r * 0.85},${cy + r * 0.2}" stroke="#D6EFA8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>`
    return g + `<path d="M${cx + r * 0.2},${cy + r * 0.95} q6,8 0,14" stroke="#8FB86A" stroke-width="5" fill="none" stroke-linecap="round"/>`
  }
  s += sprout(470, 372, 30) + sprout(496, 430, 32) + sprout(446, 452, 34)
  return badge(s, { hollyAt: [128, 470], extraSky: [[480, 170, 's', 20], [120, 170, 's', 18], [400, 128, 't', 10], [160, 250, 'd', 4], [540, 290, 'd', 4], [300, 110, 'd', 5], [210, 118, 't', 8]] })
}

// ---------- 6. A walk in the snow ----------
function walk() {
  let s = ''
  // background trees and snowy ground
  const fir = (x, base, h, c) => `<path d="M${x},${base - h} L${x + h * 0.38},${base - h * 0.42} L${x + h * 0.22},${base - h * 0.42} L${x + h * 0.48},${base} L${x - h * 0.48},${base} L${x - h * 0.22},${base - h * 0.42} L${x - h * 0.38},${base - h * 0.42}Z" fill="${c}"/>` +
    `<path d="M${x},${base - h} L${x + h * 0.17},${base - h * 0.74} Q${x},${base - h * 0.68} ${x - h * 0.17},${base - h * 0.74}Z" fill="#FFFFFF"/>`
  s += fir(140, 440, 190, '#A9CDB0') + fir(205, 445, 130, '#8DBE98') + fir(462, 440, 170, '#A9CDB0')
  s += `<path d="M30,432 Q300,400 570,432 L570,520 L30,520Z" fill="#FFFFFF"/><path d="M40,436 Q300,410 560,436" stroke="#DCE8EF" stroke-width="5" fill="none"/>`
  // footprints behind the walker
  for (const [x, y] of [[214, 470], [176, 482], [140, 472], [104, 484]]) s += `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="#C9DAE4"/>`
  s += shadow(302, 462, 70, 9, 0.2)
  // back leg and back arm (behind the coat)
  s += `<path d="M290,366 L252,448" stroke="#353A4E" stroke-width="26" stroke-linecap="round"/><ellipse cx="246" cy="456" rx="25" ry="12" fill="#6B4226"/>`
  s += `<path d="M284,238 Q262,280 242,318" stroke="#245873" stroke-width="24" stroke-linecap="round" fill="none"/><circle cx="238" cy="324" r="14" fill="#D62828"/>`
  // front leg
  s += `<path d="M312,366 L352,446" stroke="#3E4560" stroke-width="26" stroke-linecap="round"/><ellipse cx="362" cy="454" rx="25" ry="12" fill="#7A4D2C"/>`
  // coat
  s += `<path d="M266,226 Q300,212 336,226 L356,374 Q300,390 246,374Z" fill="#2F6E8E"/>`
  s += `<path d="M301,222 L301,382" stroke="#245873" stroke-width="3"/>`
  for (const y of [258, 296, 334]) s += `<circle cx="312" cy="${y}" r="5" fill="#F2C94C"/>`
  s += `<path d="M250,368 Q300,384 352,368" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>`
  // scarf, with its end blowing behind
  s += `<path d="M274,220 Q246,234 214,232 Q200,246 214,258 Q250,256 284,232Z" fill="#D62828"/>`
  s += `<path d="M222,238 l-4,16 M234,236 l-3,18" stroke="#FFFFFF" stroke-width="3"/>`
  s += `<rect x="266" y="204" width="70" height="26" rx="12" fill="#D62828"/><path d="M276,206 v22 M290,206 v22 M304,206 v22 M318,206 v22" stroke="#B51F1F" stroke-width="3"/>`
  // front arm swinging forward
  s += `<path d="M318,238 Q338,276 366,306" stroke="#2F6E8E" stroke-width="24" stroke-linecap="round" fill="none"/><circle cx="370" cy="312" r="14" fill="#D62828"/>`
  // head, hair and bobble hat
  s += `<path d="M268,178 Q262,228 284,236 L290,190Z" fill="#7A4A2A"/>`
  s += `<circle cx="302" cy="174" r="36" fill="#F5CBA7"/>`
  s += `<path d="M266,176 Q268,150 302,148 Q330,150 338,170 Q318,160 300,166 Q282,170 266,176Z" fill="#7A4A2A"/>`
  s += `<circle cx="314" cy="176" r="4" fill="#2B2B2B"/><circle cx="296" cy="177" r="4" fill="#2B2B2B"/>`
  s += `<path d="M298,190 Q308,198 318,189" stroke="#9A5A3A" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="324" cy="187" r="6" fill="#F28B82" opacity="0.55"/><circle cx="288" cy="188" r="5" fill="#F28B82" opacity="0.45"/>`
  s += `<path d="M264,160 Q266,116 302,114 Q338,116 340,160Z" fill="#F38F3B"/>`
  s += `<rect x="260" y="150" width="84" height="18" rx="9" fill="#E0772A"/>`
  for (let x = 270; x <= 334; x += 9) s += `<path d="M${x},152 v14" stroke="#C9631C" stroke-width="2.5"/>`
  s += `<circle cx="302" cy="108" r="16" fill="#FFF7E6"/>`
  return badge(s, { hollyAt: [478, 486], extraSky: [[110, 190, 'd', 5], [176, 150, 'd', 4], [420, 150, 'd', 5], [490, 230, 'd', 4], [372, 110, 'd', 4], [230, 110, 'd', 4], [520, 320, 'd', 4], [90, 330, 'd', 4], [400, 220, 's', 14], [212, 200, 's', 12], [130, 260, 't', 8]] })
}

// ---------- 7. Kiwis and a glass of water (keep your routine) ----------
function kiwis() {
  let s = shadow(260, 462, 170, 16, 0.16)
  // glass of water with a slice of orange
  s += `<path d="M410,214 L508,214 L496,436 Q459,448 422,436Z" fill="url(#water)" stroke="#9DB4C0" stroke-width="4" stroke-linejoin="round"/>`
  s += `<path d="M413,250 L505,250" stroke="#FFFFFF" stroke-width="4" opacity="0.9"/>`
  s += `<path d="M424,230 L432,420" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`
  s += `<g transform="translate(500 224) rotate(-20)"><circle r="34" fill="#F7902A"/><circle r="27" fill="#FFC27A"/>` +
    Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<line x1="0" y1="0" x2="${f(25 * Math.cos(a))}" y2="${f(25 * Math.sin(a))}" stroke="#F7902A" stroke-width="2.5"/>` }).join('') + `<circle r="4" fill="#FFE2B8"/></g>`
  for (const [x, y, r] of [[452, 300, 4], [470, 350, 3], [444, 390, 3.5], [480, 280, 2.5]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#FFFFFF" stroke-width="2"/>`
  // two kiwi halves
  const kiwi = (cx, cy, r) => {
    let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#8B6B3E"/><circle cx="${cx}" cy="${cy}" r="${r - 9}" fill="url(#kiwi)"/>`
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, d = r * 0.42; g += `<ellipse cx="${f(cx + d * Math.cos(a))}" cy="${f(cy + d * Math.sin(a))}" rx="${f(r * 0.06)}" ry="${f(r * 0.03)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(cx + d * Math.cos(a))} ${f(cy + d * Math.sin(a))})" fill="#2B2B1A"/>` }
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; g += `<line x1="${f(cx + r * 0.55 * Math.cos(a))}" y1="${f(cy + r * 0.55 * Math.sin(a))}" x2="${f(cx + (r - 14) * Math.cos(a))}" y2="${f(cy + (r - 14) * Math.sin(a))}" stroke="#D9EC94" stroke-width="2" opacity="0.7"/>` }
    return g + `<ellipse cx="${cx}" cy="${cy}" rx="${f(r * 0.24)}" ry="${f(r * 0.3)}" fill="#F5F2D0"/>`
  }
  s += kiwi(212, 330, 104) + kiwi(340, 410, 78)
  return badge(s, { hollyAt: [126, 474], extraSky: [[140, 160, 's', 18], [330, 130, 't', 10], [250, 170, 'd', 4], [540, 330, 'd', 4], [370, 250, 'd', 4], [90, 300, 'd', 4]] })
}

// ---------- Garland divider ----------
function garland() {
  const W = 1600, H = 200
  const curve = (t) => ({ x: 120 + 1360 * t, y: 46 + 150 * t * (1 - t) })
  const tangent = (t) => { const dx = 1360, dy = 150 * (1 - 2 * t), l = Math.hypot(dx, dy); return { x: dx / l, y: dy / l } }
  const greens = ['#123B22', '#174A2B', '#1E5A34', '#256B3E', '#2F7D49', '#3B8F56', '#4C9F63']
  const needles = []
  for (let t = 0; t <= 1; t += 0.0016) {
    const c = curve(t), tg = tangent(t), nx = -tg.y, ny = tg.x
    for (let j = 0; j < 3; j++) {
      const off = rr(-10, 10), bx = c.x + nx * off, by = c.y + ny * off, a = rr(0, Math.PI * 2), len = rr(10, 26), layer = rnd()
      needles.push({ layer, s: `<line x1="${f(bx)}" y1="${f(by)}" x2="${f(bx + Math.cos(a) * len)}" y2="${f(by + Math.sin(a) * len)}" stroke="${greens[Math.floor(layer * greens.length)]}" stroke-width="${f(rr(2.2, 3.4))}" stroke-linecap="round"/>` })
    }
  }
  needles.sort((a, b) => a.layer - b.layer)
  let s = needles.map((n) => n.s).join('')
  const cols = ['#FFD54F', '#FF6B6B', '#FFE9A8', '#F38F3B']
  for (let i = 0; i <= 30; i++) { const c = curve(0.02 + i * (0.96 / 30)), col = cols[i % 4]; s += `<circle cx="${f(c.x)}" cy="${f(c.y + 6 * Math.sin(i * 1.7))}" r="11" fill="${col}" opacity="0.5" filter="url(#glow)"/><circle cx="${f(c.x)}" cy="${f(c.y + 6 * Math.sin(i * 1.7))}" r="5.5" fill="${col}"/>` }
  const tAt = (x) => (x - 120) / 1360
  for (const [x, dy, r, g] of [[420, 44, 20, 'bGold'], [800, 50, 26, 'bRed'], [1180, 44, 20, 'bOrange']]) { const y = curve(tAt(x)).y; s += bauble(x, y + dy, r, g, y + 4) }
  for (const x of [270, 610, 990, 1330]) { const c = curve(tAt(x)); s += star(c.x, c.y - 2, 10, '#F2C94C') }
  s += holly(108, 50, 0.5, [-200, -140, -80]) + holly(1492, 50, 0.5, [-100, -40, 20])
  return svg(W, H, s)
}

const pictures = {
  'christmas-new-year-tree': tree,
  'christmas-breakfast': breakfast,
  'christmas-snail': snail,
  'christmas-champagne': bubbles,
  'christmas-pudding-sprouts': pudding,
  'christmas-winter-walk': walk,
  'christmas-kiwis-water': kiwis,
  'christmas-garland-divider': garland,
}

for (const [name, draw] of Object.entries(pictures)) {
  const file = path.join(outDir, `${name}.png`)
  await sharp(Buffer.from(draw())).png({ compressionLevel: 9, palette: false }).toFile(file)
  console.log('saved', path.relative(process.cwd(), file))
}
