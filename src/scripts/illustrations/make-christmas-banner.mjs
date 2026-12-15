// Builds a wide (16:9) Christmas banner around Anna's photo for a blog article, and renders it with sharp.
// Usage: node src/scripts/illustrations/make-christmas-banner.mjs <photo.jpg> <out-prefix>
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const [photoPath, outPrefix] = process.argv.slice(2);
const W = 1600, H = 900;
const PX = 490, PY = 185, PW = 620, PH = 680; // photo box
const IMG_W = PW, IMG_H = PW * 1.5, IMG_Y = PY - 60; // the 2:3 photo, shifted up so the face and bowl stay in view

// seeded RNG so the result is repeatable
let seed = 20261218;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();

// garland curve: quadratic bezier from (-30,110) via (800,230) to (1630,110)
const curve = t => ({ x: -30 + 1660 * t, y: 110 + 240 * t * (1 - t) });
const tAtX = x => (x + 30) / 1660;
const tangent = t => { const dx = 1660, dy = 240 * (1 - 2 * t); const l = Math.hypot(dx, dy); return { x: dx / l, y: dy / l }; };

const out = [];
const photoB64 = fs.readFileSync(photoPath).toString('base64');

// ---------- defs ----------
out.push(`<defs>
  <clipPath id="photoClip"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="22"/></clipPath>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
  <radialGradient id="bRed" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.32"><stop offset="0" stop-color="#FF6B6B"/><stop offset="0.55" stop-color="#D62828"/><stop offset="1" stop-color="#7A0E14"/></radialGradient>
  <radialGradient id="bGold" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.32"><stop offset="0" stop-color="#FFF1B8"/><stop offset="0.5" stop-color="#E5B53E"/><stop offset="1" stop-color="#8A6212"/></radialGradient>
  <radialGradient id="bOrange" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.32"><stop offset="0" stop-color="#FFD3A8"/><stop offset="0.5" stop-color="#F38F3B"/><stop offset="1" stop-color="#9C4A0C"/></radialGradient>
  <radialGradient id="berry" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.3"><stop offset="0" stop-color="#FF6A6A"/><stop offset="0.6" stop-color="#D0102A"/><stop offset="1" stop-color="#7C0012"/></radialGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF9F1"/><stop offset="1" stop-color="#FBF1E4"/></linearGradient>
</defs>`);

// ---------- background ----------
out.push(`<rect width="${W}" height="${H}" fill="url(#bg)"/>`);

// snowflakes and stars in the margins
const snowflake = (cx, cy, r, color = '#C3D4E0', sw = 3) => {
  let s = `<g stroke="${color}" stroke-width="${sw}" stroke-linecap="round" fill="none">`;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    s += `<line x1="${cx}" y1="${cy}" x2="${cx + r * ca}" y2="${cy + r * sa}"/>`;
    const bx = cx + r * 0.55 * ca, by = cy + r * 0.55 * sa;
    for (const d of [-1, 1]) { const b = a + d * Math.PI / 4; s += `<line x1="${bx}" y1="${by}" x2="${bx + r * 0.32 * Math.cos(b)}" y2="${by + r * 0.32 * Math.sin(b)}"/>`; }
  }
  return s + '</g>';
};
const star = (cx, cy, r, color = '#E7B84A') => {
  let p = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; p += `${i ? 'L' : 'M'}${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`; }
  return `<path d="${p}Z" fill="${color}"/>`;
};
for (const [x, y, r] of [[90, 560, 24], [300, 760, 20], [420, 520, 16], [170, 820, 14], [1510, 560, 24], [1300, 770, 20], [1180, 520, 16], [1430, 830, 14], [800, 30, 16], [520, 30, 12], [1080, 30, 12]]) out.push(snowflake(x, y, r));
for (const [x, y, r] of [[230, 650, 12], [400, 860, 9], [60, 720, 9], [1370, 650, 12], [1200, 860, 9], [1545, 720, 9], [660, 35, 10], [940, 35, 10]]) out.push(star(x, y, r));
for (let i = 0; i < 40; i++) { // tiny snow dots in the margins
  const side = i % 3; let x, y;
  if (side === 0) { x = rr(20, 450); y = rr(430, 885); } else if (side === 1) { x = rr(1150, 1580); y = rr(430, 885); } else { x = rr(300, 1300); y = rr(8, 60); }
  out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr(2.5, 4.5).toFixed(1)}" fill="#D6E2EA"/>`);
}

// ---------- photo with white border and soft shadow ----------
out.push(`<rect x="${PX - 12}" y="${PY - 4}" width="${PW + 24}" height="${PH + 24}" rx="30" fill="#000" opacity="0.18" filter="url(#shadow)"/>`);
out.push(`<rect x="${PX - 12}" y="${PY - 12}" width="${PW + 24}" height="${PH + 24}" rx="30" fill="#FFFFFF"/>`);
out.push(`<image href="data:image/jpeg;base64,${photoB64}" x="${PX}" y="${IMG_Y}" width="${IMG_W}" height="${IMG_H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#photoClip)"/>`);

// ---------- side baubles hanging in the margins (behind garland) ----------
const bauble = (cx, cy, r, grad, stringFromY) => {
  let s = '';
  if (stringFromY != null) s += `<line x1="${cx}" y1="${stringFromY}" x2="${cx}" y2="${cy - r - 8}" stroke="#B08A3E" stroke-width="2.5"/>`;
  s += `<ellipse cx="${cx + 4}" cy="${cy + 6}" rx="${r}" ry="${r * 0.98}" fill="#000" opacity="0.18" filter="url(#softShadow)"/>`;
  s += `<rect x="${cx - r * 0.28}" y="${cy - r - 9}" width="${r * 0.56}" height="12" rx="3" fill="#C9A44C" stroke="#8C6A22" stroke-width="1.5"/>`;
  s += `<circle cx="${cx}" cy="${cy - r - 12}" r="4.5" fill="none" stroke="#8C6A22" stroke-width="2"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${grad})"/>`;
  s += `<ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.38}" rx="${r * 0.22}" ry="${r * 0.13}" transform="rotate(-35 ${cx - r * 0.35} ${cy - r * 0.38})" fill="#FFFFFF" opacity="0.75"/>`;
  s += `<path d="M${cx - r * 0.92},${cy + r * 0.1} Q${cx},${cy + r * 0.4} ${cx + r * 0.92},${cy + r * 0.1}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3" fill="none"/>`;
  return s;
};
for (const [x, y, r, g] of [[80, 330, 34, 'bRed'], [215, 470, 30, 'bGold'], [360, 300, 32, 'bOrange'], [1240, 300, 32, 'bOrange'], [1385, 470, 30, 'bGold'], [1520, 330, 34, 'bRed']]) out.push(bauble(x, y, r, g, curve(tAtX(x)).y));

// ---------- fir garland ----------
const greens = ['#123B22', '#174A2B', '#1E5A34', '#256B3E', '#2F7D49', '#3B8F56', '#4C9F63'];
const needles = [];
for (let t = -0.02; t <= 1.02; t += 0.0016) {
  const c = curve(t), tg = tangent(t), nx = -tg.y, ny = tg.x;
  const k = 3 + Math.floor(rnd() * 3);
  for (let j = 0; j < k; j++) {
    const off = rr(-16, 16);
    const bx = c.x + nx * off, by = c.y + ny * off;
    const ang = rr(0, Math.PI * 2);
    const len = rr(16, 40);
    const layer = rnd();
    needles.push({ layer, s: `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${(bx + Math.cos(ang) * len).toFixed(1)}" y2="${(by + Math.sin(ang) * len).toFixed(1)}" stroke="${greens[Math.min(greens.length - 1, Math.floor(layer * greens.length))]}" stroke-width="${rr(2.6, 4.2).toFixed(1)}" stroke-linecap="round"/>` });
  }
}
needles.sort((a, b) => a.layer - b.layer);
out.push(`<path d="M-30,110 Q800,230 1630,110" stroke="#0E2E1A" stroke-width="26" fill="none" opacity="0.35" filter="url(#softShadow)" transform="translate(0,8)"/>`);
out.push('<g>' + needles.map(n => n.s).join('') + '</g>');

// ---------- fairy lights along the garland ----------
const bulbColors = ['#FFD54F', '#FF6B6B', '#FFE9A8', '#F38F3B', '#FFD54F', '#FF8A80'];
let wire = '';
const bulbs = [];
for (let i = 0; i <= 44; i++) {
  const t = 0.01 + i * (0.98 / 44);
  const c = curve(t), tg = tangent(t), nx = -tg.y, ny = tg.x;
  const off = 10 * Math.sin(i * 1.7);
  const x = c.x + nx * off, y = c.y + ny * off;
  wire += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  const col = bulbColors[i % bulbColors.length];
  const rot = Math.atan2(ny, nx) * 180 / Math.PI - 90 + rr(-25, 25);
  bulbs.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="${col}" opacity="0.55" filter="url(#glow)"/>` +
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="#3A3A3A"/><ellipse cx="0" cy="11" rx="6.5" ry="10" fill="${col}"/><ellipse cx="-2" cy="8" rx="2" ry="4" fill="#FFFFFF" opacity="0.7"/></g>`);
}
out.push(`<path d="${wire}" stroke="#2E3B2F" stroke-width="2" fill="none" opacity="0.8"/>`);
out.push(bulbs.join(''));

// ---------- baubles hanging from the garland ----------
for (const [x, dy, r, g] of [[620, 46, 30, 'bGold'], [980, 46, 30, 'bOrange']]) {
  const y = curve(tAtX(x)).y;
  out.push(bauble(x, y + dy, r, g, y + 6));
}
// a few small gold stars tucked into the garland
for (const x of [140, 430, 800, 1170, 1460]) { const c = curve(tAtX(x)); out.push(star(c.x, c.y - 4, 13, '#F2C94C')); }

// ---------- holly sprigs at the bottom corners ----------
const hollyLeaf = (L, Wd, n = 4) => {
  const pts = [];
  for (let j = 0; j <= n; j++) { const x = L * j / n; pts.push({ x, y: (j === 0 || j === n) ? 0 : Wd * Math.sin(Math.PI * x / L) + 4 }); }
  let d = 'M0,0';
  for (let j = 1; j <= n; j++) { const xm = (pts[j - 1].x + pts[j].x) / 2; d += ` Q${xm.toFixed(1)},${(-Wd * 0.55 * Math.sin(Math.PI * xm / L)).toFixed(1)} ${pts[j].x.toFixed(1)},${(-pts[j].y).toFixed(1)}`; }
  for (let j = n - 1; j >= 0; j--) { const xm = (pts[j + 1].x + pts[j].x) / 2; d += ` Q${xm.toFixed(1)},${(Wd * 0.55 * Math.sin(Math.PI * xm / L)).toFixed(1)} ${pts[j].x.toFixed(1)},${pts[j].y.toFixed(1)}`; }
  return d + 'Z';
};
const leafD = hollyLeaf(130, 34);
const holly = (cx, cy, flip) => {
  const sx = flip ? -1 : 1;
  let s = `<g transform="translate(${cx} ${cy}) scale(${sx} 1)">`;
  for (const [rot, sc] of [[-150, 1.0], [-95, 0.92], [-40, 1.0], [15, 0.85]]) {
    s += `<g transform="rotate(${rot}) scale(${sc})"><path d="${leafD}" fill="#000" opacity="0.2" filter="url(#softShadow)" transform="translate(3 5)"/><path d="${leafD}" fill="#1F6B3A" stroke="#123F22" stroke-width="2.5" stroke-linejoin="round"/><path d="M6,0 L122,0" stroke="#5FA874" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  for (const [bx, by] of [[-10, -6], [12, -14], [6, 12], [-14, 16]]) {
    s += `<circle cx="${bx + 3}" cy="${by + 4}" r="15" fill="#000" opacity="0.2" filter="url(#softShadow)"/><circle cx="${bx}" cy="${by}" r="15" fill="url(#berry)"/><circle cx="${bx - 5}" cy="${by - 5}" r="4" fill="#FFFFFF" opacity="0.75"/>`;
  }
  return s + '</g>';
};
out.push(holly(PX + 20, PY + PH - 6, false));
out.push(holly(PX + PW - 20, PY + PH - 6, true));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join('\n')}</svg>`;
fs.writeFileSync(outPrefix + '.svg', svg);
await sharp(Buffer.from(svg), { density: 72 }).png().toFile(outPrefix + '-full.png');
await sharp(outPrefix + '-full.png').jpeg({ quality: 84, mozjpeg: true }).toFile(outPrefix + '.jpg');
console.log('done', outPrefix);
