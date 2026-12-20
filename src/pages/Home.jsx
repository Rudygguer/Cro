import ShapeIcon from '../components/ShapeIcon.jsx'
import { usePatterns } from '../store.js'

export default function Home() {
  const patterns = usePatterns()
  const current = patterns.find((p) => !p.finished)
  return (
    <div className="page">
      <section className="hero">
        <h1>Tus patrones de crochet, a tu medida</h1>
        <p>Elige una figura, pon el tamaño que quieres y la página calcula el patrón vuelta por vuelta, con su diagrama.</p>
        <a className="btn big" href="#/crear">Crear un patrón</a>
      </section>

      {current && (
        <a className="card continue" href={`#/patron/${current.id}`}>
          <span className="eyebrow">Sigue tejiendo</span>
          <strong>{current.name}</strong>
          <span>Vas por el paso {current.progress.index + 1}</span>
        </a>
      )}

      <div className="tiles">
        <a className="tile" href="#/crear"><ShapeIcon name="sphere" /><strong>Figuras y piezas</strong><span>Esferas, tubos, conos, óvalos, estrellas y partes de amigurumi.</span></a>
        <a className="tile" href="#/graficos"><ShapeIcon name="grid" /><strong>Pixel art</strong><span>Dibuja o sube una imagen y téjela en tapestry o C2C, fila por fila y color por color.</span></a>
        <a className="tile" href="#/mosaico"><ShapeIcon name="grid" /><strong>Mosaico overlay</strong><span>Diseña en dos colores: la página revisa que se pueda tejer y te da el gráfico con las X.</span></a>
        <a className="tile" href="#/patrones"><ShapeIcon name="square" /><strong>Mis patrones</strong><span>{patterns.length ? `${patterns.length} guardado${patterns.length === 1 ? '' : 's'}` : 'Aquí aparecerán los que guardes.'}</span></a>
        <a className="tile" href="#/glosario"><ShapeIcon name="star" /><strong>Glosario</strong><span>Qué significa pb, aum, dism y cómo se hace cada punto.</span></a>
        <a className="tile" href="#/aprende"><ShapeIcon name="rect" /><strong>Aprende</strong><span>Cómo hacer una muestra y cómo leer los patrones.</span></a>
      </div>
    </div>
  )
}
