import ShapeIcon from '../components/ShapeIcon.jsx'

export default function Graphs() {
  return (
    <div className="page">
      <h1>Gráficos (pixel crochet)</h1>
      <div className="panel soon">
        <ShapeIcon name="grid" size={80} />
        <p>
          Aquí podrás <strong>dibujar sobre una cuadrícula</strong> o <strong>subir una imagen</strong> para convertirla en un gráfico.
          La página te dará las instrucciones fila por fila (por ejemplo: “F3: 5 blanco, 2 rojo, 5 blanco”), el tamaño final y
          cuánto hilo necesitas de cada color.
        </p>
        <p className="hint">Esta parte está en preparación: es la tercera etapa del proyecto.</p>
      </div>
    </div>
  )
}
