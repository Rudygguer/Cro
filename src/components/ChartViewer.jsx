import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Chart, { isBig, tileOf, TILE } from './Chart.jsx'

const MAX_ZOOM = 16

/**
 * Visor de diagrama: zoom, se mueve solo hasta la vuelta activa y muestra un
 * mapa chiquito cuando el diagrama no cabe entero.
 * zoom = 1 es "todo el diagrama a la vista".
 */
export default function ChartViewer({ chart, active, onSelect, compact = false, title }) {
  const scroller = useRef(null)
  const [box, setBox] = useState(null) // tamaño de la ventana y proporción del diagrama
  const [zoom, setZoom] = useState(null)
  const [view, setView] = useState(null) // parte visible, de 0 a 1
  const big = isBig(chart)

  // Mide la ventana y la proporción del diagrama.
  useLayoutEffect(() => {
    const sc = scroller.current
    const read = () => {
      const vb = sc.querySelector('svg')?.viewBox?.baseVal
      if (!vb || !vb.width) return
      setBox((b) => {
        const nb = { w: sc.clientWidth, h: sc.clientHeight, ratio: vb.width / vb.height }
        return b && b.w === nb.w && b.h === nb.h && b.ratio === nb.ratio ? b : nb
      })
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(sc)
    return () => ro.disconnect()
  }, [chart])

  const base = box ? Math.min(box.w, box.h * box.ratio) : 0 // ancho con todo a la vista
  const fitWidth = box ? Math.max(1, box.w / base) : 1
  const tileZoom = big && box ? Math.max(1, (box.w * chart.w) / TILE / base) : null

  // Zoom inicial: los diagramas altos llenan el ancho; los dibujos grandes muestran un cuadro.
  const z = zoom ?? (box ? Math.min(MAX_ZOOM, big ? tileZoom : fitWidth) : 1)

  // Mueve el diagrama hasta la vuelta activa.
  useLayoutEffect(() => {
    const sc = scroller.current
    if (!sc || !active || !box) return
    const el = sc.querySelector(`[data-row="${CSS.escape(active)}"]`)
    if (!el) return
    const r = el.getBoundingClientRect()
    const s = sc.getBoundingClientRect()
    let left = sc.scrollLeft + r.left - s.left - (s.width - r.width) / 2
    let top = sc.scrollTop + r.top - s.top - (s.height - r.height) / 2
    // Si la vuelta no cabe (una fila larga), muestra dónde empieza.
    const first = el.firstElementChild?.getBoundingClientRect()
    if (first && r.width > s.width) left = sc.scrollLeft + first.left - s.left - s.width / 2
    if (first && r.height > s.height) top = sc.scrollTop + first.top - s.top - s.height / 2
    sc.scrollTo({ top, left, behavior: 'smooth' })
  }, [active, z, box, chart])

  const measure = () => {
    const sc = scroller.current
    if (!sc) return
    const fits = sc.scrollHeight <= sc.clientHeight + 4 && sc.scrollWidth <= sc.clientWidth + 4
    setView(fits ? null : {
      x: sc.scrollLeft / sc.scrollWidth, y: sc.scrollTop / sc.scrollHeight,
      w: sc.clientWidth / sc.scrollWidth, h: sc.clientHeight / sc.scrollHeight,
    })
  }
  useEffect(measure, [z, box])

  const jump = (e) => {
    const sc = scroller.current
    const r = e.currentTarget.getBoundingClientRect()
    const fx = (e.clientX - r.left) / r.width
    const fy = (e.clientY - r.top) / r.height
    sc.scrollTo({ left: fx * sc.scrollWidth - sc.clientWidth / 2, top: fy * sc.scrollHeight - sc.clientHeight / 2, behavior: 'smooth' })
  }
  const near = (a, b) => b && Math.abs(a - b) < 0.02
  const tile = big && active ? tileOf(chart, active) : null

  return (
    <div className={`viewer${compact ? ' compact' : ''}`}>
      <div className="viewer-bar">
        <span className="viewer-title">{title}{tile && <> · cuadro <strong>{tile}</strong></>}</span>
        <span className="viewer-btns">
          <button type="button" onClick={() => setZoom(Math.max(1, z / 1.5))} disabled={z <= 1} aria-label="Alejar">−</button>
          <button type="button" onClick={() => setZoom(Math.min(MAX_ZOOM, z * 1.5))} disabled={z >= MAX_ZOOM} aria-label="Acercar">+</button>
          {big && <button type="button" className={near(z, tileZoom) ? 'on' : ''} onClick={() => setZoom(tileZoom)}>Cuadro</button>}
          {!big && fitWidth > 1.05 && <button type="button" className={near(z, fitWidth) ? 'on' : ''} onClick={() => setZoom(fitWidth)}>Ancho</button>}
          <button type="button" className={z === 1 ? 'on' : ''} onClick={() => setZoom(1)}>Todo</button>
        </span>
      </div>
      <div className="viewer-body">
        <div className="viewer-scroll" ref={scroller} onScroll={measure}>
          <div className="viewer-canvas" style={box ? { width: `${base * z}px` } : undefined}>
            <Chart chart={chart} active={active} onSelect={onSelect} />
          </div>
        </div>
        {view && (
          <div className="minimap" onClick={jump} style={box ? { aspectRatio: box.ratio } : undefined} aria-label="Mapa del diagrama completo">
            <Chart chart={chart} active={active} />
            <span className="minimap-view" style={{ left: `${view.x * 100}%`, top: `${view.y * 100}%`, width: `${view.w * 100}%`, height: `${view.h * 100}%` }} />
          </div>
        )}
      </div>
    </div>
  )
}
