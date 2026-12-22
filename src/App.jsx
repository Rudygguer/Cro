import { useEffect, useRef, useSyncExternalStore } from 'react'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import Generator from './pages/Generator.jsx'
import MyPatterns from './pages/MyPatterns.jsx'
import PatternDetail from './pages/PatternDetail.jsx'
import Glossary from './pages/Glossary.jsx'
import Learn from './pages/Learn.jsx'
import PixelArt from './pages/PixelArt.jsx'
import Mosaic from './pages/Mosaic.jsx'
import Ropa from './pages/Ropa.jsx'
import Account from './pages/Account.jsx'
import { useCloud } from './cloud.js'

// Rutas con "#" para que funcione en cualquier hosting estático.
const subscribe = (cb) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash || '#/')

function route(hash) {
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
    case 'graficos': return { nav: 'graficos', el: <PixelArt key={hash} query={query} /> }
    case 'mosaico': return { nav: 'mosaico', el: <Mosaic key={hash} query={query} /> }
    case 'ropa': return { nav: 'ropa', el: <Ropa /> }
    case 'cuenta': return { nav: 'cuenta', el: <Account /> }
    default: return { nav: '', el: <div className="page"><p>Página no encontrada. <a href="#/">Ir al inicio</a></p></div> }
  }
}

const NAV = [
  ['inicio', '#/', 'Inicio'],
  ['crear', '#/crear', 'Crear'],
  ['graficos', '#/graficos', 'Pixel art'],
  ['mosaico', '#/mosaico', 'Mosaico'],
  ['ropa', '#/ropa', 'Ropa'],
  ['patrones', '#/patrones', 'Mis patrones'],
  ['glosario', '#/glosario', 'Glosario'],
]

export default function App() {
  const hash = useHash()
  const { nav, el } = route(hash)
  const cloud = useCloud()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [hash])
  // La pestaña Ropa tiene su propio fondo (gris carbón con dorado).
  useEffect(() => {
    document.documentElement.classList.toggle('tema-ropa', nav === 'ropa')
  }, [nav])
  // Alto de la barra de arriba, para que el diagrama fijo quede justo debajo.
  const bar = useRef(null)
  useEffect(() => {
    const set = () => document.documentElement.style.setProperty('--top-h', `${bar.current.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(bar.current)
    return () => ro.disconnect()
  }, [])
  return (
    <>
      <header className="topbar" ref={bar}>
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
          {cloud.key ? (cloud.status === 'syncing' ? '☁ Sincronizando…' : cloud.status === 'error' ? '☁ Sin sincronizar' : '☁ En la nube ✓') : 'Sincronizar'}
        </a>
      </header>
      <main>{el}</main>
    </>
  )
}
