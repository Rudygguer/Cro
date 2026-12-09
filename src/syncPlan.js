// Decide qué sincronizar entre el navegador y la nube. Gana el cambio más reciente.
const t = (iso) => new Date(iso).getTime() || 0

/**
 * Compara lo local con la nube y decide qué hacer con cada patrón.
 * Cada lado puede tener el patrón "vivo", "borrado" o no tenerlo.
 */
export function plan({ patterns, deleted }, rows) {
  const local = new Map()
  for (const p of patterns) local.set(p.id, { time: t(p.updatedAt), alive: true, data: p })
  for (const [id, when] of Object.entries(deleted)) if (!local.has(id)) local.set(id, { time: t(when), alive: false, when })
  const remote = new Map(rows.map((r) => [r.id, { time: t(r.updated_at), alive: !r.deleted, data: r.data }]))

  const upserts = []
  const removals = []
  const toPush = []
  const pushedDeletes = []
  for (const id of new Set([...local.keys(), ...remote.keys()])) {
    const L = local.get(id)
    const R = remote.get(id)
    if (!R) {
      if (L.alive) toPush.push({ id, data: L.data, updated_at: L.data.updatedAt, deleted: false })
      else pushedDeletes.push(id) // nunca llegó a la nube: no hay nada que borrar
    } else if (!L) {
      if (R.alive) upserts.push(R.data)
    } else if (L.time > R.time) {
      toPush.push(L.alive
        ? { id, data: L.data, updated_at: L.data.updatedAt, deleted: false }
        : { id, data: R.data, updated_at: L.when, deleted: true })
      if (!L.alive) pushedDeletes.push(id)
    } else if (R.time > L.time) {
      if (R.alive) upserts.push(R.data)
      else if (L.alive) removals.push(id)
      if (!L.alive) pushedDeletes.push(id)
    } else if (!L.alive && !R.alive) {
      pushedDeletes.push(id)
    }
  }
  return { upserts, removals, toPush, pushedDeletes }
}
