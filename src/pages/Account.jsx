import { useState } from 'react'
import { useCloud, sendLoginLink, signOut, sync } from '../cloud.js'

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

export default function Account({ linkError }) {
  const cloud = useCloud()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(linkError || '')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await sendLoginLink(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (!cloud.ready) return <div className="page"><p className="hint">Cargando…</p></div>

  if (cloud.user) {
    return (
      <div className="page account">
        <h1>Mi cuenta</h1>
        <section className="panel">
          <p>Entraste como <strong>{cloud.user.email}</strong>.</p>
          <p>Tus patrones se guardan en la nube y aparecen en todos los aparatos donde entres con este correo.</p>
          <p className="hint"><CloudStatus cloud={cloud} /></p>
          <div className="counter-actions">
            <button className="btn ghost" onClick={sync}>Sincronizar ahora</button>
            <button className="btn ghost danger-btn" onClick={signOut}>Cerrar sesión</button>
          </div>
          <p className="hint">Si cierras sesión, los patrones se quedan en este aparato, pero los cambios ya no se sincronizan.</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page account">
      <h1>Guarda tus patrones en la nube</h1>
      <section className="panel">
        {sent ? (
          <>
            <h2>📬 Revisa tu correo</h2>
            <p>Te mandamos un enlace a <strong>{email}</strong>. Ábrelo <strong>en este aparato</strong> y entrarás automáticamente.</p>
            <p className="hint">Si no llega en unos minutos, revisa la carpeta de spam o correo no deseado.</p>
            <button className="btn ghost" onClick={() => setSent(false)}>Usar otro correo</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <p>Entra con tu correo para ver tus patrones en el celular y en la computadora. No necesitas contraseña: te llega un enlace para entrar.</p>
            <label className="field">
              <span>Tu correo</span>
              <input type="email" required autoComplete="email" inputMode="email" placeholder="tucorreo@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            {error && <p className="error">{error}</p>}
            <div className="counter-actions">
              <button className="btn big" disabled={busy}>{busy ? 'Enviando…' : 'Enviarme el enlace'}</button>
            </div>
          </form>
        )}
      </section>
      <p className="hint">Los patrones que ya tienes en este aparato se subirán a tu cuenta al entrar.</p>
    </div>
  )
}
