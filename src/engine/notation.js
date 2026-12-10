// Tokens de un punto dentro de una vuelta:
//   sc  = punto bajo (1 → 1)
//   inc = aumento (1 → 2)
//   dec = disminución (2 → 1)
//   sc3 = 3 puntos bajos en el mismo punto (1 → 3)
//   csc = punto bajo sobre una cadeneta nueva (0 → 1)
//   skip = punto que se deja sin tejer (1 → 0)
export const CONSUMES = { sc: 1, inc: 1, dec: 2, sc3: 1, csc: 0, skip: 1 }
export const PRODUCES = { sc: 1, inc: 2, dec: 1, sc3: 3, csc: 1, skip: 0 }

export const sumProduced = (tokens) => tokens.reduce((n, t) => n + PRODUCES[t.k], 0)
export const sumConsumed = (tokens) => tokens.reduce((n, t) => n + CONSUMES[t.k], 0)

export const tok = (k, extra) => ({ k, ...extra })
export const repeat = (k, n, extra) => Array.from({ length: Math.max(0, n) }, () => tok(k, extra))

/**
 * Reparte aumentos o disminuciones de forma pareja para pasar de `from`
 * puntos a `to` puntos. `shift` (0..1) desplaza dónde caen para que las
 * vueltas no formen esquinas.
 */
export function distribute(from, to, shift = 0) {
  if (to === from) return repeat('sc', from)
  if (to > from) {
    const d = to - from
    if (d > from) throw new Error(`No se puede pasar de ${from} a ${to} puntos en una vuelta`)
    return place(from, d, 'inc', shift)
  }
  const d = from - to
  if (2 * d > from) throw new Error(`No se puede pasar de ${from} a ${to} puntos en una vuelta`)
  return place(from - d, d, 'dec', shift)
}

function place(total, specials, kind, shift) {
  const tokens = repeat('sc', total)
  if (specials === 0) return tokens
  const step = total / specials
  // Con grupos pequeños no tiene sentido alternar el sitio de los aumentos.
  if (step < 4) shift = 0
  for (let i = 0; i < specials; i++) {
    let pos = Math.floor((i + 1) * step - 1 - shift * step)
    pos = ((pos % total) + total) % total
    while (tokens[pos].k !== 'sc') pos = (pos + 1) % total
    tokens[pos] = tok(kind)
  }
  return tokens
}

// ---------- Texto ----------

const SHORT = {
  sc: (n) => `${n} pb`,
  inc: (n) => (n === 1 ? 'aum' : `${n} aum`),
  dec: (n) => (n === 1 ? 'dism' : `${n} dism`),
  sc3: (n) => (n === 1 ? '3 pb en el mismo punto' : `3 pb en el mismo punto en cada uno de los ${n} siguientes`),
}

const LONG = {
  sc: (n) => (n === 1 ? '1 punto bajo' : `${n} puntos bajos`),
  inc: (n) => (n === 1 ? '1 aumento' : `${n} aumentos`),
  dec: (n) => (n === 1 ? '1 disminución' : `${n} disminuciones`),
  sc3: (n) => (n === 1 ? '3 puntos bajos en el mismo punto' : `3 puntos bajos en cada uno de los ${n} siguientes puntos`),
}

function rle(tokens) {
  const out = []
  for (const t of tokens) {
    const last = out[out.length - 1]
    if (last && last.k === t.k) last.n++
    else out.push({ k: t.k, n: 1 })
  }
  return out
}

const same = (a, b) => a.k === b.k

/** Busca la mejor forma de escribir la secuencia como prefijo + (unidad) xN + sufijo. */
export function compress(tokens) {
  const n = tokens.length
  let best = null
  for (let p = 1; p <= Math.floor(n / 2); p++) {
    for (let o = 0; o < p && o + 2 * p <= n; o++) {
      let k = 1
      while (o + (k + 1) * p <= n) {
        let ok = true
        for (let j = 0; j < p; j++) {
          if (!same(tokens[o + k * p + j], tokens[o + j])) { ok = false; break }
        }
        if (!ok) break
        k++
      }
      if (k < 2) continue
      const unit = tokens.slice(o, o + p)
      // Una unidad formada solo por el mismo punto no es una repetición útil.
      if (unit.every((t) => same(t, unit[0]))) continue
      const covered = k * p
      const endsSpecial = unit[unit.length - 1].k !== 'sc'
      const score = covered * 10 + (endsSpecial ? 3 : 0) - p * 0.01 - o * 0.001
      if (!best || score > best.score) best = { o, p, k, score }
    }
  }
  if (!best) return { prefix: tokens, unit: null, times: 0, suffix: [] }
  return {
    prefix: tokens.slice(0, best.o),
    unit: tokens.slice(best.o, best.o + best.p),
    times: best.k,
    suffix: tokens.slice(best.o + best.k * best.p),
  }
}

const joinShort = (tokens) => rle(tokens).map((g) => SHORT[g.k](g.n)).join(', ')

function joinLong(tokens) {
  const parts = rle(tokens).map((g) => LONG[g.k](g.n))
  if (parts.length <= 1) return parts.join('')
  return parts.slice(0, -1).join(', ') + ' y ' + parts[parts.length - 1]
}

/** Texto corto estilo patrón: "(3 pb, aum) x6 (36)". */
export function shortText(tokens) {
  const kinds = new Set(tokens.map((t) => t.k))
  const count = sumProduced(tokens)
  if (kinds.size === 1) {
    const k = tokens[0].k
    if (k === 'sc') return `1 pb en cada punto (${count})`
    if (k === 'inc') return `aum en cada punto (${count})`
    if (k === 'dec') return `dism en todos los puntos (${count})`
  }
  const c = compress(tokens)
  if (!c.unit) return `${joinShort(tokens)} (${count})`
  const parts = []
  if (c.prefix.length) parts.push(joinShort(c.prefix))
  parts.push(`(${joinShort(c.unit)}) x${c.times}`)
  if (c.suffix.length) parts.push(joinShort(c.suffix))
  return `${parts.join(', ')} (${count})`
}

/** Explicación para principiantes de la misma vuelta. */
export function longText(tokens) {
  const kinds = new Set(tokens.map((t) => t.k))
  const count = sumProduced(tokens)
  const end = ` Al terminar tendrás ${count} puntos.`
  if (kinds.size === 1) {
    const k = tokens[0].k
    if (k === 'sc') return `Haz 1 punto bajo en cada punto de la vuelta anterior.${end}`
    if (k === 'inc') return `Haz 1 aumento (2 puntos bajos) en cada punto.${end}`
    if (k === 'dec') return `Haz disminuciones hasta el final de la vuelta.${end}`
  }
  const c = compress(tokens)
  if (!c.unit) return `Haz ${joinLong(tokens)}.${end}`
  const parts = []
  if (c.prefix.length) parts.push(`Empieza con ${joinLong(c.prefix)}.`)
  parts.push(`${c.prefix.length ? 'Luego repite' : 'Repite'} ${c.times} veces: ${joinLong(c.unit)}.`)
  if (c.suffix.length) parts.push(`Termina con ${joinLong(c.suffix)}.`)
  return parts.join(' ') + end
}

/** Texto corto para una lista de tokens sin buscar repeticiones (tramos sueltos). */
export const plainShort = joinShort
export const plainLong = joinLong
