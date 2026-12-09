import { useState } from 'react'
import { useCloud, connect, disconnect, sync, MIN_KEY } from '../cloud.js'

const timeAgo = (d) => {
  if (!d) return ''
  const s = Math.round((Date.now() - d.getTime()) / 1000)
  if (s < 60) return 'hace un momento'
  const m = Math.round(s / 60)
  return m < 60 ? `hace ${m} min` : `a las ${d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`
}

export function CloudStatus({ cloud }) {
  if (cloud.status === 'syncing') return <span>Sincronizando…</span>
  if (cloud.status === 'error') return <span className="err-text">No se pudo sincronizar: {cloud.error}</span>
  if (cloud.lastSync) return <span>Sincronizado {timeAgo(cloud.lastSync)} ✓</span>
  return null
}

export default function Account() {
  const cloud = useCloud()
  const [key, setKey] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await connect(key)
      setKey('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (cloud.key) {
    return (
      <div className="page account">
        <h1>Sincronización</h1>
        <section className="panel">
          <p><strong>☁ Sincronización activada en este aparato.</strong></p>
          {cloud.remoteCount !== null && (
            <p>Hay {cloud.remoteCount} patrón{cloud.remoteCount === 1 ? '' : 'es'} guardado{cloud.remoteCount === 1 ? '' : 's'} en la nube con tu clave.</p>
          )}
          <p className="hint"><CloudStatus cloud={cloud} /></p>
          <p className="hint">
            Para ver tus patrones en otro aparato, abre la página allí, entra a <strong>Sincronizar</strong> y escribe la misma clave.
          </p>
          <div className="counter-actions">
            <button className="btn ghost" onClick={sync}>Sincronizar ahora</button>
            <button className="btn ghost danger-btn" onClick={() => confirm('¿Dejar de sincronizar en este aparato? Tus patrones se quedan aquí y en la nube.') && disconnect()}>
              Dejar de sincronizar aquí
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="page account">
      <h1>Sincroniza tus aparatos</h1>
      <section className="panel">
        <form onSubmit={submit}>
          <p>
            Inventa una <strong>clave de sincronización</strong> y escríbela en cada aparato donde uses la página
            (celular, computadora…). Todos los aparatos con la misma clave comparten los mismos patrones.
          </p>
          <label className="field">
            <span>Tu clave (mínimo {MIN_KEY} caracteres)</span>
            <div className="key-row">
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                required
                minLength={MIN_KEY}
                placeholder="Por ejemplo: gato-azul-tejiendo-27"
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
              <button type="button" className="btn ghost" onClick={() => setShow((s) => !s)}>{show ? 'Ocultar' : 'Ver'}</button>
            </div>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn big" disabled={busy || key.trim().length < MIN_KEY}>{busy ? 'Conectando…' : 'Sincronizar este aparato'}</button>
        </form>
      </section>
      <section className="panel">
        <h2>Importante</h2>
        <ul className="steps">
          <li>Usa una clave larga y difícil de adivinar, y no la compartas: quien la tenga puede ver tus patrones.</li>
          <li><strong>Anótala en un lugar seguro.</strong> No hay forma de recuperarla: si la olvidas, tus patrones siguen en tus aparatos, pero tendrás que crear una clave nueva.</li>
          <li>Los patrones que ya tienes en este aparato se suben al conectar.</li>
          <li>Si escribes la clave con un error, se creará un espacio vacío nuevo. Revisa que en todos los aparatos sea exactamente igual (mayúsculas incluidas).</li>
        </ul>
      </section>
    </div>
  )
}
