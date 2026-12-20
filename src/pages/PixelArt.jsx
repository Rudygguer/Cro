import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import GaugePicker from '../components/GaugePicker.jsx'
import PatternView from '../components/PatternView.jsx'
import ImageImport from '../components/ImageImport.jsx'
import FigureGenerator from '../components/FigureGenerator.jsx'
import { generate } from '../engine/shapes.js'
import { perCm } from '../engine/gauge.js'
import { fmt } from '../engine/builder.js'
import {
  YARN_COLORS, TECHNIQUES, EXAMPLES, MAX_SIDE, MAX_COLORS,
  colorById, colorNames, encodeCells, decodeCells, exampleDraft, PIXEL_DEFAULT,
} from '../engine/pixel.js'
import { createPattern, updatePattern, usePattern, useSettings, updateSettings } from '../store.js'

const DRAFT_KEY = 'crochet.pixel.borrador.v1'

function toDraft(p) {
  const w = Number(p.w)
  const h = Number(p.h)
  return { w, h, cells: decodeCells(p.cells || '', w * h), colors: [...p.colors], technique: p.technique || 'tapestry', name: p.name || 'Mi dibujo' }
}
const toParams = (d) => ({ w: d.w, h: d.h, cells: encodeCells(d.cells), colors: d.colors, technique: d.technique, name: d.name })

function loadDraft() {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_KEY))
    if (raw?.w && raw?.h && raw?.colors) return toDraft(raw)
  } catch { /* borrador dañado: empezar de cero */ }
  return toDraft(PIXEL_DEFAULT)
}

/** Relleno (balde): pinta la zona del mismo color. */
function flood(cells, w, h, x, y, color) {
  const out = cells.slice()
  const from = out[y * w + x]
  if (from === color) return out
  const stack = [[x, y]]
  while (stack.length) {
    const [cx, cy] = stack.pop()
    if (cx < 0 || cy < 0 || cx >= w || cy >= h || out[cy * w + cx] !== from) continue
    out[cy * w + cx] = color
    stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1])
  }
  return out
}

function resize(d, w, h) {
  const cells = new Array(w * h).fill(0)
  for (let y = 0; y < Math.min(h, d.h); y++) for (let x = 0; x < Math.min(w, d.w); x++) cells[y * w + x] = d.cells[y * d.w + x]
  return { ...d, w, h, cells }
}

function Editor({ draft, setDraft, color, tool, pushUndo, zoom }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const [width, setWidth] = useState(320)
  const drawing = useRef(false)
  const { w, h, cells, colors } = draft
  // Todo el dibujo cabe en la pantalla (ancho y alto); el zoom lo agranda.
  const fit = Math.min(width / w, (window.innerHeight * 0.72) / h)
  const dpr = window.devicePixelRatio || 1
  const cell = Math.min(40, fit * zoom, 16000 / (Math.max(w, h) * dpr))

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  // El dibujo a un píxel por cuadrito; después se agranda sin borronear.
  const flat = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d')
    const img = ctx.createImageData(w, h)
    const rgb = colors.map((id) => [1, 3, 5].map((k) => parseInt(colorById(id).hex.slice(k, k + 2), 16)))
    for (let i = 0; i < w * h; i++) {
      const c = rgb[cells[i]] || [255, 255, 255]
      img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
    return cv
  }, [w, h, cells, colors])

  useEffect(() => {
    const cv = canvas.current
    const W = Math.max(1, Math.round(w * cell))
    const H = Math.max(1, Math.round(h * cell))
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    cv.style.width = `${W}px`
    cv.style.height = `${H}px`
    const ctx = cv.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(flat, 0, 0, cv.width, cv.height)
    ctx.scale(dpr, dpr)
    const lines = (stepCells, style, lw) => {
      ctx.strokeStyle = style
      ctx.lineWidth = lw
      ctx.beginPath()
      for (let x = stepCells; x < w; x += stepCells) { ctx.moveTo(x * cell, 0); ctx.lineTo(x * cell, H) }
      for (let y = stepCells; y < h; y += stepCells) { ctx.moveTo(0, (h - y) * cell); ctx.lineTo(W, (h - y) * cell) }
      ctx.stroke()
    }
    if (cell >= 6) lines(1, 'rgba(0,0,0,.15)', 1 / dpr)
    // Líneas guía cada 10 cuadritos (o cada 50 / 100 si el dibujo es enorme y se ve chiquito).
    const guide = cell * 10 >= 8 ? 10 : cell * 50 >= 8 ? 50 : 100
    lines(guide, 'rgba(31,78,137,.55)', 1)
  }, [w, h, flat, cell, dpr])

  const at = (e) => {
    const r = canvas.current.getBoundingClientRect()
    const x = Math.floor(((e.clientX - r.left) / r.width) * w)
    const y = Math.floor(((e.clientY - r.top) / r.height) * h)
    return x >= 0 && y >= 0 && x < w && y < h ? [x, y] : null
  }
  // Un trazo se pinta directo en el lienzo y se guarda al soltar (rápido aunque el dibujo sea enorme).
  const stroke = useRef(null) // { cells, last: [x, y] }
  const dot = (x, y, c) => {
    const st = stroke.current
    st.cells[y * w + x] = c
    const ctx = canvas.current.getContext('2d')
    ctx.fillStyle = colorById(colors[c]).hex
    ctx.fillRect(x * cell, y * cell, Math.max(cell, 1 / dpr), Math.max(cell, 1 / dpr))
  }
  const paintTo = (e) => {
    const p = at(e)
    if (!p || !stroke.current) return
    const c = tool === 'borrar' ? 0 : color
    const [x1, y1] = p
    const [x0, y0] = stroke.current.last || p
    // Unir con el punto anterior para que el trazo no quede cortado.
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let k = 0; k <= n; k++) dot(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), c)
    stroke.current.last = p
  }
  const endStroke = () => {
    drawing.current = false
    if (!stroke.current) return
    const cells2 = stroke.current.cells
    stroke.current = null
    setDraft((d) => ({ ...d, cells: cells2 }))
  }
  const onDown = (e) => {
    if (tool === 'mover') return
    const p = at(e)
    if (!p) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pushUndo()
    if (tool === 'balde') {
      setDraft((d) => ({ ...d, cells: flood(d.cells, d.w, d.h, p[0], p[1], color) }))
      return
    }
    drawing.current = true
    stroke.current = { cells: cells.slice(), last: null }
    paintTo(e)
  }

  return (
    <div className="pixel-editor" ref={wrap}>
      <canvas
        ref={canvas}
        style={{ touchAction: tool === 'mover' ? 'auto' : 'none', cursor: tool === 'mover' ? 'grab' : 'crosshair' }}
        onPointerDown={onDown}
        onPointerMove={(e) => { if (drawing.current) paintTo(e) }}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
      />
    </div>
  )
}

export default function PixelArt({ query }) {
  const settings = useSettings()
  const editId = query?.get('desde')
  const editing = usePattern(editId)
  const [draft, setDraft] = useState(() => (editing ? toDraft(editing.params) : loadDraft()))
  const [color, setColor] = useState(1)
  const [tool, setTool] = useState('lapiz')
  const [undo, setUndo] = useState([])
  const [gauge, setGauge] = useState(editing?.gauge || settings.gauge)
  const [img, setImg] = useState(null) // { image, url, n }
  const [importing, setImporting] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [size, setSize] = useState({ w: draft.w, h: draft.h })

  // El borrador se guarda un momento después del último cambio (los dibujos grandes pesan).
  useEffect(() => {
    if (editing) return
    const t = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(toParams(draft))) } catch { /* sin espacio: no pasa nada */ }
    }, 600)
    return () => clearTimeout(t)
  }, [draft, editing])

  // En dibujos grandes guardamos menos pasos para deshacer (cada paso es una copia del dibujo).
  const undoSteps = draft.w * draft.h > 200000 ? 5 : 30
  const pushUndo = () => setUndo((u) => [...u.slice(-(undoSteps - 1)), draft])
  const doUndo = () => {
    if (!undo.length) return
    setDraft(undo[undo.length - 1])
    setUndo(undo.slice(0, -1))
  }
  const replace = (d) => {
    pushUndo()
    setDraft(d)
    setSize({ w: d.w, h: d.h })
    setColor(Math.min(1, d.colors.length - 1))
  }

  // El patrón se recalcula sin trabar el dibujo mientras pintas.
  const lazy = useDeferredValue(draft)
  const params = useMemo(() => toParams(lazy), [lazy])
  const result = useMemo(() => generate('grafico', params, gauge), [params, gauge])
  const { st, row } = perCm(gauge)

  // ---------- Imagen ----------
  const useImage = (d) => {
    replace({ ...draft, ...d })
    setImporting(false)
    setZoom(1)
    setTimeout(() => document.querySelector('.pixel-editor')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }
  const useFigure = (d) => {
    replace({ ...draft, w: d.w, h: d.h, cells: d.cells, colors: d.colors, name: d.name || draft.name })
    setZoom(1)
    setTimeout(() => document.querySelector('.pixel-editor')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }
  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      if (img?.url) URL.revokeObjectURL(img.url)
      setImg({ image, url, n: (img?.n || 0) + 1 })
      setImporting(true)
      setTimeout(() => document.querySelector('.import')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    }
    image.src = url
    e.target.value = ''
  }

  // ---------- Colores ----------
  const addColor = (id) => {
    if (!id || draft.colors.includes(id) || draft.colors.length >= MAX_COLORS) return
    setDraft((d) => ({ ...d, colors: [...d.colors, id] }))
    setColor(draft.colors.length)
  }
  const changeColor = (i, id) => {
    if (!id || draft.colors.includes(id)) return
    setDraft((d) => ({ ...d, colors: d.colors.map((c, k) => (k === i ? id : c)) }))
  }
  const removeColor = (i) => {
    if (i === 0) return
    pushUndo()
    setDraft((d) => ({
      ...d,
      colors: d.colors.filter((_, k) => k !== i),
      cells: d.cells.map((v) => (v === i ? 0 : v > i ? v - 1 : v)),
    }))
    setColor(0)
  }

  const applySize = () => {
    const w = Math.max(2, Math.min(MAX_SIDE, Math.round(Number(size.w) || draft.w)))
    const h = Math.max(2, Math.min(MAX_SIDE, Math.round(Number(size.h) || draft.h)))
    setSize({ w, h })
    if (w !== draft.w || h !== draft.h) { pushUndo(); setDraft((d) => resize(d, w, h)) }
  }
  const clear = () => {
    if (!confirm('¿Borrar todo el dibujo?')) return
    pushUndo()
    setDraft((d) => ({ ...d, cells: new Array(d.w * d.h).fill(0) }))
  }

  const changeGauge = (g) => {
    setGauge(g)
    updateSettings({ gauge: g })
  }
  const save = () => {
    if (editing) {
      updatePattern(editing.id, { params, gauge, name: draft.name })
      location.hash = `#/patron/${editing.id}`
      return
    }
    const rec = createPattern({ name: draft.name || 'Pixel art', shapeId: 'grafico', params, gauge })
    location.hash = `#/patron/${rec.id}`
  }

  const names = colorNames(draft.colors)
  const real = draft.technique === 'c2c'
    ? `${fmt((draft.w * 3.6) / st)} × ${fmt((draft.h * 3.6) / st)} cm`
    : `${fmt(draft.w / st)} × ${fmt(draft.h / row)} cm`

  return (
    <div className="page pixel">
      <h1>Pixel art</h1>
      <p className="hint">
        Dibuja en la cuadrícula o sube una imagen. Cada cuadrito se teje en un color.
        Hay dos técnicas: <strong>tapestry</strong>, en filas de punto bajo llevando los colores escondidos dentro de los puntos,
        y <strong>C2C</strong> (esquina a esquina), con bloques de puntos altos tejidos en diagonal.
      </p>
      {editing && <p className="note">Estás editando “{editing.name}”. Al guardar se actualiza ese patrón.</p>}

      {img && importing && (
        <section className="panel import">
          <h2>Convertir una imagen</h2>
          <ImageImport
            key={img.n}
            image={img.image}
            url={img.url}
            technique={draft.technique}
            st={st}
            row={row}
            onUse={useImage}
            onCancel={() => setImporting(false)}
          />
        </section>
      )}

      <details className="panel figgen-panel">
        <summary><strong>✨ Generar una figura</strong> <span className="hint">Busca en la biblioteca, escribe un texto o pídele el dibujo a una IA.</span></summary>
        <FigureGenerator onUse={useFigure} />
      </details>

      <div className="pixel-layout">
      <section className="panel pixel-main">
        <div className="pixel-tools">
          <div className="seg" role="group" aria-label="Herramienta">
            {[['lapiz', '✏️ Lápiz'], ['balde', '🪣 Rellenar'], ['borrar', '🧽 Borrar'], ['mover', '✋ Mover']].map(([id, label]) => (
              <button key={id} type="button" className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>{label}</button>
            ))}
          </div>
          <button type="button" className="btn ghost" onClick={doUndo} disabled={!undo.length}>↶ Deshacer</button>
          <button type="button" className="btn ghost" onClick={clear}>Limpiar</button>
          <span className="seg" role="group" aria-label="Zoom">
            <button type="button" onClick={() => setZoom((z) => Math.max(1, z / 1.5))} disabled={zoom <= 1} aria-label="Alejar">−</button>
            <button type="button" onClick={() => setZoom(1)} className={zoom === 1 ? 'on' : ''}>Ajustar</button>
            <button type="button" onClick={() => setZoom((z) => Math.min(8, z * 1.5))} aria-label="Acercar">+</button>
          </span>
        </div>

        <div className="swatches">
          {draft.colors.map((id, i) => (
            <div key={id} className={`swatch${color === i ? ' on' : ''}`}>
              <button type="button" onClick={() => { setColor(i); if (tool === 'borrar') setTool('lapiz') }} aria-label={`Usar ${names[i]}`} title={colorById(id).hex}>
                <span className="dot" style={{ background: colorById(id).hex }} />
                <span>{i === 0 ? `Fondo: ${names[i]}` : names[i]}</span>
              </button>
              {color === i && (
                <span className="swatch-edit">
                  <input type="color" value={colorById(id).hex} onChange={(e) => changeColor(i, e.target.value)} aria-label="Elegir el tono exacto" />
                  <select value={colorById(id).custom ? '' : id} onChange={(e) => changeColor(i, e.target.value)} aria-label="Cambiar por un hilo de la lista">
                    {colorById(id).custom && <option value="">tono de la imagen</option>}
                    {YARN_COLORS.filter((c) => c.id === id || !draft.colors.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {i > 0 && <button type="button" className="x" onClick={() => removeColor(i)} aria-label="Quitar color">×</button>}
                </span>
              )}
            </div>
          ))}
          {draft.colors.length < MAX_COLORS && (
            <select className="add-color" value="" onChange={(e) => addColor(e.target.value)} aria-label="Agregar color">
              <option value="">+ Agregar color</option>
              {YARN_COLORS.filter((c) => !draft.colors.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
        </div>

        <Editor draft={draft} setDraft={setDraft} color={color} tool={tool} pushUndo={pushUndo} zoom={zoom} />
        <p className="hint">
          {draft.w} × {draft.h} cuadritos · medirá unos <strong>{real}</strong>. Las líneas azules son guías para contar.{zoom > 1 ? ' Usa ✋ Mover para desplazarte por el dibujo.' : ''}
        </p>
      </section>

      <aside className="pixel-side">
        <section className="panel">
          <strong>Convertir una imagen</strong>
          <p className="hint">Leo los colores reales de la imagen y empiezo con todo el detalle; después tú decides el tamaño, el detalle y los colores.</p>
          <div className="side-actions">
            <label className="btn file-btn">
              📷 Elegir imagen
              <input type="file" accept="image/*" onChange={onFile} hidden />
            </label>
            {img && !importing && <button type="button" className="btn ghost" onClick={() => setImporting(true)}>Ajustar la última imagen</button>}
          </div>
        </section>
        <section className="panel">
        <details className="pixel-more" open>
          <summary>Tamaño de la cuadrícula</summary>
          <div className="two">
            <label className="field"><span>Ancho (cuadritos)</span>
              <input type="number" inputMode="numeric" min="2" max={MAX_SIDE} value={size.w} onChange={(e) => setSize((s) => ({ ...s, w: e.target.value }))} onBlur={applySize} />
            </label>
            <label className="field"><span>Alto (cuadritos)</span>
              <input type="number" inputMode="numeric" min="2" max={MAX_SIDE} value={size.h} onChange={(e) => setSize((s) => ({ ...s, h: e.target.value }))} onBlur={applySize} />
            </label>
          </div>
          <p className="hint">Para que mida unos {fmt(Number(size.w) / st || 0)} cm de ancho en tapestry. Si achicas, se recorta por abajo y por la derecha.</p>
        </details>

        <details className="pixel-more">
          <summary>Empezar con un ejemplo</summary>
          <div className="seg wrap">
            {Object.entries(EXAMPLES).map(([id, ex]) => (
              <button key={id} type="button" onClick={() => replace({ ...draft, ...toDraft({ ...exampleDraft(id), technique: draft.technique, name: ex.name }) })}>{ex.name}</button>
            ))}
          </div>
        </details>
        </section>
      </aside>
      </div>

      <div className="gen-grid">
        <form className="panel" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="field-group">
            <legend>Cómo tejerlo</legend>
            {Object.entries(TECHNIQUES).map(([id, t]) => (
              <label key={id} className="switch">
                <input type="radio" name="tec" checked={draft.technique === id} onChange={() => setDraft((d) => ({ ...d, technique: id }))} />
                <span>{t.name}</span>
              </label>
            ))}
            <p className="hint">
              {draft.technique === 'c2c'
                ? 'C2C es rápido y los cuadritos quedan cuadrados. Ideal para mantas y cojines.'
                : 'Tapestry queda tupido y con detalle fino. Ideal para bolsos, estuches y tapetes.'}
            </p>
          </fieldset>
          <GaugePicker gauge={gauge} onChange={changeGauge} />
          <label className="field">
            <span>Nombre</span>
            <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
          </label>
        </form>

        <div className="panel result">
          {result.error ? (
            <p className="error">{result.error}</p>
          ) : (
            <>
              <div className="row-between">
                <h2>{result.pattern.title}</h2>
                <button className="btn" onClick={save}>{editing ? 'Guardar cambios' : 'Guardar en mis patrones'}</button>
              </div>
              <PatternView pattern={result.pattern} params={params} />
              <div className="sticky-save">
                <button className="btn big" onClick={save}>{editing ? 'Guardar cambios' : 'Guardar y empezar a tejer'}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
