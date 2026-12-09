import ShapeIcon from '../components/ShapeIcon.jsx'
import { CATEGORIES, SHAPES, PRESETS } from '../engine/shapes.js'

export default function Catalog() {
  return (
    <div className="page">
      <h1>¿Qué quieres tejer?</h1>
      {CATEGORIES.map((cat) => (
        <section key={cat.id}>
          <h2>{cat.name}</h2>
          <p className="hint">{cat.description}</p>
          <div className="grid">
            {cat.id === 'piezas'
              ? PRESETS.map((p) => (
                  <a key={p.id} className="shape-card" href={`#/crear/${p.shape}?pieza=${p.id}`}>
                    <ShapeIcon name={p.icon} />
                    <strong>{p.name}</strong>
                    <span>{p.description}</span>
                  </a>
                ))
              : SHAPES.filter((s) => s.category === cat.id).map((s) => (
                  <a key={s.id} className="shape-card" href={`#/crear/${s.id}`}>
                    <ShapeIcon name={s.icon} />
                    <strong>{s.name}</strong>
                    <span>{s.description}</span>
                  </a>
                ))}
          </div>
        </section>
      ))}
    </div>
  )
}
