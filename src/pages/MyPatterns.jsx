import { useRef, useState } from 'react'
import ShapeIcon from '../components/ShapeIcon.jsx'
import { usePatterns, exportJson, importJson } from '../store.js'
import { shapeById } from '../engine/shapes.js'
import { useCloud } from '../cloud.js'
import { CloudStatus } from './Account.jsx'

export default function MyPatterns() {
  const patterns = usePatterns()
  const fileRef = useRef(null)
  const [msg, setMsg] = useState('')
  const cloud = useCloud()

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
      {cloud.ready && (cloud.user ? (
        <p className="hint">☁ Guardados en la nube · <CloudStatus cloud={cloud} /></p>
      ) : (
        <p className="panel">Tus patrones están solo en este aparato. <a href="#/cuenta">Entra con tu correo</a> para verlos también en tus otros aparatos.</p>
      ))}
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
          Descarga un archivo con todos tus patrones para guardarlo por si acaso, o cárgalo para recuperarlos.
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
