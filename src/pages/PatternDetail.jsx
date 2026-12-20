import { useEffect, useMemo, useState } from 'react'
import PatternView, { ExplainToggle, Assembly, chartFor } from '../components/PatternView.jsx'
import ChartViewer from '../components/ChartViewer.jsx'
import { generate, shapeById } from '../engine/shapes.js'
import { usePattern, updatePattern, deletePattern, useSettings } from '../store.js'
import { describeGauge } from '../engine/gauge.js'

/** Lista plana de pasos (vueltas/filas) con su sección. */
function flatten(pattern) {
  const steps = []
  for (const sec of pattern.sections) for (const row of sec.rows) steps.push({ row, sec })
  return steps
}

export default function PatternDetail({ id }) {
  const rec = usePattern(id)
  const { explain } = useSettings()
  const [editing, setEditing] = useState(false)
  const [focus, setFocus] = useState(false) // modo tejer: contador a pantalla completa

  // En modo tejer: pantalla completa y que la pantalla no se apague.
  useEffect(() => {
    if (!focus) return
    let lock = null
    let off = false
    navigator.wakeLock?.request('screen').then((l) => { if (off) l.release(); else lock = l }).catch(() => {})
    document.documentElement.requestFullscreen?.().catch(() => {})
    document.body.classList.add('focus-on')
    const onKey = (e) => e.key === 'Escape' && setFocus(false)
    window.addEventListener('keydown', onKey)
    return () => {
      off = true
      lock?.release().catch(() => {})
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
      document.body.classList.remove('focus-on')
      window.removeEventListener('keydown', onKey)
    }
  }, [focus])
  // Si la persona sale de pantalla completa con el sistema, también sale del modo tejer.
  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement) setFocus(false) }
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])
  const result = useMemo(() => (rec ? generate(rec.shapeId, rec.params, rec.gauge) : null), [rec])

  if (!rec) return <div className="page"><p>No encontré este patrón. <a href="#/patrones">Ver mis patrones</a></p></div>
  if (result.error) return <div className="page"><p className="error">{result.error}</p></div>

  const pattern = result.pattern
  const steps = flatten(pattern)
  const prog = { index: 0, repeats: {}, stitches: 0, ...rec.progress }
  const index = Math.min(prog.index, steps.length - 1)
  const { row, sec } = steps[index]
  const piecesDone = prog.repeats[sec.id] || 0
  const finished = rec.finished

  const setProgress = (change, extra = {}) => updatePattern(id, { progress: { ...prog, ...change }, ...extra })

  const next = () => {
    const isLastOfSection = index === steps.length - 1 || steps[index + 1].sec.id !== sec.id
    if (isLastOfSection && sec.repeat && piecesDone + 1 < sec.repeat) {
      const first = steps.findIndex((s) => s.sec.id === sec.id)
      setProgress({ index: first, stitches: 0, repeats: { ...prog.repeats, [sec.id]: piecesDone + 1 } })
      return
    }
    if (index === steps.length - 1) {
      setProgress({ stitches: 0, repeats: sec.repeat ? { ...prog.repeats, [sec.id]: sec.repeat } : prog.repeats }, { finished: true })
      return
    }
    setProgress({ index: index + 1, stitches: 0, repeats: isLastOfSection && sec.repeat ? { ...prog.repeats, [sec.id]: sec.repeat } : prog.repeats })
  }
  const back = () => {
    if (finished) return updatePattern(id, { finished: false })
    if (index > 0) setProgress({ index: index - 1, stitches: 0 })
  }
  const restart = () => {
    if (confirm('¿Empezar este patrón desde el principio?')) setProgress({ index: 0, stitches: 0, repeats: {} }, { finished: false })
  }
  const remove = () => {
    if (confirm(`¿Borrar "${rec.name}"? No se puede deshacer.`)) {
      deletePattern(id)
      location.hash = '#/patrones'
    }
  }
  const doneIds = new Set(finished ? steps.map((s) => s.row.id) : steps.slice(0, index).map((s) => s.row.id))
  const shape = shapeById(rec.shapeId)

  return (
    <div className="page detail">
      <a className="back" href="#/patrones">← Mis patrones</a>
      <header className="row-between">
        {editing ? (
          <input className="title-input" autoFocus defaultValue={rec.name} onBlur={(e) => { updatePattern(id, { name: e.target.value.trim() || rec.name }); setEditing(false) }} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
        ) : (
          <h1 onClick={() => setEditing(true)} title="Toca para cambiar el nombre">{rec.name} <span className="edit">✎</span></h1>
        )}
      </header>
      <p className="hint">
        {shape?.name} · {describeGauge(rec.gauge)}
        {rec.shapeId === 'grafico' && <> · <a href={`#/graficos?desde=${rec.id}`}>Editar dibujo</a></>}
        {rec.shapeId === 'mosaico' && <> · <a href={`#/mosaico?desde=${rec.id}`}>Editar mosaico</a></>}
      </p>
      <div className="detail-tools no-print">
        {!finished && <button className="btn" onClick={() => setFocus(true)}>🧶 Modo tejer (pantalla completa)</button>}
        <button className="btn ghost" onClick={() => window.print()}>🖨 Imprimir o guardar PDF</button>
      </div>

      <section className={`counter${focus && !finished ? ' focus' : ''}`}>
        {focus && !finished && (
          <button className="focus-exit" aria-label="Salir del modo tejer" onClick={() => setFocus(false)}>✕ Salir</button>
        )}
        {finished ? (
          <div className="finished">
            <strong>¡Terminaste esta pieza! 🎉</strong>
            <Assembly pattern={pattern} />
            <div className="counter-actions">
              <button className="btn ghost" onClick={back}>Volver al último paso</button>
              <button className="btn" onClick={restart}>Tejer otra igual</button>
            </div>
          </div>
        ) : (
          <>
            <div className="counter-head">
              <span className="eyebrow">
                Paso {index + 1} de {steps.length}
                {sec.repeat ? ` · pieza ${piecesDone + 1} de ${sec.repeat}` : ''}
                {pattern.sections.length > 1 ? ` · ${sec.title}` : ''}
              </span>
              <ExplainToggle />
            </div>
            <div className={`now-wrap${chartFor(pattern, sec) ? ' with-chart' : ''}`}>
              <div className="now">
                <span className="big-label">{row.label}</span>
                <div>
                  <p className="now-text">{row.text}</p>
                  {explain && <p className="long">{row.long}</p>}
                  {row.notes.map((n) => <p key={n} className="note">{n}</p>)}
                </div>
              </div>
              {chartFor(pattern, sec) && (
                <ChartViewer key={sec.id} compact chart={chartFor(pattern, sec)} active={row.id} title={pattern.sections.length > 1 ? sec.title.replace(/ \((haz|repite).*\)$/, '') : 'Diagrama'} />
              )}
            </div>
            <div className="tally">
              <span>Puntos de esta vuelta:</span>
              <button aria-label="Restar un punto" onClick={() => setProgress({ stitches: Math.max(0, prog.stitches - 1) })}>−</button>
              <strong>{prog.stitches} / {row.count}</strong>
              <button aria-label="Sumar un punto" onClick={() => setProgress({ stitches: prog.stitches + 1 })}>+</button>
            </div>
            <div className="counter-actions">
              <button className="btn ghost" onClick={back} disabled={index === 0}>← Atrás</button>
              <button className="btn big" onClick={next}>Terminé {row.label} ✓</button>
            </div>
          </>
        )}
      </section>

      <label className="field notes">
        <span>Mis notas</span>
        <textarea rows={3} defaultValue={rec.notes} placeholder="Color del hilo, cambios que hiciste, para quién es…" onBlur={(e) => updatePattern(id, { notes: e.target.value })} />
      </label>

      <PatternView
        pattern={pattern}
        params={rec.params}
        active={finished ? null : row.id}
        doneIds={doneIds}
        onSelect={(rid) => {
          const i = steps.findIndex((s) => s.row.id === rid)
          if (i >= 0 && confirm(`¿Ir a ${steps[i].row.label}?`)) setProgress({ index: i, stitches: 0 }, { finished: false })
        }}
      />

      <div className="danger">
        <button className="btn ghost" onClick={restart}>Empezar de nuevo</button>
        <button className="btn ghost danger-btn" onClick={remove}>Borrar patrón</button>
      </div>
    </div>
  )
}
