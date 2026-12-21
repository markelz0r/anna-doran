// Seasonal decorations: a garland under the header and a few baubles hanging
// into some sections. They show from 1 December to 6 January and switch
// themselves off afterwards, so nothing needs removing in the new year.
// Purely decorative: hidden from screen readers and they never catch clicks.

const COLORS = {
  orange: '#f38f3b',
  red: '#c8453a',
  green: '#2f6b4f',
  gold: '#d6a840',
}

type BaubleColor = keyof typeof COLORS

export function isChristmasSeason(date = new Date()) {
  const month = date.getMonth()
  const day = date.getDate()
  return month === 11 || (month === 0 && day <= 6)
}

function Bauble({ color, size, string, delay = 0 }: { color: BaubleColor; size: number; string: number; delay?: number }) {
  const fill = COLORS[color]
  const id = `bauble-${color}`
  return (
    <span
      className="xmas-sway inline-flex flex-col items-center"
      style={{ animationDelay: `${delay}s` }}
    >
      <span className="block w-px bg-[#b9a27a]" style={{ height: string }} />
      <svg width={size} height={size * 1.15} viewBox="0 0 40 46" className="block -mt-px drop-shadow-sm">
        <defs>
          <radialGradient id={id} cx="35%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="25%" stopColor={fill} />
            <stop offset="100%" stopColor={fill} stopOpacity="0.85" />
          </radialGradient>
        </defs>
        <rect x="15" y="0" width="10" height="7" rx="1.5" fill="#d6a840" />
        <circle cx="20" cy="26" r="19" fill={`url(#${id})`} />
        <path d="M6 24 Q20 30 34 24" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
      </svg>
    </span>
  )
}

const GARLAND_COLORS: BaubleColor[] = ['red', 'gold', 'green', 'orange']

// Hangs from the bottom edge of the fixed header.
export function ChristmasGarland() {
  if (!isChristmasSeason()) return null
  const swags = 12
  const rope = Array.from({ length: swags }, (_, i) => {
    const x0 = (i * 1200) / swags
    const x1 = ((i + 1) * 1200) / swags
    return `M${x0},2 Q${(x0 + x1) / 2},20 ${x1},2`
  }).join(' ')

  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-0 right-0 top-full h-10 select-none">
      <svg className="absolute inset-x-0 top-0 h-6 w-full" viewBox="0 0 1200 24" preserveAspectRatio="none">
        <path d={rope} stroke={COLORS.green} strokeWidth="3" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: swags - 1 }, (_, i) => (
        <span
          key={i}
          // Every other bauble is dropped on phones so the garland stays light
          className={`absolute top-0 -translate-x-1/2 ${i % 2 ? 'hidden sm:block' : ''}`}
          style={{ left: `${((i + 1) * 100) / swags}%` }}
        >
          <Bauble color={GARLAND_COLORS[i % GARLAND_COLORS.length]} size={14} string={i % 3 === 0 ? 10 : 5} delay={i * 0.4} />
        </span>
      ))}
    </div>
  )
}

// Pale blue so it shows on the site's white and cream backgrounds
const SNOW = '#8fb3c9'

function Snowflake({ size, delay = 0 }: { size: number; delay?: number }) {
  const arm = 'M20 20 V3 M20 9 L15 5 M20 9 L25 5 M20 14 L16.5 11 M20 14 L23.5 11'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className="xmas-twinkle block"
      style={{ animationDelay: `${delay}s` }}
    >
      <g stroke={SNOW} strokeWidth="1.8" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path key={deg} d={arm} transform={`rotate(${deg} 20 20)`} />
        ))}
      </g>
      <circle cx="20" cy="20" r="2" fill={SNOW} />
    </svg>
  )
}

// Vertical positions are percentages of the section. Horizontally each flake
// sits just outside the 1152px-wide content column (`gap` px from its edge),
// so it only appears where the page is empty.
const FLAKE_SETS: Record<'left' | 'right', { top: string; gap: number; size: number }[]> = {
  left: [
    { top: '12%', gap: 30, size: 24 },
    { top: '38%', gap: 8, size: 16 },
    { top: '62%', gap: 36, size: 20 },
    { top: '85%', gap: 14, size: 14 },
  ],
  right: [
    { top: '18%', gap: 12, size: 20 },
    { top: '45%', gap: 34, size: 26 },
    { top: '70%', gap: 6, size: 15 },
  ],
}

// A few snowflakes scattered down one side of a section. Sections that use it
// need `relative` and content no wider than max-w-6xl. Only on screens wide
// enough to leave room beside the content, so they never sit over it.
export function Snowflakes({ side = 'left' }: { side?: 'left' | 'right' }) {
  if (!isChristmasSeason()) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden min-[1260px]:block select-none">
      {FLAKE_SETS[side].map((f, i) => (
        <span key={i} className="absolute" style={{ top: f.top, [side]: `calc(50% - 576px - ${f.gap + f.size}px)` }}>
          <Snowflake size={f.size} delay={i * 1.3} />
        </span>
      ))}
    </div>
  )
}

// A small cluster of baubles hanging into the top corner of a section.
// Sections that use it need `relative`. Shown only on wide screens, where the
// sides of the page are empty, so it never sits over text.
export function HangingBaubles({ side = 'right' }: { side?: 'left' | 'right' }) {
  if (!isChristmasSeason()) return null
  const set: { color: BaubleColor; size: number; string: number }[] =
    side === 'right'
      ? [
          { color: 'red', size: 30, string: 60 },
          { color: 'gold', size: 22, string: 28 },
          { color: 'green', size: 26, string: 85 },
        ]
      : [
          { color: 'green', size: 26, string: 40 },
          { color: 'orange', size: 32, string: 75 },
          { color: 'red', size: 22, string: 20 },
        ]

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 hidden xl:flex items-start gap-3 select-none ${side === 'right' ? 'right-8' : 'left-8'}`}
    >
      {set.map((b, i) => (
        <Bauble key={i} {...b} delay={i * 0.7} />
      ))}
    </div>
  )
}
