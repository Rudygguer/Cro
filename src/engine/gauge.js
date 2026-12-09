// Grosores de hilo y su tensión típica para amigurumi (punto bajo apretado).
// stitches/rows = puntos y vueltas que caben en 10 cm.
export const YARNS = [
  { id: 'fino', name: 'Hilo fino', hook: 'aguja de 2 a 2,5 mm', stitches: 30, rows: 32 },
  { id: 'mediano', name: 'Hilo mediano', hook: 'aguja de 3 a 3,5 mm', stitches: 24, rows: 26 },
  { id: 'semigrueso', name: 'Hilo semigrueso', hook: 'aguja de 4 a 4,5 mm', stitches: 19, rows: 21 },
  { id: 'grueso', name: 'Hilo grueso', hook: 'aguja de 5 a 6 mm', stitches: 15, rows: 16 },
  { id: 'peluche', name: 'Hilo peluche o chenille', hook: 'aguja de 6 a 8 mm', stitches: 10, rows: 11 },
]

export const DEFAULT_GAUGE = { yarn: 'mediano', stitches: 24, rows: 26 }

export function yarnById(id) {
  return YARNS.find((y) => y.id === id)
}

/** Devuelve la tensión en puntos y vueltas por cm. */
export function perCm(gauge) {
  const g = gauge || DEFAULT_GAUGE
  return { st: g.stitches / 10, row: g.rows / 10 }
}

export function describeGauge(gauge) {
  const y = yarnById(gauge.yarn)
  const base = `${gauge.stitches} puntos y ${gauge.rows} vueltas en 10 cm`
  return y ? `${y.name} con ${y.hook} (${base})` : `Tu muestra: ${base}`
}

/** Metros de hilo aproximados para un total de puntos bajos. */
export function yarnMeters(totalStitches, gauge) {
  const { st } = perCm(gauge)
  // Un punto bajo gasta unas 4 veces su ancho en hilo.
  const cm = totalStitches * (4 / st)
  return Math.max(1, Math.ceil(cm / 100))
}
