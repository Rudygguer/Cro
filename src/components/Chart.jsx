// Diagramas de símbolos en SVG.
import { PRODUCES } from '../engine/notation.js'
import { rowCellsOf, rowOfCell } from '../engine/pixel.js'

const GAP = 16

/** Símbolo de un punto dibujado "hacia arriba" y luego girado. */
export function Symbol({ k, x = 0, y = 0, angle = 0, size = 10, active }) {
  const s = size / 2
  const stroke = active ? 'var(--vino)' : 'var(--azul)'
  let d
  if (k === 'skip') return null
  if (k === 'sc' || k === 'csc') d = `M${-s * 0.7},${-s * 0.7}L${s * 0.7},${s * 0.7}M${s * 0.7},${-s * 0.7}L${-s * 0.7},${s * 0.7}`
  else if (k === 'inc') d = `M${-s},${-s}L0,${s}L${s},${-s}`
  else if (k === 'dec') d = `M${-s},${s}L0,${-s}L${s},${s}`
  else if (k === 'sc3') d = `M${-s},${-s}L0,${s}L${s},${-s}M0,${s}L0,${-s}`
  else if (k === 'hdc') d = `M0,${s}L0,${-s}M${-s * 0.45},${-s}L${s * 0.45},${-s}`
  else if (k === 'dc' || k === 'tr' || k === 'dtr') {
    // Punto alto: una T con una rayita cruzada (dos para el punto alto doble, tres para el triple).
    const bars = k === 'dtr' ? [-0.2, 0.1, 0.4] : k === 'tr' ? [-0.05, 0.3] : [0.1]
    d = `M0,${s}L0,${-s}M${-s * 0.45},${-s}L${s * 0.45},${-s}` + bars.map((b) => `M${-s * 0.3},${s * (b + 0.15)}L${s * 0.3},${s * (b - 0.15)}`).join('')
  } else if (k === 'sl') return <circle cx={x} cy={y} r={s * 0.3} fill={stroke} />
  else if (k === 'puff' || k === 'popcorn') {
    // Punto piña: un óvalo alargado; garbanzo: un óvalo relleno con su cierre.
    return (
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <ellipse cx={0} cy={s * 0.1} rx={s * 0.32} ry={s * 0.75} fill={k === 'popcorn' ? stroke : 'none'} fillOpacity={k === 'popcorn' ? 0.25 : 0} stroke={stroke} strokeWidth={active ? 2 : 1.4} />
        <path d={`M${-s * 0.3},${-s * 0.75}L${s * 0.3},${-s * 0.75}`} stroke={stroke} strokeWidth={active ? 2 : 1.4} />
      </g>
    )
  } else if (k === 'crab') d = `M${-s * 0.6},${-s * 0.6}L${s * 0.6},${s * 0.6}M${s * 0.6},${-s * 0.6}L${-s * 0.6},${s * 0.6}M${-s * 0.9},${s * 0.95}L${s * 0.9},${s * 0.95}M${s * 0.55},${s * 0.7}L${s * 0.9},${s * 0.95}L${s * 0.55},${s * 1.2}`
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
  const maxW = chart.width ? chart.width + 2 : Math.max(...chart.rows.map((t) => t.reduce((a, x) => a + PRODUCES[x.k], 0)), chart.foundation + 1)
  const W = maxW * sw + 70
  const H = (chart.rows.length + 1) * GAP + 20
  return (
    <Frame size={[W, H]} label="Diagrama en filas">
      {chart.foundation > 0 &&
        Array.from({ length: chart.foundation + 1 }, (_, j) => (
          <Symbol key={j} k="ch" x={(chart.lefts ? (chart.lefts[0] - (chart.width - 1) / 2) * sw - sw : (-chart.foundation / 2) * sw) + j * sw} y={H / 2 - 12} size={sw * 0.9} />
        ))}
      {chart.rows.map((tokens, i) => {
        const y = H / 2 - 12 - (i + 1) * GAP
        const on = chart.rowIds[i] === active
        const n = tokens.reduce((a, x) => a + PRODUCES[x.k], 0)
        const rtl = i % 2 === 1
        // Con `lefts` cada fila va en su sitio real (figuras por silueta); si no, centrada.
        const x0 = chart.lefts ? (chart.lefts[i] - (chart.width - 1) / 2) * sw : (-(n - 1) / 2) * sw
        const items = layoutTokens(tokens.filter((t) => t.k !== 'skip'), (j) => {
          const jj = rtl ? n - 1 - j : j
          return { x: x0 + jj * sw, y, angle: 0 }
        })
        return (
          <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
            <rect x={x0 - sw / 2 - 4} y={y - GAP / 2} width={n * sw + 8} height={GAP} rx={4} className={on ? 'band on' : 'band'} />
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
/** Nombre de columna del tablero: A, B, … Z, AA, AB… */
const colName = (i) => (i < 26 ? String.fromCharCode(65 + i) : colName(Math.floor(i / 26) - 1) + String.fromCharCode(65 + (i % 26)))
/** ¿El dibujo es grande y conviene dividirlo en cuadros como un tablero? */
export const isBig = (chart) => (chart?.type === 'pixel' || chart?.type === 'mosaic') && (chart.w > 30 || chart.h > 30)
/** Nombre del cuadro del tablero (A1 = abajo a la izquierda) donde empieza una fila o diagonal. */
export function tileOf(chart, rowId) {
  const i = chart.rowIds.indexOf(rowId)
  if (i < 0) return null
  const [x, y] = rowCellsOf(chart, i)[0]
  return `${colName(Math.floor(x / TILE))}${Math.floor((chart.h - 1 - y) / TILE) + 1}`
}

// La imagen del dibujo se arma una sola vez por gráfico (sirve también para el mapa chiquito).
const imageCache = new WeakMap()
function chartImage(chart) {
  let url = imageCache.get(chart.cells)
  if (url) return url
  const { w, h, cells, colors } = chart
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')
  const img = ctx.createImageData(w, h)
  const rgb = colors.map((hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)))
  for (let i = 0; i < w * h; i++) {
    const c = rgb[cells[i]] || [255, 255, 255]
    img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  url = cv.toDataURL()
  imageCache.set(chart.cells, url)
  return url
}

/** Dibujo en cuadrícula: cada cuadrito es un punto (tapestry) o un bloque (C2C). */
function PixelChart({ chart, active, onSelect }) {
  const { w, h, rowIds } = chart
  const c = 16
  const big = isBig(chart)
  const pad = big ? 34 : 30
  const W = w * c + 2 * pad
  const H = h * c + 2 * pad
  const ai = rowIds.indexOf(active)
  const step = h > 400 ? 20 : h > 40 ? 5 : 1
  const gridId = `g${w}x${h}`
  const tiles = []
  const tileLabels = []
  if (big) {
    for (let x = TILE; x < w; x += TILE) tiles.push(`M${x * c},0V${h * c}`)
    for (let y = TILE; y < h; y += TILE) tiles.push(`M0,${(h - y) * c}H${w * c}`)
    for (let tx = 0; tx * TILE < w; tx++) {
      const cx = (tx * TILE + Math.min(TILE, w - tx * TILE) / 2) * c
      tileLabels.push(<text key={`c${tx}`} x={cx} y={-12} textAnchor="middle" className="tile-label">{colName(tx)}</text>)
      tileLabels.push(<text key={`d${tx}`} x={cx} y={h * c + 26} textAnchor="middle" className="tile-label">{colName(tx)}</text>)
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
    if (x >= 0 && y >= 0 && x < w && y < h) onSelect?.(rowIds[rowOfCell(chart, x, y)])
  }
  let highlight = null
  if (ai >= 0) {
    const cells = rowCellsOf(chart, ai)
    const [fx, fy] = cells[0]
    highlight = (
      <g data-row={active}>
        {chart.technique === 'c2c'
          ? cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x * c + 1.5} y={y * c + 1.5} width={c - 3} height={c - 3} fill="none" stroke="var(--vino)" strokeWidth={3} />)
          : <rect x={1.5} y={cells[0][1] * c + 1.5} width={w * c - 3} height={c - 3} fill="none" stroke="var(--vino)" strokeWidth={3} />}
        <rect x={fx * c + 1.5} y={fy * c + 1.5} width={c - 3} height={c - 3} fill="rgba(123,30,60,.35)" stroke="var(--vino)" strokeWidth={3} />
      </g>
    )
  }
  return (
    <svg className="chart pixel-chart" viewBox={`${-pad} ${-pad} ${W} ${H}`} role="img" aria-label="Gráfico del dibujo">
      <defs>
        <pattern id={gridId} width={c} height={c} patternUnits="userSpaceOnUse">
          <path d={`M${c},0V${c}H0`} fill="none" stroke="rgba(0,0,0,.2)" strokeWidth={0.8} />
        </pattern>
      </defs>
      <g onClick={pick} style={{ cursor: 'pointer' }}>
        <image href={chartImage(chart)} x={0} y={0} width={w * c} height={h * c} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
        <rect x={0} y={0} width={w * c} height={h * c} fill={`url(#${gridId})`} />
        {big && <path d={tiles.join('')} stroke="var(--azul)" strokeWidth={2.5} fill="none" />}
        {highlight}
      </g>
      {tileLabels}
      {chart.technique === 'tapestry' && Array.from({ length: h }, (_, i) => i).filter((i) => i === 0 || (i + 1) % step === 0 || i === ai).map((i) => (
        <text key={i} x={i % 2 === 0 ? w * c + 4 : -4} y={(h - 1 - i) * c + c / 2 + 4} textAnchor={i % 2 === 0 ? 'start' : 'end'} className={`chart-label${i === ai ? ' on' : ''}`}>{big && i % 2 === 1 ? '' : i + 1}</text>
      ))}
      {chart.technique === 'c2c' && <text x={w * c} y={h * c + (big ? 14 : 18)} textAnchor="end" className="chart-label">empieza aquí ↑</text>}
    </svg>
  )
}


/** Mosaico overlay: el dibujo tal como se ve, con una X donde va cada punto alto por delante. */
function MosaicChart({ chart, active, onSelect }) {
  const { w, h, rowIds, xs, left } = chart
  const c = 16
  const big = isBig(chart)
  const pad = big ? 40 : 36
  const W = w * c + 2 * pad
  const H = h * c + 2 * pad
  const ai = rowIds.indexOf(active)
  const step = h > 40 ? 5 : 1
  const gridId = `mg${w}x${h}`
  // Todas las X en un solo trazo (rápido aunque haya miles).
  let xPath = ''
  const m = 4
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!xs[y * w + x]) continue
    const x0 = x * c
    const y0 = y * c
    xPath += `M${x0 + m},${y0 + m}L${x0 + c - m},${y0 + c - m}M${x0 + c - m},${y0 + m}L${x0 + m},${y0 + c - m}`
  }
  const tiles = []
  const tileLabels = []
  if (big) {
    for (let x = TILE; x < w; x += TILE) tiles.push(`M${x * c},0V${h * c}`)
    for (let y = TILE; y < h; y += TILE) tiles.push(`M0,${(h - y) * c}H${w * c}`)
    for (let tx = 0; tx * TILE < w; tx++) {
      const cx = (tx * TILE + Math.min(TILE, w - tx * TILE) / 2) * c
      tileLabels.push(<text key={`c${tx}`} x={cx} y={-14} textAnchor="middle" className="tile-label">{colName(tx)}</text>)
    }
    for (let ty = 0; ty * TILE < h; ty++) {
      const cy = (h - ty * TILE - Math.min(TILE, h - ty * TILE) / 2) * c
      tileLabels.push(<text key={`r${ty}`} x={left ? w * c + 22 : -22} y={cy + 6} textAnchor="middle" className="tile-label">{ty + 1}</text>)
    }
  }
  const pick = (e) => {
    const svg = e.currentTarget.ownerSVGElement || e.currentTarget
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(e.currentTarget.getScreenCTM().inverse())
    const y = Math.floor(p.y / c)
    if (y >= 0 && y < h) onSelect?.(rowIds[h - 1 - y])
  }
  // Los números y el color de cada fila van del lado donde se empieza.
  const startX = left ? -6 : w * c + 6
  const chipX = left ? -pad + 4 : w * c + pad - 12
  return (
    <svg className="chart pixel-chart" viewBox={`${-pad} ${-pad} ${W} ${H}`} role="img" aria-label="Gráfico del mosaico">
      <defs>
        <pattern id={gridId} width={c} height={c} patternUnits="userSpaceOnUse">
          <path d={`M${c},0V${c}H0`} fill="none" stroke="rgba(0,0,0,.2)" strokeWidth={0.8} />
        </pattern>
      </defs>
      <g onClick={pick} style={{ cursor: 'pointer' }}>
        <image href={chartImage(chart)} x={0} y={0} width={w * c} height={h * c} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
        <rect x={0} y={0} width={w * c} height={h * c} fill={`url(#${gridId})`} />
        <path d={xPath} stroke="rgba(0,0,0,.55)" strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <path d={xPath} stroke="rgba(255,255,255,.55)" strokeWidth={0.6} strokeLinecap="round" fill="none" />
        {chart.edge > 0 && (
          <>
            <rect x={0} y={0} width={chart.edge * c} height={h * c} fill="rgba(255,255,255,.18)" stroke="rgba(0,0,0,.35)" strokeDasharray="3 3" />
            <rect x={(w - chart.edge) * c} y={0} width={chart.edge * c} height={h * c} fill="rgba(255,255,255,.18)" stroke="rgba(0,0,0,.35)" strokeDasharray="3 3" />
          </>
        )}
        {big && <path d={tiles.join('')} stroke="var(--azul)" strokeWidth={2.5} fill="none" />}
        {ai >= 0 && <rect data-row={active} x={1.5} y={(h - 1 - ai) * c + 1.5} width={w * c - 3} height={c - 3} fill="none" stroke="var(--vino)" strokeWidth={3} />}
      </g>
      {tileLabels}
      {Array.from({ length: h }, (_, i) => i).map((i) => (
        <rect key={`k${i}`} x={chipX} y={(h - 1 - i) * c + 3} width={8} height={c - 6} rx={2} fill={chart.colors[chart.rowColors[i]]} stroke="rgba(0,0,0,.35)" strokeWidth={0.6} />
      ))}
      {Array.from({ length: h }, (_, i) => i).filter((i) => i === 0 || (i + 1) % step === 0 || i === ai).map((i) => (
        <text key={i} x={startX} y={(h - 1 - i) * c + c / 2 + 4} textAnchor={left ? 'end' : 'start'} className={`chart-label${i === ai ? ' on' : ''}`}>{i + 1}</text>
      ))}
      <text x={left ? 0 : w * c} y={h * c + 18} textAnchor={left ? 'start' : 'end'} className="chart-label">{left ? 'empieza aquí →' : '← empieza aquí'}</text>
    </svg>
  )
}

/** Granny: grupos de puntos altos en abanico, separados por cadenetas; las esquinas en su sitio. */
/** Símbolo de cada punto escrito en español y su largo en el diagrama (en unidades de G). */
export const ST_SYMBOL = { pd: 'sl', pb: 'sc', mpa: 'hdc', pa: 'dc', pad: 'tr', pdd: 'dtr', cangrejo: 'crab', pina: 'puff', garbanzo: 'popcorn' }
const ST_LEN = { pd: 0.3, pb: 0.42, mpa: 0.6, pa: 0.78, pad: 0.98, pdd: 1.16, cangrejo: 0.42, pina: 0.78, garbanzo: 0.8 }

// Contornos especiales: cuánto se aleja el borde en cada ángulo (medido desde arriba, en sentido horario).
const OUTLINES = {
  heart: [[0, 0.78], [35, 1.0], [60, 1.04], [95, 0.95], [140, 0.98], [180, 1.22]],
  butterfly: [[0, 0.95], [45, 1.6], [90, 1.08], [135, 1.38], [180, 0.95]],
}
function outlineFactor(name, th) {
  const table = OUTLINES[name]
  let a = ((((th + Math.PI / 2) * 180) / Math.PI) % 360 + 360) % 360
  if (a > 180) a = 360 - a // simétrico de izquierda a derecha
  for (let i = 1; i < table.length; i++) {
    const [a1, f1] = table[i]
    const [a0, f0] = table[i - 1]
    if (a <= a1) return f0 + ((f1 - f0) * (a - a0)) / (a1 - a0)
  }
  return table[table.length - 1][1]
}

/** Alto de una vuelta del diagrama, en unidades de G. */
function roundStep(round) {
  let h = 0.55
  for (const e of round.elements) {
    if (e.k === 'spike') h = Math.max(h, (e.sts.length + 1) * 0.36 + 0.3)
    else if (e.k === 'grp') for (const st of e.sts || [e.st]) h = Math.max(h, ST_LEN[st] / 0.78)
  }
  return h
}

function GrannyChart({ chart, active, onSelect }) {
  const G = 28
  const steps = chart.rounds.map(roundStep)
  const bases = []
  const start = chart.hole ? 1.8 * G : 0.45 * G
  steps.reduce((acc, st, i) => { bases[i] = acc; return acc + st * G }, start)
  const lastN = chart.rounds.length ? chart.rounds[chart.rounds.length - 1].shape : 0
  const outer = bases[bases.length - 1] + steps[steps.length - 1] * G
  const R = (typeof lastN === 'number' && lastN > 2 ? outer / Math.cos(Math.PI / lastN) : OUTLINES[lastN] ? outer * 1.25 : outer) + G * 0.4
  const weight = (e) => {
    if (e.k === 'spike') return 1.1
    if (e.k === 'picot') return 0.5
    if (e.k === 'ch') return 0.45 * e.n
    const n = e.sts ? e.sts.length : e.n
    if (e.sts) return 0.4 * n + 0.4
    if (e.st === 'pd') return 0.45
    return n >= 3 ? 1.6 : n === 2 ? 1.2 : 0.8
  }
  const vb = chart.half ? `${-R - 5} ${-R - 5} ${2 * R + 10} ${R + G}` : `${-R - 5} ${-R - 5} ${2 * R + 10} ${2 * R + 10}`
  return (
    <svg className="chart" viewBox={vb} role="img" aria-label="Diagrama desde el centro">
      {chart.rounds.map((round, i) => {
        const step = steps[i]
        const rr = bases[i] + 0.5 * step * G
        const N = typeof round.shape === 'number' ? round.shape : 0
        const outline = OUTLINES[round.shape] ? round.shape : null
        const th0 = N === 4 ? -Math.PI / 4 : -Math.PI / 2
        // Radio del contorno en el ángulo th (círculo, contorno especial o polígono con esquinas en th0).
        const radius = (th, r) => {
          if (outline) return r * outlineFactor(outline, th)
          if (!N) return r
          const seg = (2 * Math.PI) / N
          const rel = ((((th - th0) % seg) + seg) % seg) - seg / 2
          return r / Math.cos(rel) // r es la distancia al medio de cada lado
        }
        const els = round.elements
        const blocks = N ? N : 1
        const per = els.length / blocks
        const bw = els.slice(0, per).reduce((a, e) => a + weight(e), 0)
        // Centro de cada elemento dentro de su bloque.
        const centers = []
        let acc = 0
        for (let j = 0; j < per; j++) { centers.push(acc + weight(els[j]) / 2); acc += weight(els[j]) }
        const ci = N ? els.slice(0, per).findIndex((e) => e.corner) : -1
        const shift = ci >= 0 ? centers[ci] : 0
        const on = chart.rowIds[i] === active
        const items = []
        // En los polígonos, los elementos se reparten a lo largo de cada lado (no por ángulo).
        const corner = (k) => {
          const t = th0 + (2 * Math.PI * k) / N
          const g = rr / Math.cos(Math.PI / N)
          return [g * Math.cos(t), g * Math.sin(t)]
        }
        els.forEach((e, j) => {
          const b = Math.floor(j / per)
          const u = (b + (centers[j % per] - shift) / bw) / blocks
          let th = round.half ? Math.PI + Math.PI * u : (N ? th0 : -Math.PI / 2) + 2 * Math.PI * u + (round.rot || 0)
          let r = radius(th, rr)
          let dirTh = th
          if (N >= 3) {
            const f = (centers[j % per] - shift) / bw
            const k = b + Math.floor(f)
            const t = f - Math.floor(f)
            const [x0, y0] = corner(k)
            const [x1, y1] = corner(k + 1)
            const x = x0 + (x1 - x0) * t
            const y = y0 + (y1 - y0) * t
            th = Math.atan2(y, x)
            r = Math.hypot(x, y)
            // Dirección: la del medio del lado, salvo muy cerca de la esquina.
            const mid = th0 + (2 * Math.PI * (k + 0.5)) / N
            dirTh = t < 0.06 || t > 0.94 ? th : mid
          }
          if (e.k === 'ch') {
            const n = e.n
            for (let q = 0; q < n; q++) {
              const t2 = th + ((q - (n - 1) / 2) * 0.32 * G) / Math.max(r, G)
              const r2 = radius(t2, rr) - G * 0.1 * step
              items.push(<Symbol key={`${j}-${q}`} k="ch" x={r2 * Math.cos(t2)} y={r2 * Math.sin(t2)} angle={(t2 * 180) / Math.PI + 90} size={G * 0.42} active={on} />)
            }
            return
          }
          const bx = r * Math.cos(th) - G * 0.5 * step * Math.cos(dirTh)
          const by = r * Math.sin(th) - G * 0.5 * step * Math.sin(dirTh)
          if (e.k === 'spike') {
            // Punta sobre cadenetas: la cadeneta sale hacia afuera y los puntos van al costado, de bajos (punta) a altos (base).
            const L = e.sts.length + 1
            const cw = G * 0.36
            const px = -Math.sin(th)
            const py = Math.cos(th)
            for (let q = 0; q < L; q++) {
              const d = (q + 0.5) * cw
              items.push(<Symbol key={`${j}-c${q}`} k="ch" x={bx + d * Math.cos(th)} y={by + d * Math.sin(th)} angle={(th * 180) / Math.PI} size={cw * 1.1} active={on} />)
            }
            e.sts.forEach((st, q) => {
              const d = (L - 1.5 - q) * cw
              const len = ST_LEN[st] * G * 0.8
              const cx = bx + d * Math.cos(th) + px * (len / 2 + G * 0.08)
              const cy = by + d * Math.sin(th) + py * (len / 2 + G * 0.08)
              items.push(<Symbol key={`${j}-s${q}`} k={ST_SYMBOL[st]} x={cx} y={cy} angle={(th * 180) / Math.PI + 180} size={len} active={on} />)
            })
            return
          }
          if (e.k === 'picot') {
            const cx = bx + G * 0.3 * Math.cos(dirTh)
            const cy = by + G * 0.3 * Math.sin(dirTh)
            items.push(<circle key={j} cx={cx} cy={cy} r={G * 0.17} fill="none" stroke={on ? 'var(--vino)' : 'var(--azul)'} strokeWidth={1.4} />)
            return
          }
          if (e.st === 'pd') {
            items.push(<Symbol key={j} k="sl" x={bx + G * 0.12 * Math.cos(dirTh)} y={by + G * 0.12 * Math.sin(dirTh)} size={G * 0.42} active={on} />)
            return
          }
          // Grupo: los puntos salen del mismo hueco de la vuelta de abajo y se abren en abanico.
          const sts = e.sts || Array.from({ length: e.n }, () => e.st)
          const n = sts.length
          // Los abanicos de un arco (pétalos) arrancan repartidos a lo largo del arco y se abren más.
          const fan = n > 1 ? Math.min(e.sts ? 24 : 20, (e.sts ? 150 : 110) / (n - 1)) : 0
          const tx = -Math.sin(dirTh)
          const ty = Math.cos(dirTh)
          sts.forEach((st, q) => {
            const len = ST_LEN[st] * G
            const off = e.sts ? (q - (n - 1) / 2) * G * 0.16 : 0
            const spread = ((q - (n - 1) / 2) * fan * Math.PI) / 180
            const dir = dirTh + spread
            const x0 = bx + tx * off
            const y0 = by + ty * off
            items.push(<Symbol key={`${j}-${q}`} k={ST_SYMBOL[st] || 'dc'} x={x0 + (len / 2) * Math.cos(dir)} y={y0 + (len / 2) * Math.sin(dir)} angle={(dir * 180) / Math.PI + 90} size={len} active={on} />)
          })
        })
        const guide = N
          ? Array.from({ length: N }, (_, k) => {
            const t = th0 + (2 * Math.PI * k) / N
            const g = (rr - G * 0.5 * step) / Math.cos(Math.PI / N)
            return `${k ? 'L' : 'M'}${g * Math.cos(t)},${g * Math.sin(t)}`
          }).join('') + 'Z'
          : null
        return (
          <g key={i} onClick={() => onSelect?.(chart.rowIds[i])} className="chart-row" data-row={chart.rowIds[i]}>
            {guide
              ? <path d={guide} className={on ? 'ring on' : 'ring'} />
              : outline
                ? <path d={Array.from({ length: 73 }, (_, q) => { const t = (q / 72) * 2 * Math.PI; const g = radius(t, rr) - G * 0.5 * step; return `${q ? 'L' : 'M'}${g * Math.cos(t)},${g * Math.sin(t)}` }).join('') + 'Z'} className={on ? 'ring on' : 'ring'} />
                : <circle r={Math.max(2, rr - G * 0.5 * step)} className={on ? 'ring on' : 'ring'} />}
            {items}
          </g>
        )
      })}
      <circle r={chart.hole ? start - G * 0.05 : G * 0.25} fill="none" stroke="var(--azul)" strokeWidth={1.5} strokeDasharray={chart.hole ? '3 3' : undefined} />
    </svg>
  )
}

/** Puntos sobre una cadeneta (hoja, pétalo, luna, nube): arriba un lado, abajo el otro, y capas de las vueltas siguientes. */
function ChainRoundChart({ chart, active, onSelect }) {
  const G = 26
  const cw = G * 0.5
  const n = chart.chain
  const sts = (e) => (typeof e === 'string' ? [e] : e.sts)
  const hOf = (e) => Math.max(...sts(e).map((st) => ST_LEN[st] || 0.3)) * G
  const maxA = Math.max(G * 0.3, ...chart.sideA.map(hOf))
  const bottom = chart.mirror ? chart.sideA : chart.sideB
  const maxB = bottom ? Math.max(G * 0.3, ...bottom.map(hOf)) : 0
  const layers = chart.layers || []
  const layerH = (L) => Math.max(...L.entries.map(hOf)) + G * 0.12
  const upTotal = layers.filter((L) => L.side !== 'bottom').reduce((a, L) => a + layerH(L), 0)
  const downTotal = layers.filter((L) => L.side === 'both' || L.side === 'bottom').reduce((a, L) => a + layerH(L), 0)
  const W = (n + 3) * cw
  const top = maxA + upTotal + G * 0.6
  const bot = maxB + downTotal + G * 0.6
  const on0 = chart.rowIds[0] === active
  const items = []
  // Un punto (o varios abiertos en abanico) parado sobre la posición x, hacia arriba (dir -1) o abajo (dir 1).
  const put = (key, e, x, y0, dir, on) => {
    const list = sts(e)
    const k = list.length
    list.forEach((st, q) => {
      const len = (ST_LEN[st] || 0.3) * G
      const a = k > 1 ? ((q - (k - 1) / 2) * Math.min(26, 120 / (k - 1)) * Math.PI) / 180 : 0
      const dx = Math.sin(a) * dir * -1
      const dy = Math.cos(a) * dir
      if (st === 'pd') { items.push(<Symbol key={`${key}-${q}`} k="sl" x={x} y={y0 + dir * G * 0.15} size={G * 0.42} active={on} />); return }
      items.push(<Symbol key={`${key}-${q}`} k={ST_SYMBOL[st]} x={x + (dx * len) / 2} y={y0 + (dy * len) / 2} angle={dir > 0 ? 180 + (a * 180) / Math.PI : (a * 180) / Math.PI} size={len} active={on} />)
    })
  }
  for (let q = 0; q < n; q++) items.push(<Symbol key={`c${q}`} k="ch" x={(q + 1) * cw} y={0} angle={0} size={cw * 1.05} active={on0} />)
  chart.sideA.forEach((e, q) => put(`a${q}`, e, (q + 2) * cw, -G * 0.2, -1, on0))
  if (bottom) bottom.forEach((e, q) => put(`b${q}`, e, (q + 2) * cw, G * 0.2, 1, on0))
  const tx = n * cw
  const tip = (chart.tip || []).filter((t) => t !== 'cad2')
  tip.forEach((st, q) => {
    const a = ((q - (tip.length - 1) / 2) * (tip.length > 2 ? 38 : 70) * Math.PI) / 180
    const len = ST_LEN[st] * G
    items.push(<Symbol key={`t${q}`} k={ST_SYMBOL[st]} x={tx + G * 0.15 + (len / 2) * Math.cos(a)} y={(len / 2) * Math.sin(a)} angle={(a * 180) / Math.PI + 90} size={len} active={on0} />)
  })
  if ((chart.tip || []).includes('cad2')) items.push(<Symbol key="tc" k="ch" x={tx + G * 0.55} y={0} angle={90} size={G * 0.42} active={on0} />)
  items.push(<Symbol key="sl" k="sl" x={cw * 0.2} y={0} size={G * 0.42} active={on0} />)
  // Capas: cada vuelta siguiente, repartida a lo largo de la pieza.
  let up = maxA + G * 0.3
  let down = maxB + G * 0.3
  const layerEls = layers.map((L, li) => {
    const id = chart.rowIds[li + 1]
    const on = id === active
    const h = layerH(L)
    const els = []
    const span = (n + 1) * cw
    const draw = (y0, dir, tag) => L.entries.forEach((e, q) => {
      const x = cw * 0.5 + ((q + 0.5) / L.entries.length) * span
      // Las puntas bajan: la capa sigue la forma de la pieza.
      const t = (q + 0.5) / L.entries.length
      const sag = (1 - Math.sin(Math.PI * t)) * (dir < 0 ? maxA : maxB) * 0.7
      const before = items.length
      put(`${tag}${li}-${q}`, e, x, y0 + dir * -sag, dir, on)
      els.push(...items.splice(before))
    })
    if (L.side !== 'bottom') draw(-up, -1, 'u')
    if (L.side === 'both' || L.side === 'bottom') draw(down, 1, 'd')
    if (L.side !== 'bottom') up += h
    if (L.side === 'both' || L.side === 'bottom') down += h
    return <g key={`l${li}`} className="chart-row" data-row={id} onClick={() => onSelect?.(id)}>{els}</g>
  })
  return (
    <svg viewBox={`${-G} ${-top} ${W + 2 * G} ${top + bot}`} className="chart" role="img" aria-label="Diagrama sobre cadeneta">
      <g className="chart-row" data-row={chart.rowIds[0]} onClick={() => onSelect?.(chart.rowIds[0])}>{items}</g>
      {layerEls}
    </svg>
  )
}

const CHARTS = { chainround: ChainRoundChart, granny: GrannyChart, radial: RadialChart, square: SquareChart, oval: OvalChart, rows: RowsChart, star: StarChart, profile: ProfileChart, pixel: PixelChart, mosaic: MosaicChart }

export default function Chart({ chart, active, onSelect }) {
  const C = CHARTS[chart?.type]
  if (!C) return null
  return <C chart={chart} active={active} onSelect={onSelect} />
}
