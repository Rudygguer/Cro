/** Dibujo de la figura armada. Tocar una pieza la resalta (y resalta sus pasos e instrucciones). */
function Shape({ g, fill }) {
  if (g.kind === 'ellipse') return <ellipse cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill={fill} transform={g.rot ? `rotate(${g.rot} ${g.cx} ${g.cy})` : undefined} />
  if (g.kind === 'rect') return <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.rx} fill={fill} transform={g.rot ? `rotate(${g.rot} ${g.ox} ${g.oy})` : undefined} />
  if (g.kind === 'poly') return <polygon points={g.points} fill={fill} strokeLinejoin="round" />
  return <path d={g.d} fill={fill} />
}

export default function AssemblyFigure({ figure, selected, onSelect }) {
  const [x, y, w, h] = figure.box
  const s = Math.max(w, h) / 100 // grosor de línea proporcional
  const items = [...figure.items].sort((a, b) => a.z - b.z)
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label="Dibujo de la figura armada" style={{ '--sw': s }}>
      {items.map((it, i) => (
        <g
          key={i}
          className={`fig-part${selected === it.part ? ' on' : selected ? ' dim' : ''}`}
          onClick={() => onSelect?.(selected === it.part ? null : it.part)}
          style={{ strokeWidth: (selected === it.part ? 3 : 1.5) * s }}
        >
          <title>{it.label}</title>
          <Shape g={it.shape} fill={it.fill} />
        </g>
      ))}
      {figure.extras.map((e, i) => (e.kind === 'eye'
        ? <circle key={i} cx={e.cx} cy={e.cy} r={e.r} fill="#1f2430" pointerEvents="none" />
        : <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.r * 1.3} ry={e.r} fill="#5a3a2e" pointerEvents="none" />))}
    </svg>
  )
}
