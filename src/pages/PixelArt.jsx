import { useEffect, useMemo, useRef, useState } from 'react'
import GaugePicker from '../components/GaugePicker.jsx'
import PatternView from '../components/PatternView.jsx'
import { generate } from '../engine/shapes.js'
import { perCm } from '../engine/gauge.js'
import { fmt } from '../engine/builder.js'
import {
  YARN_COLORS, TECHNIQUES, EXAMPLES, MAX_SIDE, MAX_COLORS,
  colorById, encodeCells, decodeCells, exampleDraft, quantize, PIXEL_DEFAULT,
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

function Editor({ draft, setDraft, color, tool, pushUndo }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const [width, setWidth] = useState(320)
  const drawing = useRef(false)
  const { w, h, cells, colors } = draft
  const cell = Math.max(4, Math.min(30, Math.floor(width / w)))

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const cv = canvas.current
    const dpr = window.devicePixelRatio || 1
    cv.width = w * cell * dpr
    cv.height = h * cell * dpr
    cv.style.width = `${w * cell}px`
    cv.style.height = `${h * cell}px`
    const ctx = cv.getContext('2d')
    ctx.scale(dpr, dpr)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        ctx.fillStyle = colorById(colors[cells[y * w + x]] || 'blanco').hex
        ctx.fillRect(x * cell, y * cell, cell, cell)
      }
    }
    ctx.strokeStyle = 'rgba(0,0,0,.15)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = 0; x <= w; x++) { ctx.moveTo(x * cell + 0.5, 0); ctx.lineTo(x * cell + 0.5, h * cell) }
    for (let y = 0; y <= h; y++) { ctx.moveTo(0, y * cell + 0.5); ctx.lineTo(w * cell, y * cell + 0.5) }
    ctx.stroke()
    // Líneas guía cada 10 cuadritos.
    ctx.strokeStyle = 'rgba(31,78,137,.5)'
    ctx.beginPath()
    for (let x = 10; x < w; x += 10) { ctx.moveTo(x * cell + 0.5, 0); ctx.lineTo(x * cell + 0.5, h * cell) }
    for (let y = 10; y < h; y += 10) { ctx.moveTo(0, (h - y) * cell + 0.5); ctx.lineTo(w * cell, (h - y) * cell + 0.5) }
    ctx.stroke()
  }, [w, h, cells, colors, cell])

  const at = (e) => {
    const r = canvas.current.getBoundingClientRect()
    const x = Math.floor((e.clientX - r.left) / cell)
    const y = Math.floor((e.clientY - r.top) / cell)
    return x >= 0 && y >= 0 && x < w && y < h ? [x, y] : null
  }
  const paint = (e) => {
    const p = at(e)
    if (!p) return
    const [x, y] = p
    const c = tool === 'borrar' ? 0 : color
    if (tool === 'balde') setDraft((d) => ({ ...d, cells: flood(d.cells, d.w, d.h, x, y, c) }))
    else setDraft((d) => {
      if (d.cells[y * d.w + x] === c) return d
      const cells2 = d.cells.slice()
      cells2[y * d.w + x] = c
      return { ...d, cells: cells2 }
    })
  }

  return (
    <div className="pixel-editor" ref={wrap}>
      <canvas
        ref={canvas}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drawing.current = true; pushUndo(); paint(e) }}
        onPointerMove={(e) => { if (drawing.current && tool !== 'balde') paint(e) }}
        onPointerUp={() => { drawing.current = false }}
        onPointerCancel={() => { drawing.current = false }}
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
  const [img, setImg] = useState(null)
  const [imgOpts, setImgOpts] = useState({ colors: 4, white: true, width: 40 })
  const [size, setSize] = useState({ w: draft.w, h: draft.h })

  useEffect(() => {
    if (!editing) localStorage.setItem(DRAFT_KEY, JSON.stringify(toParams(draft)))
  }, [draft, editing])

  const pushUndo = () => setUndo((u) => [...u.slice(-29), draft])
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

  const params = useMemo(() => toParams(draft), [draft])
  const result = useMemo(() => generate('grafico', params, gauge), [params, gauge])
  const { st, row } = perCm(gauge)

  // ---------- Imagen ----------
  const ratio = draft.technique === 'c2c' ? 1 : row / st
  const convert = (image, opts) => {
    const w = Math.max(4, Math.min(MAX_SIDE, Math.round(opts.width)))
    const h = Math.max(4, Math.min(MAX_SIDE, Math.round((w * image.naturalHeight * ratio) / image.naturalWidth)))
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, w, h)
    const { cells, colors } = quantize(ctx.getImageData(0, 0, w, h).data, w, h, opts.colors, opts.white)
    replace({ ...draft, w, h, cells: decodeCells(cells, w * h), colors })
  }
  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      setImg(image)
      convert(image, imgOpts)
    }
    image.src = url
    e.target.value = ''
  }
  const setOpt = (k, v) => {
    const o = { ...imgOpts, [k]: v }
    setImgOpts(o)
    if (img) convert(img, o)
  }

  // ---------- Colores ----------
  const addColor = (id) => {
    if (!id || draft.colors.includes(id) || draft.colors.length >= MAX_COLORS) return
    setDraft((d) => ({ ...d, colors: [...d.colors, id] }))
    setColor(draft.colors.length)
  }
  const changeColor = (i, id) => {
    if (draft.colors.includes(id)) return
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

      <section className="panel">
        <div className="pixel-tools">
          <div className="seg" role="group" aria-label="Herramienta">
            {[['lapiz', '✏️ Lápiz'], ['balde', '🪣 Rellenar'], ['borrar', '🧽 Borrar']].map(([id, label]) => (
              <button key={id} type="button" className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>{label}</button>
            ))}
          </div>
          <button type="button" className="btn ghost" onClick={doUndo} disabled={!undo.length}>↶ Deshacer</button>
          <button type="button" className="btn ghost" onClick={clear}>Limpiar</button>
        </div>

        <div className="swatches">
          {draft.colors.map((id, i) => (
            <div key={id} className={`swatch${color === i ? ' on' : ''}`}>
              <button type="button" onClick={() => { setColor(i); if (tool === 'borrar') setTool('lapiz') }} aria-label={`Usar ${colorById(id).name}`}>
                <span className="dot" style={{ background: colorById(id).hex }} />
                <span>{i === 0 ? `Fondo: ${colorById(id).name}` : colorById(id).name}</span>
              </button>
              {color === i && (
                <span className="swatch-edit">
                  <select value={id} onChange={(e) => changeColor(i, e.target.value)} aria-label="Cambiar color">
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

        <Editor draft={draft} setDraft={setDraft} color={color} tool={tool} pushUndo={pushUndo} />
        <p className="hint">
          {draft.w} × {draft.h} cuadritos · medirá unos <strong>{real}</strong>. Las líneas azules marcan cada 10 cuadritos.
        </p>

        <details className="pixel-more">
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
          <summary>Convertir una imagen</summary>
          <label className="btn ghost file-btn">
            📷 Elegir imagen
            <input type="file" accept="image/*" onChange={onFile} hidden />
          </label>
          <div className="two">
            <label className="field"><span>Ancho (cuadritos)</span>
              <input type="number" inputMode="numeric" min="4" max={MAX_SIDE} value={imgOpts.width} onChange={(e) => setImgOpts((o) => ({ ...o, width: e.target.value }))} onBlur={(e) => setOpt('width', Number(e.target.value) || 40)} />
            </label>
            <label className="field"><span>Colores</span>
              <select value={imgOpts.colors} onChange={(e) => setOpt('colors', Number(e.target.value))}>
                {[2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n} colores</option>)}
              </select>
            </label>
          </div>
          <label className="switch">
            <input type="checkbox" checked={imgOpts.white} onChange={(e) => setOpt('white', e.target.checked)} />
            <span>Fondo blanco</span>
          </label>
          <p className="hint">Funcionan mejor los dibujos simples con pocos colores, como logos, caricaturas o emojis. Después puedes retocar a mano.</p>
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
