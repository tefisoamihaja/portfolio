/* ───────── Panneau en bois dessiné à la main (SVG) ─────────
   Planches irrégulières, bouts inégaux, trait encre du site, aplats olive de la taverne.
   Le SVG s'étire sur toute la zone (preserveAspectRatio="none") ; vector-effect garde
   l'épaisseur du trait constante. Valeurs pseudo-aléatoires fixes : le dessin ne bouge pas. */
const VB_W = 1000
const PLANK_COLORS = ['#a39553', '#978948', '#a99a58', '#8f8243', '#9e904e', '#948646']
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Génère les planches. `sx` / `sy` : nombre d'unités du viewBox par pixel affiché,
 * pour que les détails (veines, nœuds, hachures) gardent la même taille à l'écran
 * sur grand écran comme sur mobile.
 */
function makePlanks(count: number, vbH: number, sx: number, sy: number) {
  /** Bord horizontal un peu ondulé, de x0 à x1 à la hauteur y */
  const wobble = (x0: number, x1: number, y: number, seed: number, reverse = false) => {
    const steps = 8
    let out = ''
    for (let i = 1; i <= steps; i++) {
      const t = reverse ? 1 - i / steps : i / steps
      out += ` L${(x0 + (x1 - x0) * t).toFixed(1)} ${(y + (rand(seed + i) - 0.5) * 5 * sy).toFixed(1)}`
    }
    return out
  }
  const h = vbH / count
  return Array.from({ length: count }, (_, i) => {
    const y0 = i * h + (i === 0 ? 4 * sy : 0)
    const y1 = (i + 1) * h - (i === count - 1 ? 4 * sy : 0)
    // bouts inégaux : certaines planches dépassent, d'autres sont plus courtes, coupées en biais
    const left = (4 + rand(i * 7) * 30) * sx
    const right = VB_W - (4 + rand(i * 11) * 30) * sx
    const lTop = left + (rand(i * 3) - 0.5) * 14 * sx
    const rTop = right + (rand(i * 5) - 0.5) * 14 * sx
    const d =
      `M${lTop.toFixed(1)} ${y0.toFixed(1)}` +
      wobble(lTop, rTop, y0, i * 20) +
      ` L${right.toFixed(1)} ${y1.toFixed(1)}` +
      wobble(left, right, y1, i * 20 + 9, true) +
      ` L${left.toFixed(1)} ${y1.toFixed(1)} Z`
    const mid = (y0 + y1) / 2
    const w = right - left
    // veines : 2 traits ondulés par planche
    const grain = [0.32, 0.68].map((k, j) => {
      const y = y0 + (y1 - y0) * k
      const xs = left + w * (0.06 + rand(i * 13 + j) * 0.2)
      const xe = right - w * (0.06 + rand(i * 17 + j) * 0.2)
      const amp = (4 + rand(i + j * 3) * 4) * sy
      return `M${xs.toFixed(0)} ${y.toFixed(0)} C${(xs + (xe - xs) * 0.3).toFixed(0)} ${(y - amp).toFixed(0)}, ${(xs + (xe - xs) * 0.6).toFixed(0)} ${(y + amp).toFixed(0)}, ${xe.toFixed(0)} ${y.toFixed(0)}`
    })
    // un nœud sur une planche sur deux
    const knot = i % 2 === 0 ? { cx: left + w * (0.15 + rand(i * 19) * 0.7), cy: mid + (rand(i * 23) - 0.5) * 20 * sy } : null
    return { d, fill: PLANK_COLORS[i % PLANK_COLORS.length], left, right, mid, grain, knot, y0, y1 }
  })
}

/* Grand écran : 6 planches ; tablette : 12 ; mobile (zone haute et étroite) : 22 planches plus fines */
const BOARDS = {
  wide: { vbH: 600, sx: 1, sy: 1, planks: makePlanks(6, 600, 1, 1) },
  medium: { vbH: 1400, sx: 1.4, sy: 1.2, planks: makePlanks(12, 1400, 1.4, 1.2) },
  tall: { vbH: 2000, sx: 2.9, sy: 1, planks: makePlanks(22, 2000, 2.9, 1) },
}

export default function WoodBoard({ variant, className }: { variant: keyof typeof BOARDS; className: string }) {
  const { vbH, sx, sy, planks } = BOARDS[variant]
  const line = {
    vectorEffect: 'non-scaling-stroke' as const,
    stroke: 'var(--ink)',
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg
      viewBox={`0 0 ${VB_W} ${vbH}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      {/* ombre portée dure, décalée vers le bas (comme les cartes du site) */}
      <g transform={`translate(0 ${10 * sy})`} opacity="0.45">
        {planks.map((p, i) => (
          <path key={i} d={p.d} fill="var(--ink)" />
        ))}
      </g>
      {planks.map((p, i) => (
        <g key={i}>
          <path d={p.d} {...line} style={{ fill: p.fill }} strokeWidth={3} />
          {/* reflet clair en haut de la planche, en aplat */}
          <path
            d={`M${p.left + 20 * sx} ${p.y0 + 9 * sy} L${p.right - 40 * sx} ${p.y0 + 9 * sy}`}
            {...line}
            stroke="#c2b46e"
            strokeWidth={2.5}
            opacity={0.7}
          />
          {p.grain.map((g, j) => (
            <path key={j} d={g} {...line} strokeWidth={1.6} opacity={0.45} />
          ))}
          {p.knot && (
            <>
              <ellipse cx={p.knot.cx} cy={p.knot.cy} rx={16 * sx} ry={7 * sy} {...line} strokeWidth={2} style={{ fill: '#7d7139' }} />
              <ellipse cx={p.knot.cx} cy={p.knot.cy} rx={6 * sx} ry={2.6 * sy} {...line} strokeWidth={1.5} />
            </>
          )}
          {/* hachures près des bouts, comme sur le papier dessiné */}
          {[0, 1, 2].map((k) => (
            <path
              key={k}
              d={`M${p.left + (10 + k * 7) * sx} ${p.y1 - 8 * sy} l${7 * sx} ${-10 * sy}`}
              {...line}
              strokeWidth={1.3}
              opacity={0.5}
            />
          ))}
          {[0, 1].map((k) => (
            <path
              key={`r${k}`}
              d={`M${p.right - (24 - k * 7) * sx} ${p.y0 + 22 * sy} l${7 * sx} ${-10 * sy}`}
              {...line}
              strokeWidth={1.3}
              opacity={0.5}
            />
          ))}
          {/* clous aux deux bouts */}
          {[p.left + 18 * sx, p.right - 18 * sx].map((x) => (
            <ellipse key={x} cx={x} cy={p.mid} rx={3.2 * sx} ry={3.2 * sy} style={{ fill: 'var(--ink)' }} />
          ))}
        </g>
      ))}
    </svg>
  )
}
