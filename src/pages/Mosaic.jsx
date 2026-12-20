import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import GaugePicker from '../components/GaugePicker.jsx'
import PatternView from '../components/PatternView.jsx'
import { generate } from '../engine/shapes.js'
import { perCm } from '../engine/gauge.js'
import { fmt } from '../engine/builder.js'
import { YARN_COLORS, colorById, colorNames, encodeCells, decodeCells } from '../engine/pixel.js'
import {
  MOSAIC_MAX, EDGE_MAX, MOSAIC_EXAMPLES, MOSAIC_DEFAULT, FINISHES,
  checkMosaic, fixMosaic, stitchesOf, lookOf, yarnOfRow, mosaicExample,
  tileCells, flipX, resizeMosaic, imageToMosaic,
} from '../engine/mosaic.js'
import { createPattern, updatePattern, usePattern, useSettings, updateSettings } from '../store.js'

const DRAFT_KEY = 'crochet.mosaico.borrador.v1'

function toDraft(p) {
  const w = Number(p.w)
  const h = Number(p.h)
  return {
    w, h,
    cells: decodeCells(p.cells || '', w * h).map((v) => (v ? 1 : 0)),
    colors: [...(p.colors || MOSAIC_DEFAULT.colors)],
    bands: (p.bands || []).map((b) => ({ from: b.from, colors: [...b.colors] })),
    edge: p.edge ?? 1,
    left: !!p.left,
    finish: p.finish || 'flecos',
    name: p.name || 'Mi mosaico',
  }
}
const toParams = (d) => ({ w: d.w, h: d.h, cells: encodeCells(d.cells), colors: d.colors, bands: d.bands, edge: d.edge, left: d.left, finish: d.finish, name: d.name })

function loadDraft() {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_KEY))
    if (raw?.w && raw?.h && raw?.colors?.length === 2) return toDraft(raw)
  } catch { /* borrador dañado: empezar de cero */ }
  return toDraft(MOSAIC_DEFAULT)
}

const hexOf = (id) => colorById(id).hex
const hexRgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))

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

/** Cuadritos que se pintan a la vez según la simetría elegida. */
function mirrors(x, y, w, h, sym) {
  const pts = [[x, y]]
  if (sym === 'x' || sym === 'xy') pts.push([w - 1 - x, y])
  if (sym === 'xy') pts.push([x, h - 1 - y], [w - 1 - x, h - 1 - y])
  return pts
}

function Editor({ draft, setDraft, color, tool, sym, pushUndo, zoom, bad, showX }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const [width, setWidth] = useState(320)
  const drawing = useRef(false)
  const { w, h, cells, colors, bands } = draft
  const fit = Math.min(width / (w + 1), (window.innerHeight * 0.7) / h)
  const dpr = window.devicePixelRatio || 1
  const cell = Math.min(36, fit * zoom, 16000 / (Math.max(w, h) * dpr))
  const side = Math.max(4, Math.round(cell * 0.6)) // franja con el color de cada fila

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])


  // El dibujo a un píxel por cuadrito, tal como se verá tejido.
  const flat = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d')
    const img = ctx.createImageData(w, h)
    for (let y = 0; y < h; y++) {
      const r = h - 1 - y
      const rgb = [hexRgb(hexOf(lookOf(r, 0, h, colors, bands))), hexRgb(hexOf(lookOf(r, 1, h, colors, bands)))]
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        const c = rgb[cells[i]]
        img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
    return cv
  }, [w, h, cells, colors, bands])

  const xs = useMemo(() => (showX ? stitchesOf(cells, w, h) : null), [showX, cells, w, h])

  useEffect(() => {
    const cv = canvas.current
    const W = Math.max(1, Math.round(w * cell)) + side
    const H = Math.max(1, Math.round(h * cell))
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    cv.style.width = `${W}px`
    cv.style.height = `${H}px`
    const ctx = cv.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.scale(dpr, dpr)
    // Franja de la izquierda: el color con que se teje cada fila.
    for (let y = 0; y < h; y++) {
      ctx.fillStyle = hexOf(yarnOfRow(h - 1 - y, colors, bands))
      ctx.fillRect(0, y * cell, side - 1, cell)
    }
    ctx.drawImage(flat, side, 0, w * cell, h * cell)
    ctx.translate(side, 0)
    const lines = (stepCells, style, lw) => {
      ctx.strokeStyle = style
      ctx.lineWidth = lw
      ctx.beginPath()
      for (let x = stepCells; x < w; x += stepCells) { ctx.moveTo(x * cell, 0); ctx.lineTo(x * cell, H) }
      for (let y = stepCells; y < h; y += stepCells) { ctx.moveTo(0, (h - y) * cell); ctx.lineTo(w * cell, (h - y) * cell) }
      ctx.stroke()
    }
    if (cell >= 6) lines(1, 'rgba(0,0,0,.15)', 1 / dpr)
    const guide = cell * 10 >= 8 ? 10 : cell * 50 >= 8 ? 50 : 100
    lines(guide, 'rgba(31,78,137,.55)', 1)
    if (xs && cell >= 7) {
      ctx.strokeStyle = 'rgba(0,0,0,.55)'
      ctx.lineWidth = Math.max(1, cell / 10)
      ctx.beginPath()
      const m = cell * 0.25
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!xs[y * w + x]) continue
        ctx.moveTo(x * cell + m, y * cell + m); ctx.lineTo((x + 1) * cell - m, (y + 1) * cell - m)
        ctx.moveTo((x + 1) * cell - m, y * cell + m); ctx.lineTo(x * cell + m, (y + 1) * cell - m)
      }
      ctx.stroke()
    }
    if (bad.size) {
      ctx.fillStyle = 'rgba(229,57,53,.55)'
      ctx.strokeStyle = '#c62828'
      ctx.lineWidth = Math.max(1, cell / 8)
      for (const i of bad) {
        const x = i % w
        const y = Math.floor(i / w)
        ctx.fillRect(x * cell, y * cell, cell, cell)
        if (cell >= 6) ctx.strokeRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2)
      }
    }
  }, [w, h, flat, cell, dpr, side, bad, xs, colors, bands])

  const at = (e) => {
    const r = canvas.current.getBoundingClientRect()
    const x = Math.floor((e.clientX - r.left - side) / cell)
    const y = Math.floor((e.clientY - r.top) / cell)
    return x >= 0 && y >= 0 && x < w && y < h ? [x, y] : null
  }
  const stroke = useRef(null)
  const valueFor = (y) => (tool === 'liso' ? (h - 1 - y) % 2 : color)
  const dot = (x, y) => {
    const st = stroke.current
    const ctx = canvas.current.getContext('2d')
    for (const [px, py] of mirrors(x, y, w, h, sym)) {
      const v = valueFor(py)
      st.cells[py * w + px] = v
      ctx.fillStyle = hexOf(lookOf(h - 1 - py, v, h, colors, bands))
      ctx.fillRect(side + px * cell, py * cell, cell, cell)
    }
  }
  const paintTo = (e) => {
    const p = at(e)
    if (!p || !stroke.current) return
    const [x1, y1] = p
    const [x0, y0] = stroke.current.last || p
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let k = 0; k <= n; k++) dot(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n))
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
      setDraft((d) => {
        let out = d.cells
        for (const [px, py] of mirrors(p[0], p[1], d.w, d.h, sym)) out = flood(out, d.w, d.h, px, py, color)
        return { ...d, cells: out }
      })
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

/** Convierte una foto o dibujo en mosaico de dos colores. */
function ImageToMosaic({ image, row, st, colors, onUse, onCancel }) {
  const [w, setW] = useState(() => Math.min(60, image.naturalWidth))
  const [threshold, setThreshold] = useState(128)
  const [invert, setInvert] = useState(false)
  const preview = useRef(null)
  const ratio = (image.naturalHeight / image.naturalWidth) * (row / st)
  const W = Math.max(4, Math.min(MOSAIC_MAX, Math.round(Number(w) || 4)))
  const H = Math.max(3, Math.min(MOSAIC_MAX, Math.round(W * ratio)))

  const result = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = W
    cv.height = H
    const ctx = cv.getContext('2d')
    ctx.drawImage(image, 0, 0, W, H)
    const { data } = ctx.getImageData(0, 0, W, H)
    return imageToMosaic(data, W, H, threshold, invert)
  }, [image, W, H, threshold, invert])

  useEffect(() => {
    const cv = preview.current
    cv.width = W
    cv.height = H
    const ctx = cv.getContext('2d')
    const img = ctx.createImageData(W, H)
    const rgb = colors.map((id) => hexRgb(colorById(id).hex))
    for (let i = 0; i < W * H; i++) {
      const c = rgb[result.cells[i]]
      img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
  }, [result, W, H, colors])

  return (
    <div className="mosaic-import">
      <div className="mosaic-import-views">
        <figure><img src={image.src} alt="Imagen original" /><figcaption>Original</figcaption></figure>
        <figure><canvas ref={preview} /><figcaption>Mosaico ({W} × {H})</figcaption></figure>
      </div>
      <div className="two">
        <label className="field"><span>Ancho (cuadritos)</span>
          <input type="number" inputMode="numeric" min="4" max={MOSAIC_MAX} value={w} onChange={(e) => setW(e.target.value)} />
        </label>
        <label className="field"><span>Claro ↔ oscuro: {threshold}</span>
          <input type="range" min="10" max="245" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
        </label>
      </div>
      <label className="switch"><input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} /><span>Invertir colores</span></label>
      <p className="hint">Lo oscuro de la imagen queda en el segundo color. Mueve la barra hasta que el dibujo se vea claro. {result.changed ? `Ajusté ${result.changed} cuadritos para que se pueda tejer.` : 'Se puede tejer tal cual.'} Funciona mejor con siluetas, logos y dibujos de pocos colores.</p>
      <div className="side-actions">
        <button type="button" className="btn" onClick={() => onUse({ w: W, h: H, cells: result.cells })}>Usar este mosaico</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  )
}

function ColorPick({ value, onChange, label, avoid, dot = true }) {
  const c = colorById(value)
  return (
    <span className="swatch-edit">
      {dot && <span className="dot" style={{ background: c.hex }} />}
      <input type="color" value={c.hex} onChange={(e) => e.target.value !== avoid && onChange(e.target.value)} aria-label={`${label}: tono exacto`} />
      <select value={c.custom ? '' : value} onChange={(e) => e.target.value && onChange(e.target.value)} aria-label={label}>
        {c.custom && <option value="">tono elegido</option>}
        {YARN_COLORS.filter((y) => y.id !== avoid).map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
      </select>
    </span>
  )
}

export default function Mosaic({ query }) {
  const settings = useSettings()
  const editId = query?.get('desde')
  const editing = usePattern(editId)
  const [draft, setDraft] = useState(() => (editing ? toDraft(editing.params) : loadDraft()))
  const [color, setColor] = useState(1)
  const [tool, setTool] = useState('lapiz')
  const [sym, setSym] = useState('')
  const [showX, setShowX] = useState(true)
  const [undo, setUndo] = useState([])
  const [gauge, setGauge] = useState(editing?.gauge || settings.gauge)
  const [zoom, setZoom] = useState(1)
  const [size, setSize] = useState({ w: draft.w, h: draft.h })
  const [rep, setRep] = useState({ x: 2, y: 1 })
  const [img, setImg] = useState(null)

  useEffect(() => {
    if (editing) return
    const t = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(toParams(draft))) } catch { /* sin espacio */ }
    }, 600)
    return () => clearTimeout(t)
  }, [draft, editing])

  const pushUndo = () => setUndo((u) => [...u.slice(-29), draft])
  const doUndo = () => {
    if (!undo.length) return
    const d = undo[undo.length - 1]
    setDraft(d)
    setSize({ w: d.w, h: d.h })
    setUndo(undo.slice(0, -1))
  }
  const replace = (d) => {
    pushUndo()
    setDraft(d)
    setSize({ w: d.w, h: d.h })
  }

  const check = useMemo(() => checkMosaic(draft.cells, draft.w, draft.h), [draft.cells, draft.w, draft.h])
  const fixAll = () => {
    pushUndo()
    setDraft((d) => ({ ...d, cells: fixMosaic(d.cells, d.w, d.h).cells }))
  }

  const lazy = useDeferredValue(draft)
  const params = useMemo(() => toParams(lazy), [lazy])
  const result = useMemo(() => generate('mosaico', params, gauge), [params, gauge])
  const { st, row } = perCm(gauge)

  const applySize = () => {
    const w = Math.max(2, Math.min(MOSAIC_MAX, Math.round(Number(size.w) || draft.w)))
    const h = Math.max(3, Math.min(MOSAIC_MAX, Math.round(Number(size.h) || draft.h)))
    setSize({ w, h })
    if (w !== draft.w || h !== draft.h) { pushUndo(); setDraft((d) => ({ ...d, w, h, cells: resizeMosaic(d.cells, d.w, d.h, w, h) })) }
  }
  const clear = () => {
    if (!confirm('¿Borrar todo el dibujo? Quedarán solo las franjas lisas.')) return
    pushUndo()
    setDraft((d) => ({ ...d, cells: Array.from({ length: d.w * d.h }, (_, i) => (d.h - 1 - Math.floor(i / d.w)) % 2) }))
  }
  const repeat = () => {
    const nx = Math.max(1, Math.round(Number(rep.x) || 1))
    const ny = draft.h % 2 === 0 ? Math.max(1, Math.round(Number(rep.y) || 1)) : 1
    if (draft.w * nx > MOSAIC_MAX || draft.h * ny > MOSAIC_MAX) { alert(`El resultado pasaría de ${MOSAIC_MAX} cuadritos por lado.`); return }
    const t = tileCells(draft.cells, draft.w, draft.h, nx, ny)
    replace({ ...draft, ...t })
  }
  const loadExample = (id) => replace({ ...draft, ...toDraft({ ...mosaicExample(id), name: MOSAIC_EXAMPLES[id].name }), edge: draft.edge, left: draft.left, finish: draft.finish, bands: [] })

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      if (img?.src) URL.revokeObjectURL(img.src)
      setImg(image)
      setTimeout(() => document.querySelector('.mosaic-import')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    }
    image.src = url
    e.target.value = ''
  }

  const setPair = (i, id) => setDraft((d) => (d.colors[1 - i] === id ? d : { ...d, colors: d.colors.map((c, k) => (k === i ? id : c)) }))
  const addBand = () => setDraft((d) => {
    const last = d.bands[d.bands.length - 1]
    const from = Math.min(d.h, (last ? Number(last.from) : 1) + Math.max(2, Math.round(d.h / 4)))
    return { ...d, bands: [...d.bands, { from: from % 2 ? from : from + 1, colors: [...d.colors] }] }
  })
  const setBand = (k, patch) => setDraft((d) => ({ ...d, bands: d.bands.map((b, i) => (i === k ? { ...b, ...patch } : b)) }))
  const removeBand = (k) => setDraft((d) => ({ ...d, bands: d.bands.filter((_, i) => i !== k) }))

  const changeGauge = (g) => {
    setGauge(g)
    updateSettings({ gauge: g })
  }
  const save = () => {
    if (!check.ok && !confirm(`Hay ${check.bad.size} cuadritos que no se pueden tejer. Al guardar se arreglan solos. ¿Seguir?`)) return
    if (editing) {
      updatePattern(editing.id, { params, gauge, name: draft.name })
      location.hash = `#/patron/${editing.id}`
      return
    }
    const rec = createPattern({ name: draft.name || 'Mosaico', shapeId: 'mosaico', params, gauge })
    location.hash = `#/patron/${rec.id}`
  }

  const names = colorNames(draft.colors)
  const W = draft.w + 2 * draft.edge
  const pat = result.pattern

  return (
    <div className="page pixel mosaic">
      <h1>Mosaico overlay</h1>
      <p className="hint">
        Dibuja con dos colores y la página te da el gráfico con las X y las instrucciones fila por fila.
        Cada fila se teje con un solo color, siempre por el derecho, y se corta el hilo al terminarla.
        ¿Primera vez? Empieza con el <button type="button" className="linklike" onClick={() => loadExample('practica')}>posavasos de práctica</button> y lee
        la guía en <a href="#/aprende">Aprende</a>.
      </p>
      {editing && <p className="note">Estás editando “{editing.name}”. Al guardar se actualiza ese patrón.</p>}

      {img && (
        <section className="panel">
          <h2>Convertir una imagen</h2>
          <ImageToMosaic
            key={img.src}
            image={img}
            st={st}
            row={row}
            colors={draft.colors}
            onUse={(d) => { replace({ ...draft, ...d, bands: [] }); setImg(null); setZoom(1) }}
            onCancel={() => setImg(null)}
          />
        </section>
      )}

      <div className="pixel-layout">
        <section className="panel pixel-main">
          <div className="pixel-tools">
            <div className="seg" role="group" aria-label="Herramienta">
              {[['lapiz', '✏️ Lápiz'], ['balde', '🪣 Rellenar'], ['liso', '🧽 Liso'], ['mover', '✋ Mover']].map(([id, label]) => (
                <button key={id} type="button" className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>{label}</button>
              ))}
            </div>
            <div className="seg" role="group" aria-label="Simetría">
              {[['', 'Sin espejo'], ['x', '↔ Espejo'], ['xy', '✣ 4 lados']].map(([id, label]) => (
                <button key={id} type="button" className={sym === id ? 'on' : ''} onClick={() => setSym(id)}>{label}</button>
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
              <div key={i} className={`swatch${color === i && tool !== 'liso' ? ' on' : ''}`}>
                <button type="button" onClick={() => { setColor(i); if (tool === 'liso' || tool === 'mover') setTool('lapiz') }} aria-label={`Pintar con ${names[i]}`}>
                  <span className="dot" style={{ background: colorById(id).hex }} />
                  <span>{i === 0 ? 'A' : 'B'}: {names[i]}</span>
                </button>
                {color === i && <ColorPick value={id} label={`Color ${i === 0 ? 'A' : 'B'}`} avoid={draft.colors[1 - i]} dot={false} onChange={(v) => setPair(i, v)} />}
              </div>
            ))}
            <label className="switch"><input type="checkbox" checked={showX} onChange={(e) => setShowX(e.target.checked)} /><span>Ver las X</span></label>
          </div>

          <Editor draft={draft} setDraft={setDraft} color={color} tool={tool} sym={sym} pushUndo={pushUndo} zoom={zoom} bad={check.bad} showX={showX} />

          <div className={`mosaic-check ${check.ok ? 'ok' : 'warn'}`} role="status">
            {check.ok ? (
              <span>✓ Este dibujo se puede tejer.</span>
            ) : (
              <>
                <div>
                  <strong>⚠ {check.bad.size === 1 ? '1 cuadrito no se puede tejer' : `${check.bad.size} cuadritos no se pueden tejer`}</strong> (en rojo).
                  <ul>
                    {check.bottom > 0 && <li>La fila 1 (abajo) tiene que ser toda del color A: no hay fila más abajo para tapar puntos.</li>}
                    {check.top > 0 && <li>La última fila (arriba) tiene que ser toda de su color: no hay fila encima que la tape.</li>}
                    {check.stacked > 0 && <li>Hay cuadritos del “otro color” uno encima del otro: serían dos X apiladas, y eso no se puede tejer.</li>}
                  </ul>
                </div>
                <button type="button" className="btn" onClick={fixAll}>Arreglar automáticamente</button>
              </>
            )}
          </div>
          <p className="hint">
            {draft.w} × {draft.h} cuadritos{draft.edge ? ` (+${draft.edge} de borde a cada lado)` : ''} · medirá unos <strong>{fmt(W / st)} × {fmt(draft.h / row)} cm</strong>.
            La franja de la izquierda muestra el color con que se teje cada fila. 🧽 Liso devuelve un cuadrito al color de su fila.
          </p>
        </section>

        <aside className="pixel-side">
          <section className="panel">
            <strong>Ejemplos para empezar</strong>
            <div className="mosaic-examples">
              {Object.entries(MOSAIC_EXAMPLES).map(([id, ex]) => (
                <button key={id} type="button" className="mosaic-example" onClick={() => loadExample(id)}>
                  <strong>{ex.name}</strong>
                  <span>{ex.note}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <strong>Convertir una imagen</strong>
            <p className="hint">Una silueta, un logo o un dibujo sencillo se convierte en mosaico de dos colores.</p>
            <label className="btn file-btn">
              📷 Elegir imagen
              <input type="file" accept="image/*" onChange={onFile} hidden />
            </label>
          </section>
          <section className="panel">
            <details className="pixel-more" open>
              <summary>Tamaño</summary>
              <div className="two">
                <label className="field"><span>Ancho (cuadritos)</span>
                  <input type="number" inputMode="numeric" min="2" max={MOSAIC_MAX} value={size.w} onChange={(e) => setSize((s) => ({ ...s, w: e.target.value }))} onBlur={applySize} />
                </label>
                <label className="field"><span>Alto (filas)</span>
                  <input type="number" inputMode="numeric" min="3" max={MOSAIC_MAX} value={size.h} onChange={(e) => setSize((s) => ({ ...s, h: e.target.value }))} onBlur={applySize} />
                </label>
              </div>
              <p className="hint">Si achicas, se recorta por arriba y por la derecha. Si agrandas, se agregan franjas lisas.</p>
            </details>
            <details className="pixel-more">
              <summary>Repetir el motivo</summary>
              <p className="hint">Copia el dibujo actual varias veces, como un azulejo. Ideal para mantas.</p>
              <div className="two">
                <label className="field"><span>Veces a lo ancho</span>
                  <input type="number" min="1" max="20" value={rep.x} onChange={(e) => setRep((r) => ({ ...r, x: e.target.value }))} />
                </label>
                <label className="field"><span>Veces a lo alto</span>
                  <input type="number" min="1" max="20" value={draft.h % 2 === 0 ? rep.y : 1} disabled={draft.h % 2 !== 0} onChange={(e) => setRep((r) => ({ ...r, y: e.target.value }))} />
                </label>
              </div>
              {draft.h % 2 !== 0 && <p className="hint">Para repetir hacia arriba, el alto tiene que ser par (así los colores de las filas siguen turnándose bien).</p>}
              <div className="side-actions">
                <button type="button" className="btn" onClick={repeat}>Repetir</button>
                <button type="button" className="btn ghost" onClick={() => replace({ ...draft, cells: flipX(draft.cells, draft.w, draft.h) })}>↔ Voltear</button>
              </div>
            </details>
          </section>
        </aside>
      </div>

      <div className="gen-grid">
        <form className="panel" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="field-group">
            <legend>Colores por franjas</legend>
            <p className="hint">Opcional: cambia el par de colores desde una fila. El dibujo sigue igual; solo cambian los hilos.</p>
            {draft.bands.map((b, k) => (
              <div key={k} className="mosaic-band">
                <label className="field"><span>Desde la fila</span>
                  <input type="number" min="1" max={draft.h} value={b.from} onChange={(e) => setBand(k, { from: e.target.value })} />
                </label>
                {[0, 1].map((i) => (
                  <ColorPick key={i} value={b.colors[i]} label={`Franja ${k + 1}, color ${i === 0 ? 'A' : 'B'}`} avoid={b.colors[1 - i]} onChange={(v) => setBand(k, { colors: b.colors.map((c, j) => (j === i ? v : c)) })} />
                ))}
                <button type="button" className="x" onClick={() => removeBand(k)} aria-label="Quitar franja">×</button>
              </div>
            ))}
            <button type="button" className="btn ghost" onClick={addBand}>+ Agregar franja</button>
          </fieldset>

          <fieldset className="field-group">
            <legend>Cómo tejerlo</legend>
            <label className="field"><span>Puntos de borde a cada lado</span>
              <select value={draft.edge} onChange={(e) => setDraft((d) => ({ ...d, edge: Number(e.target.value) }))}>
                {Array.from({ length: EDGE_MAX + 1 }, (_, n) => <option key={n} value={n}>{n === 0 ? 'Sin borde' : `${n} punto${n === 1 ? '' : 's'}`}</option>)}
              </select>
            </label>
            <p className="hint">Los puntos de borde se tejen siempre en pb por las dos hebras: sujetan las hebras sueltas y dejan la orilla pareja.</p>
            <label className="switch">
              <input type="checkbox" checked={draft.left} onChange={(e) => setDraft((d) => ({ ...d, left: e.target.checked }))} />
              <span>Tejo con la mano izquierda (las filas van de izquierda a derecha)</span>
            </label>
            <strong>Al terminar, las hebras sueltas:</strong>
            {Object.entries(FINISHES).map(([id, f]) => (
              <label key={id} className="switch">
                <input type="radio" name="finish" checked={draft.finish === id} onChange={() => setDraft((d) => ({ ...d, finish: id }))} />
                <span>{f.name}</span>
              </label>
            ))}
            <p className="hint">{FINISHES[draft.finish].text}</p>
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
                <h2>{pat.title}</h2>
                <button className="btn" onClick={save}>{editing ? 'Guardar cambios' : 'Guardar en mis patrones'}</button>
              </div>
              <ul className="mosaic-summary">
                <li><strong>{W}</strong> puntos × <strong>{draft.h}</strong> filas</li>
                <li><strong>{pat.ends}</strong> hebras sueltas al final ({draft.finish === 'flecos' ? 'serán los flecos' : 'quedan bajo el borde'})</li>
                <li>Unos <strong>{pat.meters} m</strong> de hilo en total</li>
              </ul>
              {pat.notes.map((n) => <p key={n} className="note">{n}</p>)}
              <PatternView pattern={pat} params={params} />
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
