// Diagramas de símbolos en SVG.
import { PRODUCES } from '../engine/notation.js'

const GAP = 16

/** Símbolo de un punto dibujado "hacia arriba" y luego girado. */
export function Symbol({ k, x = 0, y = 0, angle = 0, size = 10, active }) {
  const s = size / 2
  const stroke = active ? 'var(--vino)' : 'var(--azul)'
  let d
  if (k === 'sc') d = `M${-s * 0.7},${-s * 0.7}L${s * 0.7},${s * 0.7}M${s * 0.7},${-s * 0.7}L${-s * 0.7},${s * 0.7}`
  else if (k === 'inc') d = `M${-s},${-s}L0,${s}L${s},${-s}`
  else if (k === 'dec') d = `M${-s},${s}L0,${-s}L${s},${s}`
  else if (k === 'sc3') d = `M${-s},${-s}L0,${s}L${s},${-s}M0,${s}L0,${-s}`
  else if (k === 'ch') return <ellipse cx={x} cy={y} rx={s * 0.9} ry={s * 0.5} transform={`rotate(${angle} ${x} ${y})`} fill="none" stroke={stroke} strokeWidth={1.4} />
  return (
    <path
      d={d}
      transform={`translate(${x} ${y}) rotate(${angle})`}
      fill="none"
      stroke={stroke}
      strokeWidth={active ? 2 : 1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

/** Posiciona cada token según los puntos que produce. place(j, n) → {x, y, angle} del punto j de n. */
function layoutTokens(tokens, place) {
  const n = tokens.reduce((a, t) => a + PRODUCES[t.k], 0)
  let p = 0
  return tokens.map((t) => {
    const m = PRODUCES[t.k]
    const pos = place(p + (m - 1) / 2, n, t)
    p += m
    return { ...pos, k: t.k }
  })
}

function Frame({ size, children, label }) {
  const [w, h] = size
  return (
    <svg className="chart" viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} role="img" aria-label={label}>
      {children}
    </svg>
  )
}

function RadialChart({ chart, active, onSelect }) {
  const off = chart.inner || 0
  const R = (chart.rounds.length + off) * GAP + GAP
  const half = !!chart.half
  // Medio círculo: de izquierda a derecha por arriba.
  const angle = (j, n) => (half ? Math.PI + (Math.PI * (j + 0.5)) / n : (2 * Math.PI * (j + 0.5)) / n - Math.PI / 2)
  return (
    <Frame size={[2 * R + 10, half ? R + 20 : 2 * R + 10]} label="Diagrama en vueltas">
      <g transform={half ? `translate(0 ${R / 2 - 5})` : undefined}>
        {chart.rounds.map((tokens, i) => {
          const r = (i + off + 0.6) * GAP
          const on = chart.rowIds[i] === active
          const items = layoutTokens(tokens, (j, n) => {
            const a = angle(j, n)
            return { x: r * Math.cos(a), y: r * Math.sin(a), angle: (a * 180) / Math.PI + 90 }
          })
          const size = Math.min(GAP * 0.75, (((half ? 1 : 2) * Math.PI * r) / tokens.length) * 0.8)
          return (
            <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
              {half ? <path d={`M${-r},0A${r},${r} 0 0 1 ${r},0`} className={on ? 'ring on' : 'ring'} /> : <circle r={r} className={on ? 'ring on' : 'ring'} />}
              {items.map((it, j) => <Symbol key={j} {...it} size={size} active={on} />)}
            </g>
          )
        })}
        {off > 0
          ? <circle r={(off - 0.2) * GAP} fill="none" stroke="var(--azul)" strokeWidth={1.2} strokeDasharray="3 3" />
          : <circle r={GAP * 0.25} fill="none" stroke="var(--azul)" strokeWidth={1.5} />}
      </g>
    </Frame>
  )
}

function SquareChart({ chart, active, onSelect }) {
  const R = chart.rounds.length * GAP + GAP
  const onSquare = (u, h) => {
    // u ∈ [0,1): empieza arriba al centro y va en sentido horario
    const t = ((u % 1) + 1) % 1 * 8
    const seg = Math.floor(t)
    const f = t - seg
    const pts = [[0, -h], [h, -h], [h, 0], [h, h], [0, h], [-h, h], [-h, 0], [-h, -h], [0, -h]]
    const [x0, y0] = pts[seg]
    const [x1, y1] = pts[seg + 1]
    const x = x0 + (x1 - x0) * f
    const y = y0 + (y1 - y0) * f
    return { x, y, angle: (Math.atan2(y, x) * 180) / Math.PI + 90 }
  }
  return (
    <Frame size={[2 * R + 10, 2 * R + 10]} label="Diagrama del cuadrado">
      {chart.rounds.map((tokens, i) => {
        const r = i + 1
        const h = (i + 0.7) * GAP
        const on = chart.rowIds[i] === active
        const items = layoutTokens(tokens, (j) => onSquare(1 / 8 + (j - r) / (8 * r), h))
        return (
          <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
            <rect x={-h} y={-h} width={2 * h} height={2 * h} className={on ? 'ring on' : 'ring'} />
            {items.map((it, j) => <Symbol key={j} {...it} size={Math.min(GAP * 0.7, (8 * h) / tokens.length)} active={on} />)}
          </g>
        )
      })}
      <circle r={GAP * 0.25} fill="none" stroke="var(--azul)" strokeWidth={1.5} />
    </Frame>
  )
}

function OvalChart({ chart, active, onSelect }) {
  const sw = GAP * 0.9
  const hs = (chart.side * sw) / 2
  const R = chart.rounds.length * GAP + GAP
  return (
    <Frame size={[2 * (hs + R) + 10, 2 * R + 10]} label="Diagrama del óvalo">
      {Array.from({ length: chart.side + 2 }, (_, j) => (
        <Symbol key={j} k="ch" x={-hs - sw / 2 + j * sw} y={0} size={sw * 0.9} />
      ))}
      {chart.rounds.map((tokens, i) => {
        const r = (i + 0.7) * GAP
        const on = chart.rowIds[i] === active
        // cuántos puntos produce cada tramo
        const per = {}
        for (const t of tokens) per[t.seg] = (per[t.seg] || 0) + PRODUCES[t.k]
        const endA = (per.A1 || 0) + (per.A2 || 0)
        const seen = {}
        const items = tokens.map((t) => {
          const m = PRODUCES[t.k]
          const j0 = seen[t.seg] || 0
          seen[t.seg] = j0 + m
          const j = j0 + (m - 1) / 2
          let x, y, a
          if (t.seg === 'S1' || t.seg === 'S2') {
            const n = per[t.seg]
            const f = (j + 0.5) / n
            x = t.seg === 'S1' ? -hs + 2 * hs * f : hs - 2 * hs * f
            y = t.seg === 'S1' ? r : -r
            a = t.seg === 'S1' ? 180 : 0
            return { k: t.k, x, y, angle: a }
          }
          let deg
          if (t.seg === 'B') deg = -90 + ((j + 0.5) * 180) / per.B
          else if (t.seg === 'A1') deg = 180 + ((j + 0.5) * 180) / endA
          else deg = 90 + ((j + 0.5) * 180) / endA
          const rad = (deg * Math.PI) / 180
          const cx = t.seg === 'B' ? hs : -hs
          x = cx + r * Math.cos(rad)
          y = -r * Math.sin(rad)
          return { k: t.k, x, y, angle: 90 - deg }
        })
        const path = `M${-hs},${-r}L${hs},${-r}A${r},${r} 0 0 1 ${hs},${r}L${-hs},${r}A${r},${r} 0 0 1 ${-hs},${-r}Z`
        return (
          <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
            <path d={path} className={on ? 'ring on' : 'ring'} />
            {items.map((it, j) => <Symbol key={j} {...it} size={GAP * 0.65} active={on} />)}
          </g>
        )
      })}
    </Frame>
  )
}

function RowsChart({ chart, active, onSelect }) {
  const sw = GAP * 0.9
  const maxW = Math.max(...chart.rows.map((t) => t.reduce((a, x) => a + PRODUCES[x.k], 0)), chart.foundation + 1)
  const W = maxW * sw + 70
  const H = (chart.rows.length + 1) * GAP + 20
  return (
    <Frame size={[W, H]} label="Diagrama en filas">
      {chart.foundation > 0 &&
        Array.from({ length: chart.foundation + 1 }, (_, j) => (
          <Symbol key={j} k="ch" x={(j - chart.foundation / 2) * sw} y={H / 2 - 12} size={sw * 0.9} />
        ))}
      {chart.rows.map((tokens, i) => {
        const y = H / 2 - 12 - (i + 1) * GAP
        const on = chart.rowIds[i] === active
        const n = tokens.reduce((a, x) => a + PRODUCES[x.k], 0)
        const rtl = i % 2 === 1
        const items = layoutTokens(tokens, (j) => {
          const jj = rtl ? n - 1 - j : j
          return { x: (jj - (n - 1) / 2) * sw, y, angle: 0 }
        })
        return (
          <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
            <rect x={(-n / 2) * sw - 4} y={y - GAP / 2} width={n * sw + 8} height={GAP} rx={4} className={on ? 'band on' : 'band'} />
            <text x={-W / 2 + 4} y={y + 4} className="chart-label">{rtl ? '←' : '→'} {(chart.start || 0) + i + 1}</text>
            {items.map((it, j) => <Symbol key={j} {...it} size={sw * 0.7} active={on} />)}
          </g>
        )
      })}
    </Frame>
  )
}

function StarChart({ chart, active, onSelect }) {
  const c = chart.center.length
  const nP = chart.pointRows.length
  const R = (c + nP) * GAP + GAP
  const sw = GAP * 0.85
  const last = chart.center[c - 1].reduce((a, x) => a + PRODUCES[x.k], 0)
  const per = last / chart.points
  return (
    <Frame size={[2 * R, 2 * R]} label="Diagrama de la estrella">
      {chart.center.map((tokens, i) => {
        const r = (i + 0.6) * GAP
        const on = chart.centerIds[i] === active
        const items = layoutTokens(tokens, (j, n) => {
          const a = (2 * Math.PI * (j + 0.5)) / n - Math.PI / 2
          return { x: r * Math.cos(a), y: r * Math.sin(a), angle: (a * 180) / Math.PI + 90 }
        })
        return (
          <g key={i} onClick={() => onSelect?.(chart.centerIds[i])} className="chart-row" data-row={chart.centerIds[i]}>
            <circle r={r} className={on ? 'ring on' : 'ring'} />
            {items.map((it, j) => <Symbol key={j} {...it} size={Math.min(GAP * 0.7, ((2 * Math.PI * r) / tokens.length) * 0.8)} active={on} />)}
          </g>
        )
      })}
      {Array.from({ length: chart.points }, (_, p) => {
        const theta = (2 * Math.PI * (p * per + per / 2)) / last - Math.PI / 2
        const ux = Math.cos(theta)
        const uy = Math.sin(theta)
        return (
          <g key={p}>
            {chart.pointRows.map((tokens, i) => {
              const r = (c + i + 0.6) * GAP
              const on = p === 0 && chart.pointIds[i] === active
              const n = tokens.reduce((a, x) => a + PRODUCES[x.k], 0)
              const items = layoutTokens(tokens, (j) => {
                const off = (j - (n - 1) / 2) * sw
                return { x: ux * r - uy * off, y: uy * r + ux * off, angle: (theta * 180) / Math.PI + 90 }
              })
              return (
                <g key={i} onClick={() => onSelect?.(chart.pointIds[i])} className="chart-row" data-row={p === 0 ? chart.pointIds[i] : undefined}>
                  {items.map((it, j) => <Symbol key={j} {...it} size={sw * 0.7} active={on} />)}
                </g>
              )
            })}
          </g>
        )
      })}
    </Frame>
  )
}

/** Silueta de una pieza 3D: cada banda es una vuelta y su ancho es proporcional a sus puntos. */
function ProfileChart({ chart, active, onSelect }) {
  const max = Math.max(...chart.counts)
  const half = 130
  const k = half / max
  const n = chart.counts.length
  const H = n * GAP + 20
  const W = 2 * half + 110
  const top = -H / 2 + 10
  return (
    <Frame size={[W, H]} label="Silueta de la pieza por vueltas">
      {chart.counts.map((c, i) => {
        const w = c * k
        const y = top + i * GAP
        const on = chart.rowIds[i] === active
        const changed = i === 0 || c !== chart.counts[i - 1]
        const blo = chart.blo.includes(i)
        return (
          <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
            <rect x={-w} y={y} width={2 * w} height={GAP - 2} rx={Math.min(6, w)} className={on ? 'band on' : 'band'} strokeDasharray={blo ? '4 3' : undefined} />
            <text x={-half - 50} y={y + GAP / 2 + 3} className="chart-label">V{i + 1}</text>
            {(changed || on) && <text x={half + 8} y={y + GAP / 2 + 3} className="chart-label">{c}</text>}
          </g>
        )
      })}
    </Frame>
  )
}

export const TILE = 20
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
/** ¿El dibujo es grande y conviene dividirlo en cuadros como un tablero? */
export const isBig = (chart) => chart?.type === 'pixel' && (chart.w > 30 || chart.h > 30)
/** Nombre del cuadro del tablero (A1 = abajo a la izquierda) donde empieza una fila o diagonal. */
export function tileOf(chart, rowId) {
  const i = chart.rowIds.indexOf(rowId)
  if (i < 0) return null
  const [x, y] = chart.rowCells[i][0]
  return `${LETTERS[Math.floor(x / TILE)] || '?'}${Math.floor((chart.h - 1 - y) / TILE) + 1}`
}

/** Dibujo en cuadrícula: cada cuadrito es un punto (tapestry) o un bloque (C2C). */
function PixelChart({ chart, active, onSelect }) {
  const { w, h, cells, colors, rowIds, rowCells } = chart
  const c = 16
  const big = isBig(chart)
  const pad = big ? 34 : 30
  const W = w * c + 2 * pad
  const H = h * c + 2 * pad
  const rowOf = rowIndex(chart)
  const ai = rowIds.indexOf(active)
  const step = h > 40 ? 5 : 1
  // Rectángulos por tramos del mismo color, para no dibujar miles de cuadritos.
  const rects = []
  for (let y = 0; y < h; y++) {
    let x0 = 0
    for (let x = 1; x <= w; x++) {
      if (x === w || cells[y * w + x] !== cells[y * w + x0]) {
        rects.push(<rect key={`${y}-${x0}`} x={x0 * c} y={y * c} width={(x - x0) * c} height={c} fill={colors[cells[y * w + x0]]} />)
        x0 = x
      }
    }
  }
  const lines = []
  for (let x = 0; x <= w; x++) lines.push(`M${x * c},0V${h * c}`)
  for (let y = 0; y <= h; y++) lines.push(`M0,${y * c}H${w * c}`)
  const tiles = []
  const tileLabels = []
  if (big) {
    for (let x = TILE; x < w; x += TILE) tiles.push(`M${x * c},0V${h * c}`)
    for (let y = TILE; y < h; y += TILE) tiles.push(`M0,${(h - y) * c}H${w * c}`)
    for (let tx = 0; tx * TILE < w; tx++) {
      const cx = (tx * TILE + Math.min(TILE, w - tx * TILE) / 2) * c
      tileLabels.push(<text key={`c${tx}`} x={cx} y={-12} textAnchor="middle" className="tile-label">{LETTERS[tx]}</text>)
      tileLabels.push(<text key={`d${tx}`} x={cx} y={h * c + 26} textAnchor="middle" className="tile-label">{LETTERS[tx]}</text>)
    }
    for (let ty = 0; ty * TILE < h; ty++) {
      const cy = (h - ty * TILE - Math.min(TILE, h - ty * TILE) / 2) * c
      tileLabels.push(<text key={`r${ty}`} x={-20} y={cy + 6} textAnchor="middle" className="tile-label">{ty + 1}</text>)
    }
  }
  const pick = (e) => {
    const svg = e.currentTarget.ownerSVGElement || e.currentTarget
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(e.currentTarget.getScreenCTM().inverse())
    const x = Math.floor(p.x / c)
    const y = Math.floor(p.y / c)
    if (x >= 0 && y >= 0 && x < w && y < h) onSelect?.(rowIds[rowOf[y * w + x]])
  }
  return (
    <svg className="chart pixel-chart" viewBox={`${-pad} ${-pad} ${W} ${H}`} role="img" aria-label="Gráfico del dibujo">
      <g onClick={pick} style={{ cursor: 'pointer' }}>
        <rect x={0} y={0} width={w * c} height={h * c} fill="#fff" />
        {rects}
        <path d={lines.join('')} stroke="rgba(0,0,0,.18)" strokeWidth={1} fill="none" />
        {big && <path d={tiles.join('')} stroke="var(--azul)" strokeWidth={2.5} fill="none" />}
        {ai >= 0 && (
          <g data-row={active}>
            {rowCells[ai].map(([x, y], k) => (
              <rect key={`${x}-${y}`} x={x * c + 1.5} y={y * c + 1.5} width={c - 3} height={c - 3} fill={k === 0 ? 'rgba(123,30,60,.25)' : 'none'} stroke="var(--vino)" strokeWidth={3} />
            ))}
          </g>
        )}
      </g>
      {tileLabels}
      {chart.technique === 'tapestry' && Array.from({ length: h }, (_, i) => i).filter((i) => i === 0 || (i + 1) % step === 0 || i === ai).map((i) => (
        <text key={i} x={i % 2 === 0 ? w * c + 4 : -4} y={(h - 1 - i) * c + c / 2 + 4} textAnchor={i % 2 === 0 ? 'start' : 'end'} className={`chart-label${i === ai ? ' on' : ''}`}>{big && i % 2 === 1 ? '' : i + 1}</text>
      ))}
      {chart.technique === 'c2c' && <text x={w * c} y={h * c + (big ? 14 : 18)} textAnchor="end" className="chart-label">empieza aquí ↑</text>}
    </svg>
  )
}

/** Para cada cuadrito, el número de fila o diagonal a la que pertenece. */
function rowIndex(chart) {
  const out = new Array(chart.w * chart.h).fill(0)
  chart.rowCells.forEach((list, i) => list.forEach(([x, y]) => { out[y * chart.w + x] = i }))
  return out
}

const CHARTS = { radial: RadialChart, square: SquareChart, oval: OvalChart, rows: RowsChart, star: StarChart, profile: ProfileChart, pixel: PixelChart }

export default function Chart({ chart, active, onSelect }) {
  const C = CHARTS[chart?.type]
  if (!C) return null
  return <C chart={chart} active={active} onSelect={onSelect} />
}
