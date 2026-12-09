import { useRef, useState } from 'react'
import ShapeIcon from '../components/ShapeIcon.jsx'
import { usePatterns, exportJson, importJson } from '../store.js'
import { shapeById } from '../engine/shapes.js'

export default function MyPatterns() {
  const patterns = usePatterns()
  const fileRef = useRef(null)
  const [msg, setMsg] = useState('')

  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `mis-patrones-crochet-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const upload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const n = importJson(await file.text())
      setMsg(n ? `Se agregaron ${n} patrones.` : 'Esos patrones ya estaban guardados.')
    } catch (err) {
      setMsg(err.message)
    }
    e.target.value = ''
  }

  return (
    <div className="page">
      <h1>Mis patrones</h1>
      {patterns.length === 0 ? (
        <div className="empty">
          <p>Todavía no tienes patrones guardados.</p>
          <a className="btn" href="#/crear">Crear el primero</a>
        </div>
      ) : (
        <ul className="list">
          {patterns.map((p) => {
            const shape = shapeById(p.shapeId)
            return (
              <li key={p.id}>
                <a href={`#/patron/${p.id}`} className="list-item">
                  <ShapeIcon name={shape?.icon} size={44} />
                  <span>
                    <strong>{p.name}</strong>
                    <small>{p.finished ? 'Terminado ✓' : `Vas por el paso ${p.progress.index + 1}`}</small>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      )}

      <section className="panel backup">
        <h2>Copia de seguridad</h2>
        <p className="hint">
          Por ahora tus patrones se guardan en este navegador. Para pasarlos a otro aparato, descarga la copia aquí y cárgala allá.
        </p>
        <div className="counter-actions">
          <button className="btn ghost" onClick={download} disabled={!patterns.length}>Descargar copia</button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>Cargar copia</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={upload} />
        </div>
        {msg && <p className="hint">{msg}</p>}
      </section>
    </div>
  )
}
