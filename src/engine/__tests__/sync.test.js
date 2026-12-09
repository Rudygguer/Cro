import { describe, it, expect } from 'vitest'
import { plan } from '../../syncPlan.js'

const P = (id, time) => ({ id, updatedAt: time, name: id })
const R = (id, time, deleted = false) => ({ id, updated_at: time, deleted, data: P(id, time) })

describe('plan de sincronización', () => {
  it('sube lo que solo está aquí y baja lo que solo está en la nube', () => {
    const r = plan({ patterns: [P('a', '2026-01-01')], deleted: {} }, [R('b', '2026-01-02')])
    expect(r.toPush.map((x) => x.id)).toEqual(['a'])
    expect(r.upserts.map((x) => x.id)).toEqual(['b'])
  })
  it('gana el cambio más reciente', () => {
    const r = plan({ patterns: [P('a', '2026-01-05'), P('b', '2026-01-01')], deleted: {} }, [R('a', '2026-01-02'), R('b', '2026-01-03')])
    expect(r.toPush.map((x) => x.id)).toEqual(['a'])
    expect(r.upserts.map((x) => x.id)).toEqual(['b'])
  })
  it('borrar aquí lo borra en la nube', () => {
    const r = plan({ patterns: [], deleted: { a: '2026-01-05' } }, [R('a', '2026-01-02')])
    expect(r.toPush).toEqual([expect.objectContaining({ id: 'a', deleted: true })])
    expect(r.pushedDeletes).toEqual(['a'])
  })
  it('borrado en otro aparato lo quita aquí', () => {
    const r = plan({ patterns: [P('a', '2026-01-01')], deleted: {} }, [R('a', '2026-01-03', true)])
    expect(r.removals).toEqual(['a'])
  })
  it('si lo editaste después de que lo borraron en otro aparato, se conserva', () => {
    const r = plan({ patterns: [P('a', '2026-01-09')], deleted: {} }, [R('a', '2026-01-03', true)])
    expect(r.toPush).toEqual([expect.objectContaining({ id: 'a', deleted: false })])
  })
  it('no hace nada si todo está igual', () => {
    const r = plan({ patterns: [P('a', '2026-01-01')], deleted: {} }, [R('a', '2026-01-01')])
    expect(r).toEqual({ upserts: [], removals: [], toPush: [], pushedDeletes: [] })
  })
})
