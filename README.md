# Crochet · Generador de patrones

Página para generar patrones de crochet a la medida: eliges una figura, pones el tamaño en centímetros y el grosor del hilo, y la página calcula el patrón vuelta por vuelta, con su diagrama.

## Qué hace

- **Figuras planas:** círculo, hexágono, óvalo, cuadrado en vueltas, rectángulo en filas, triángulo y estrella.
- **Figuras 3D:** esfera, óvalo 3D/huevo, tubo, cápsula, cono, cúpula, gota, cuerpo con base plana y cubo.
- **Partes de amigurumi:** cabeza (con posición de los ojos), cuerpo, brazos, piernas, orejas, hocico, cola, cuerno, nariz y mejillas.
- **Patrón en texto y en diagrama** de símbolos, con la opción "Explicar cada paso" para principiantes.
- **Mis patrones:** se guardan con contador de vueltas, contador de puntos, notas y avance.
- **Glosario** de puntos y guía para hacer una **muestra de tensión**.

## Próximas etapas

1. Guardar en la nube para ver los patrones en varios aparatos.
2. Armador de amigurumi (juntar piezas en un solo patrón) y más figuras (corazón, hoja, flor…).
3. Gráficos (pixel crochet): dibujar en cuadrícula o convertir una imagen.

## Tecnologías

React 19 + Vite. Sin servidor: todo se calcula en el navegador.

## Comandos

```bash
npm install
npm run dev      # abrir en modo desarrollo
npm test         # pruebas del motor de cálculo
npm run build    # versión para publicar (carpeta dist/)
```

## Estructura

- `src/engine/`: motor que calcula los patrones (figuras planas, figuras 3D, texto, grosores de hilo).
- `src/components/`: diagramas, formulario de hilo, vista del patrón.
- `src/pages/`: pantallas de la página.
- `src/store.js`: guardado de patrones.
