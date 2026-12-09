import { useEffect, useSyncExternalStore } from 'react'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import Generator from './pages/Generator.jsx'
import MyPatterns from './pages/MyPatterns.jsx'
import PatternDetail from './pages/PatternDetail.jsx'
import Glossary from './pages/Glossary.jsx'
import Learn from './pages/Learn.jsx'
import Graphs from './pages/Graphs.jsx'
import Account from './pages/Account.jsx'
import { useCloud } from './cloud.js'
import { initialHash } from './initialHash.js'

// Rutas con "#" para que funcione en cualquier hosting estático.
const subscribe = (cb) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash || '#/')

// Al volver del enlace del correo, la dirección trae datos de la sesión o un error.
function linkResult(hash) {
  if (/access_token=/.test(hash)) return { ok: true }
  const m = /error_description=([^&]*)/.exec(hash)
  if (!m) return null
  const raw = decodeURIComponent(m[1].replace(/\+/g, ' '))
  return { error: /expired|invalid/i.test(raw) ? 'El enlace ya venció o ya se usó. Pide uno nuevo.' : raw }
}

let pendingLink = linkResult(initialHash)

function route(hash) {
  // Mensaje del enlace del correo: solo una vez, al abrir la página.
  const link = linkResult(hash) || pendingLink
  if (pendingLink && !linkResult(hash) && hash !== '#/' && hash !== '#/cuenta') pendingLink = null
  if (link?.ok) return { nav: 'cuenta', el: <Account /> }
  if (link?.error) return { nav: 'cuenta', el: <Account key="link" linkError={link.error} /> }
  const [path, qs] = hash.slice(1).split('?')
  const parts = path.split('/').filter(Boolean)
  const query = new URLSearchParams(qs || '')
  switch (parts[0]) {
    case undefined: return { nav: 'inicio', el: <Home /> }
    case 'crear': return parts[1]
      ? { nav: 'crear', el: <Generator key={hash} shapeId={parts[1]} query={query} /> }
      : { nav: 'crear', el: <Catalog /> }
    case 'patrones': return { nav: 'patrones', el: <MyPatterns /> }
    case 'patron': return { nav: 'patrones', el: <PatternDetail key={parts[1]} id={parts[1]} /> }
    case 'glosario': return { nav: 'glosario', el: <Glossary /> }
    case 'aprende': return { nav: 'aprende', el: <Learn /> }
    case 'graficos': return { nav: 'graficos', el: <Graphs /> }
    case 'cuenta': return { nav: 'cuenta', el: <Account /> }
    default: return { nav: '', el: <div className="page"><p>Página no encontrada. <a href="#/">Ir al inicio</a></p></div> }
  }
}

const NAV = [
  ['inicio', '#/', 'Inicio'],
  ['crear', '#/crear', 'Crear'],
  ['graficos', '#/graficos', 'Gráficos'],
  ['patrones', '#/patrones', 'Mis patrones'],
  ['glosario', '#/glosario', 'Glosario'],
]

export default function App() {
  const hash = useHash()
  const { nav, el } = route(hash)
  const cloud = useCloud()
  // Al entrar desde el enlace del correo, limpia la dirección.
  useEffect(() => {
    if (cloud.user && linkResult(hash)?.ok) window.location.replace('#/cuenta')
  }, [cloud.user, hash])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [hash])
  return (
    <>
      <header className="topbar">
        <a href="#/" className="brand">
          <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="24" fill="var(--vino)" />
            <path d="M14 26c10 6 26 6 36 0M12 36c12 7 28 7 40 0M22 12c-4 12-4 28 0 40M42 12c4 12 4 28 0 40" stroke="#fff" strokeWidth="2.5" fill="none" opacity=".85" />
          </svg>
          Crochet
        </a>
        <nav className="nav">
          {NAV.map(([id, href, label]) => (
            <a key={id} href={href} className={nav === id ? 'active' : ''}>{label}</a>
          ))}
        </nav>
        <a href="#/cuenta" className={`account-chip${nav === 'cuenta' ? ' active' : ''}${cloud.status === 'error' ? ' warn' : ''}`}>
          {cloud.user ? (cloud.status === 'syncing' ? '☁ Sincronizando…' : cloud.status === 'error' ? '☁ Sin sincronizar' : '☁ En la nube ✓') : 'Entrar'}
        </a>
      </header>
      <main>{el}</main>
    </>
  )
}
