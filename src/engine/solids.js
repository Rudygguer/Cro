// Figuras 3D (amigurumi) a partir de su silueta.
// Una silueta es una lista de puntos [r, z] desde donde empiezas a tejer
// hasta donde terminas; r es el radio en cm en esa altura.
import { perCm, yarnMeters } from './gauge.js'
import { roundsFromCounts, smoothCounts, fmt } from './builder.js'

const N = 600

/** Muestrea una curva paramétrica t∈[0,1] → [r, z]. */
export function sample(fn, n = N) {
  const pts = []
  for (let i = 0; i <= n; i++) pts.push(fn(i / n))
  return pts
}

/** Une varios tramos de silueta; marca dónde hay un borde (esquina). */
export function joinProfile(parts) {
  const pts = []
  const corners = []
  let len = 0
  for (const part of parts) {
    if (part.corner && pts.length) corners.push(len)
    for (let i = 0; i < part.points.length; i++) {
      const p = part.points[i]
      if (pts.length) {
        const q = pts[pts.length - 1]
        const d = Math.hypot(p[0] - q[0], p[1] - q[1])
        if (d === 0) continue
        len += d
      }
      pts.push(p)
    }
  }
  return { pts, corners }
}

const line = (a, b) => ({ points: sample((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], 60) })

/** Radio en una distancia s (medida sobre la silueta). */
function radiusAt(pts, cum, s) {
  if (s <= 0) return pts[0][0]
  for (let i = 1; i < pts.length; i++) {
    if (cum[i] >= s) {
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
      return pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t
    }
  }
  return pts[pts.length - 1][0]
}

/**
 * Calcula los puntos de cada vuelta para una silueta.
 * closedEnd: la pieza termina cerrada (se cierra con la aguja lanera).
 */
export function countsForProfile(profile, gauge, { start = 6, quantum = 6, closedEnd = true } = {}) {
  const { st, row } = perCm(gauge)
  const { pts, corners } = profile
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const L = cum[cum.length - 1]
  const R = Math.max(closedEnd ? 3 : 2, Math.round(L * row))
  const rounds = closedEnd ? R - 1 : R
  const targets = []
  for (let i = 1; i <= rounds; i++) targets.push(2 * Math.PI * radiusAt(pts, cum, (i * L) / R) * st)
  if (closedEnd) targets[targets.length - 1] = start
  const counts = smoothCounts(targets, { start, quantum, min: start })

  // Vuelta que va justo después de cada esquina: se teje por la hebra de atrás.
  const bloRows = new Set()
  for (const c of corners) {
    const i = Math.round((c * R) / L) // vueltas completas antes de la esquina
    if (i >= 1 && i < counts.length) bloRows.add(i)
  }
  return { counts, bloRows }
}

function countsArcLength(profile) {
  let L = 0
  const p = profile.pts
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
  return L
}

/** Medidas reales aproximadas a partir de los conteos. */
export function measure(counts, gauge) {
  const { st, row } = perCm(gauge)
  const h = 1 / row
  let height = 0
  let prevR = 0
  for (const c of counts) {
    const r = c / (2 * Math.PI * st)
    const dr = Math.abs(r - prevR)
    height += dr >= h ? h * 0.25 : Math.sqrt(h * h - dr * dr)
    prevR = r
  }
  const width = Math.max(...counts) / (Math.PI * st)
  return { width, height }
}

/** Arma el patrón completo de una pieza 3D. */
export function solidPattern({ title, profile, gauge, start = 6, quantum = 6, closedEnd = true, head = false, intro, extraNotes }) {
  const { counts, bloRows } = countsForProfile(profile, gauge, { start, quantum, closedEnd })
  const max = Math.max(...counts)
  const notes = {}
  const addNote = (i, n) => { (notes[i] = notes[i] || []).push(n) }

  if (head) {
    const plateau = counts.map((c, i) => (c === max ? i : -1)).filter((i) => i >= 0)
    const mid = plateau[Math.floor(plateau.length / 2)] ?? Math.floor(counts.length / 2)
    const gap = Math.max(4, Math.round(max / 6))
    addNote(mid, `Ojos: coloca los ojos de seguridad entre la V${mid} y la V${mid + 1}, con unos ${gap} puntos de separación entre ellos. Hazlo antes de rellenar.`)
  }
  if (closedEnd) {
    const lastMax = counts.lastIndexOf(max)
    let stuff = counts.findIndex((c, i) => i > lastMax && c <= max * 0.6)
    if (stuff < 0) stuff = counts.length - 1
    addNote(stuff, 'Relleno: empieza a rellenar la pieza ahora y sigue rellenando a medida que cierras.')
  }
  if (extraNotes) for (const [i, n] of extraNotes(counts)) addNote(i, n)

  const rows = roundsFromCounts(counts, { bloRows, notes })
  const last = counts[counts.length - 1]
  const outro = closedEnd
    ? `Cierre: corta la hebra dejando unos 15 cm. Pásala con la aguja lanera por la hebra delantera de los ${last} puntos que quedan, tira para cerrar el agujero y esconde la hebra dentro de la pieza.`
    : 'Final: haz 1 punto deslizado, corta la hebra dejando unos 30 cm y úsala para coser la pieza.'
  const size = measure(counts, gauge)
  // La altura se toma de la silueta (las vueltas siguen su largo), ajustada si hubo que alargarla.
  const zs = profile.pts.map((p) => p[1])
  const zSpan = Math.max(...zs) - Math.min(...zs)
  const target = Math.round(countsArcLength(profile) * perCm(gauge).row)
  size.height = Math.max(size.height, zSpan * Math.max(1, (counts.length + (closedEnd ? 1 : 0)) / Math.max(1, target)))
  const total = counts.reduce((a, b) => a + b, 0)
  return {
    title,
    sections: [{ id: 's1', title: 'Instrucciones', intro, rows, outro }],
    chart: { type: 'profile', counts, rowIds: rows.map((r) => r.id), blo: [...bloRows] },
    size: `Medida aproximada: ${fmt(size.width)} cm de ancho × ${fmt(size.height)} cm de alto.`,
    meters: yarnMeters(total, gauge),
    stuffing: closedEnd,
  }
}

// ---------- Siluetas ----------

const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

export const profiles = {
  /** Manzana: redonda, un poco más ancha arriba, con un hoyito arriba y otro abajo. */
  apple(d) {
    const a = d / 2
    return joinProfile([{ points: sample((t) => {
      const th = Math.PI * t
      const c = Math.cos(th)
      const dent = (1 - Math.sin(th)) ** 3 * (c > 0 ? 0.14 : -0.26) * a
      return [a * Math.sin(th) * (1 - 0.08 * c), -0.92 * a * c + dent]
    }) }])
  },
  /** Pera: ancha abajo, cuello estrecho y punta redondeada. */
  pear(w, h) {
    const a = w / 2
    const b = h / 2
    return joinProfile([{ points: sample((t) => {
      const th = Math.PI * t
      const u = (1 - Math.cos(th)) / 2
      const k = 1 - 0.38 * smooth((u - 0.3) / 0.45)
      return [a * Math.sin(th) * k, -b * Math.cos(th)]
    }) }])
  },
  sphere(d) {
    const a = d / 2
    return joinProfile([{ points: sample((t) => [a * Math.sin(Math.PI * t), -a * Math.cos(Math.PI * t)]) }])
  },
  ellipsoid(w, h, egg = 0) {
    const a = w / 2
    const b = h / 2
    return joinProfile([
      { points: sample((t) => {
        const th = Math.PI * t
        return [a * Math.sin(th) * (1 + egg * Math.cos(th)) / (1 + egg * 0.4), -b * Math.cos(th)]
      }) },
    ])
  },
  /** Tubo con inicio y final configurables. */
  tube(d, length, startKind, endKind) {
    const a = d / 2
    const parts = []
    let z = 0
    if (startKind === 'redondeado') {
      parts.push({ points: sample((t) => [a * Math.sin((Math.PI / 2) * t), a - a * Math.cos((Math.PI / 2) * t)]) })
      z = a
    } else {
      parts.push(line([0, 0], [a, 0]))
    }
    const endZ = Math.max(z, length - (endKind === 'redondeado' ? a : 0))
    parts.push({ ...line([a, z], [a, endZ]), corner: startKind !== 'redondeado' })
    if (endKind === 'redondeado') {
      parts.push({ points: sample((t) => [a * Math.cos((Math.PI / 2) * t), endZ + a * Math.sin((Math.PI / 2) * t)]) })
    } else if (endKind === 'plano') {
      parts.push({ ...line([a, endZ], [0, endZ]), corner: true })
    }
    return joinProfile(parts)
  },
  cone(d, h, endKind) {
    const a = d / 2
    const parts = [line([0, 0], [a, h])]
    if (endKind === 'plano') parts.push({ ...line([a, h], [0, h]), corner: true })
    return joinProfile(parts)
  },
  /** Casquete esférico: diámetro de la boca y profundidad. */
  dome(d, depth) {
    const a = d / 2
    const h = Math.max(0.2, depth)
    const Rs = (a * a + h * h) / (2 * h)
    const alpha = Math.acos(Math.max(-1, Math.min(1, (Rs - h) / Rs)))
    return joinProfile([{ points: sample((t) => [Rs * Math.sin(alpha * t), Rs - Rs * Math.cos(alpha * t)]) }])
  },
  /** Gota: empieza en la punta y termina redondeada. */
  drop(w, h) {
    const raw = sample((t) => {
      const u = Math.PI * t
      return [Math.sin(u) * Math.sin(u / 2), -Math.cos(u)]
    })
    const maxR = Math.max(...raw.map((p) => p[0]))
    return joinProfile([{ points: raw.map(([r, z]) => [(r / maxR) * (w / 2), (z + 1) * (h / 2)]) }])
  },
  /** Cuerpo de amigurumi: base plana ancha que se estrecha hacia arriba. */
  body(bottom, top, h, endKind) {
    const rb = bottom / 2
    const rt = top / 2
    const parts = [line([0, 0], [rb, 0])]
    parts.push({ corner: true, points: sample((t) => [rt + (rb - rt) * Math.cos((Math.PI / 2) * t), h * t]) })
    if (endKind === 'plano') parts.push({ ...line([rt, h], [0, h]), corner: true })
    else if (endKind === 'redondeado') parts.push({ points: sample((t) => [rt * Math.cos((Math.PI / 2) * t), h + rt * Math.sin((Math.PI / 2) * t)]) })
    return joinProfile(parts)
  },
}
