// Armador de amigurumi: junta varias piezas en un solo patrón con instrucciones de armado.
import { fmt } from './builder.js'
import { modelFigure } from './figure.js'

// Las medidas de cada pieza son proporcionales al alto total (S).
export const MODELS = {
  oso: {
    name: 'Osito', icon: 'bear',
    description: 'Cabeza redonda, orejitas, hocico y cola de bolita.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'esfera', params: (S) => ({ diameter: 0.45 * S, head: true }) },
      { id: 'hocico', title: 'Hocico', shape: 'cupula', optional: true, color: 'En un color más claro, si quieres.', params: (S) => ({ diameter: 0.18 * S, depth: 0.07 * S }) },
      { id: 'orejas', title: 'Orejas', shape: 'cupula', count: 2, optional: true, params: (S) => ({ diameter: 0.15 * S, depth: 0.06 * S }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.38 * S, top: 0.26 * S, height: 0.38 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.26 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.15 * S, length: 0.18 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cola', title: 'Cola', shape: 'esfera', optional: true, params: (S) => ({ diameter: 0.09 * S }) },
    ],
    face: 'Borda la nariz en el hocico con hilo negro o marrón.',
    ears: 'Aplana las orejas (sin relleno) y cóselas',
  },
  gato: {
    name: 'Gatito', icon: 'cat',
    description: 'Orejas puntiagudas y cola larga.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', params: (S) => ({ width: 0.47 * S, height: 0.4 * S, form: 'elipse', head: true }) },
      { id: 'orejas', title: 'Orejas', shape: 'cono', count: 2, optional: true, params: (S) => ({ diameter: 0.15 * S, height: 0.12 * S, tip: 'aguda', end: 'abierto' }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.36 * S, top: 0.24 * S, height: 0.4 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.11 * S, length: 0.26 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.13 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cola', title: 'Cola', shape: 'tubo', optional: true, params: (S) => ({ diameter: 0.08 * S, length: 0.38 * S, start: 'redondeado', end: 'abierto' }) },
    ],
    face: 'Borda una naricita rosada en forma de triángulo y, si quieres, unos bigotes.',
    ears: 'No rellenes las orejas; aplánalas y cóselas',
  },
  conejo: {
    name: 'Conejito', icon: 'bunny',
    description: 'Orejas largas y colita redonda.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'esfera', params: (S) => ({ diameter: 0.4 * S, head: true }) },
      { id: 'orejas', title: 'Orejas', shape: 'tubo', count: 2, optional: true, params: (S) => ({ diameter: 0.1 * S, length: 0.32 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.34 * S, top: 0.22 * S, height: 0.34 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.22 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.13 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'cola', title: 'Colita', shape: 'esfera', optional: true, color: 'Queda linda en blanco.', params: (S) => ({ diameter: 0.1 * S }) },
    ],
    face: 'Borda una naricita en forma de "Y" con hilo rosado.',
    ears: 'No rellenes las orejas; aplana la abertura y cóselas paradas',
  },
  pollito: {
    name: 'Pollito', icon: 'chick',
    description: 'Cabeza y cuerpo en una sola pieza, alitas y piquito.',
    parts: [
      { id: 'cabeza', title: 'Cuerpo con cabeza', shape: 'ovoide', params: (S) => ({ width: 0.75 * S, height: 0.9 * S, form: 'huevo', head: true }) },
      { id: 'alas', title: 'Alas', shape: 'cupula', count: 2, params: (S) => ({ diameter: 0.25 * S, depth: 0.08 * S }) },
      { id: 'pico', title: 'Pico', shape: 'cono', tint: '#f7b267', color: 'En naranja o amarillo oscuro.', params: (S) => ({ diameter: 0.1 * S, height: 0.08 * S, tip: 'aguda', end: 'abierto' }) },
      { id: 'piernas', title: 'Patitas', shape: 'tubo', count: 2, optional: true, tint: '#f7b267', color: 'En naranja.', params: (S) => ({ diameter: 0.07 * S, length: 0.12 * S, start: 'plano', end: 'abierto' }) },
    ],
    face: 'Si quieres, borda o pega unos cachetes rosados debajo de los ojos.',
  },
  muneco: {
    name: 'Muñeco', icon: 'doll',
    description: 'Base para muñecas y muñecos: cabeza, cuerpo, brazos y piernas.',
    parts: [
      { id: 'cabeza', title: 'Cabeza', shape: 'esfera', color: 'En color piel.', params: (S) => ({ diameter: 0.38 * S, head: true }) },
      { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', color: 'Puedes cambiar de color a la mitad para hacer la ropa.', params: (S) => ({ bottom: 0.32 * S, top: 0.24 * S, height: 0.33 * S, end: 'abierto' }) },
      { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.3 * S, start: 'redondeado', end: 'abierto' }) },
      { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.3 * S, start: 'redondeado', end: 'abierto' }) },
    ],
    face: 'Para el pelo, cose hebras de hilo sobre la cabeza o teje una cúpula del tamaño de la cabeza como gorrito o peluca.',
  },
}

MODELS.perro = {
  name: 'Perrito', icon: 'dog',
  description: 'Orejas caídas, hocico y colita.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'esfera', params: (S) => ({ diameter: 0.44 * S, head: true }) },
    { id: 'hocico', title: 'Hocico', shape: 'cupula', optional: true, color: 'Queda lindo en un color más claro.', params: (S) => ({ diameter: 0.2 * S, depth: 0.09 * S }) },
    { id: 'orejas', title: 'Orejas', shape: 'hoja', count: 2, optional: true, color: 'Puedes hacerlas de otro color, como manchas.', params: (S) => ({ length: 0.26 * S, width: 0.14 * S }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.36 * S, top: 0.25 * S, height: 0.38 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.25 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.14 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'cono', optional: true, params: (S) => ({ diameter: 0.08 * S, height: 0.16 * S, tip: 'suave', end: 'abierto' }) },
  ],
  face: 'Borda una nariz grande y ovalada en la punta del hocico con hilo negro.',
  ears: 'Las orejas son planas: cose la parte ancha de cada una a los lados de la cabeza, dejándolas caídas, más o menos',
}

MODELS.raton = {
  name: 'Ratoncito', icon: 'mouse',
  description: 'Orejas grandes y redondas y cola larga.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', params: (S) => ({ width: 0.4 * S, height: 0.44 * S, form: 'huevo', head: true }) },
    { id: 'orejas', title: 'Orejas', shape: 'circulo', count: 2, optional: true, color: 'Puedes hacer 2 más en rosado y coserlas por delante.', params: (S) => ({ diameter: 0.22 * S }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.34 * S, top: 0.22 * S, height: 0.36 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Brazos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.09 * S, length: 0.24 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Piernas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.15 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'tubo', optional: true, params: (S) => ({ diameter: 0.05 * S, length: 0.45 * S, start: 'redondeado', end: 'abierto' }) },
  ],
  face: 'Borda una naricita rosada en la punta de la cabeza y unos bigotes finos.',
  ears: 'Dobla un poco cada oreja por la base, para que quede como una cuchara, y cóselas paradas',
}

MODELS.pinguino = {
  name: 'Pingüino', icon: 'penguin',
  description: 'Cuerpo y cabeza en una pieza, barriguita blanca, aletas y patas.',
  parts: [
    { id: 'cabeza', title: 'Cuerpo con cabeza', shape: 'ovoide', tint: '#9fb0c8', color: 'En negro o azul oscuro.', params: (S) => ({ width: 0.7 * S, height: 0.95 * S, form: 'huevo', head: true }) },
    { id: 'barriga', title: 'Barriga', shape: 'ovalo', color: 'En blanco.', params: (S) => ({ length: 0.6 * S, width: 0.42 * S }), step: 'Barriga: cósela en el frente, centrada, con la parte más angosta hacia arriba, justo debajo de los ojos.' },
    { id: 'alas', title: 'Aletas', shape: 'hoja', count: 2, tint: '#9fb0c8', params: (S) => ({ length: 0.38 * S, width: 0.17 * S }) },
    { id: 'pico', title: 'Pico', shape: 'cono', tint: '#f7b267', color: 'En naranja o amarillo.', params: (S) => ({ diameter: 0.1 * S, height: 0.09 * S, tip: 'aguda', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas', shape: 'ovalo', count: 2, optional: true, tint: '#f7b267', color: 'En naranja.', params: (S) => ({ length: 0.2 * S, width: 0.11 * S }) },
  ],
  legs: 'Patas: cóselas planas debajo del cuerpo, hacia el frente, para que el pingüino se pare.',
}


MODELS.cerdito = {
  name: 'Cerdito', icon: 'pig',
  description: 'Hocico redondo, orejitas dobladas y cola en rizo.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'esfera', color: 'En rosado.', params: (S) => ({ diameter: 0.45 * S, head: true }) },
    { id: 'hocico', title: 'Hocico', shape: 'tubo', fig: 'cerdo', optional: true, color: 'En un rosado más oscuro.', params: (S) => ({ diameter: 0.16 * S, length: 0.06 * S, start: 'plano', end: 'abierto' }), step: 'Hocico: rellénalo un poquito y cóselo centrado entre los ojos y un poco más abajo. Borda dos rayitas verticales (los orificios de la nariz).' },
    { id: 'orejas', title: 'Orejas', shape: 'triangulo', count: 2, optional: true, params: (S) => ({ base: 0.13 * S, height: 0.11 * S }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.38 * S, top: 0.26 * S, height: 0.36 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.22 * S, start: 'plano', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.14 * S, length: 0.15 * S, start: 'plano', end: 'abierto' }) },
    { id: 'cola', title: 'Cola en rizo', shape: 'tubo', optional: true, params: (S) => ({ diameter: 0.04 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }), step: 'Cola: enróscala con los dedos, dale unas puntadas para que no se desenrosque y cósela atrás, abajo.' },
  ],
  ears: 'Dobla la punta de cada oreja hacia adelante y cóselas',
}

MODELS.elefante = {
  name: 'Elefante', icon: 'elephant',
  description: 'Trompa, orejas grandes y patitas gorditas.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'esfera', color: 'En gris o celeste.', params: (S) => ({ diameter: 0.45 * S, head: true }) },
    { id: 'hocico', title: 'Trompa', shape: 'tubo', fig: 'trompa', params: (S) => ({ diameter: 0.1 * S, length: 0.22 * S, start: 'plano', end: 'abierto' }), step: 'Trompa: rellénala y cósela en el centro de la cara, entre los ojos, un poco más abajo. Dale una curvita hacia arriba con un par de puntadas.' },
    { id: 'orejas', title: 'Orejas', shape: 'circulo', count: 2, optional: true, color: 'Puedes hacer 2 más en rosado y unirlas por el borde.', params: (S) => ({ diameter: 0.3 * S }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.4 * S, top: 0.27 * S, height: 0.38 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.14 * S, length: 0.24 * S, start: 'plano', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.17 * S, length: 0.15 * S, start: 'plano', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'tubo', optional: true, params: (S) => ({ diameter: 0.04 * S, length: 0.14 * S, start: 'redondeado', end: 'abierto' }), step: 'Cola: cósela atrás y, si quieres, anúdale unas hebras en la punta como pompón.' },
  ],
  ears: 'Las orejas van sin relleno: dóblalas un poquito por la mitad y cóselas por el borde recto',
}

MODELS.zorro = {
  name: 'Zorrito', icon: 'fox',
  description: 'Hocico en punta, orejas grandes y cola esponjosa.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', color: 'En naranja.', params: (S) => ({ width: 0.48 * S, height: 0.4 * S, form: 'elipse', head: true }) },
    { id: 'hocico', title: 'Hocico', shape: 'cono', fig: 'punta', optional: true, color: 'En blanco.', tint: '#ffffff', params: (S) => ({ diameter: 0.2 * S, height: 0.13 * S, tip: 'suave', end: 'abierto' }), step: 'Hocico: rellénalo y cóselo debajo de los ojos, con la punta hacia adelante. Borda la nariz negra en la punta.' },
    { id: 'orejas', title: 'Orejas', shape: 'cono', count: 2, optional: true, params: (S) => ({ diameter: 0.16 * S, height: 0.15 * S, tip: 'aguda', end: 'abierto' }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.36 * S, top: 0.24 * S, height: 0.38 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, color: 'Puedes empezar en negro o café y cambiar a naranja.', params: (S) => ({ diameter: 0.11 * S, length: 0.24 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.13 * S, length: 0.15 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'gota', optional: true, color: 'Empieza en blanco (la punta) y cambia a naranja.', params: (S) => ({ width: 0.2 * S, height: 0.4 * S }), step: 'Cola: rellénala y cósela atrás, abajo, apoyada en el piso y curvada hacia un lado.' },
  ],
  ears: 'No rellenes las orejas; aplánalas y cóselas',
}

MODELS.unicornio = {
  name: 'Unicornio', icon: 'unicorn',
  description: 'Cuerno, melena de colores y hocico.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', color: 'En blanco.', params: (S) => ({ width: 0.44 * S, height: 0.42 * S, form: 'elipse', head: true }) },
    { id: 'hocico', title: 'Hocico', shape: 'cupula', optional: true, color: 'En rosado claro o beige.', params: (S) => ({ diameter: 0.24 * S, depth: 0.08 * S }) },
    { id: 'orejas', title: 'Orejas', shape: 'cono', count: 2, optional: true, params: (S) => ({ diameter: 0.1 * S, height: 0.1 * S, tip: 'aguda', end: 'abierto' }) },
    { id: 'cuerno', title: 'Cuerno', shape: 'cono', tint: '#f7e3a1', color: 'En dorado o amarillo.', params: (S) => ({ diameter: 0.08 * S, height: 0.15 * S, tip: 'aguda', end: 'abierto' }), step: 'Cuerno: rellénalo bien y cóselo arriba, entre las orejas. Si quieres, enrolla una hebra alrededor como espiral.' },
    { id: 'melena', title: 'Melena', shape: 'hoja', count: 3, tint: '#e9d5f5', color: 'Una de cada color: rosado, lila y celeste.', params: (S) => ({ length: 0.2 * S, width: 0.07 * S }), step: 'Melena: cose las 3 tiras en fila desde el cuerno hacia atrás, por el medio de la cabeza. También puedes anudar hebras de colores como flecos.' },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.36 * S, top: 0.24 * S, height: 0.36 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, color: 'Empieza en gris o dorado (la pezuña) y cambia a blanco.', params: (S) => ({ diameter: 0.12 * S, length: 0.24 * S, start: 'plano', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.14 * S, length: 0.15 * S, start: 'plano', end: 'abierto' }) },
  ],
  face: 'Borda las pestañas y unos cachetes rosados.',
  ears: 'No rellenes las orejas; aplánalas y cóselas a los lados del cuerno',
  extraStep: 'Cola: anuda varias hebras de colores atrás, abajo, y córtalas parejas.',
}

MODELS.dinosaurio = {
  name: 'Dinosaurio', icon: 'dino',
  description: 'Cola gruesa y púas en la espalda.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', color: 'En verde.', params: (S) => ({ width: 0.46 * S, height: 0.4 * S, form: 'elipse', head: true }) },
    { id: 'cuerpo', title: 'Cuerpo', shape: 'cuerpo', params: (S) => ({ bottom: 0.4 * S, top: 0.26 * S, height: 0.38 * S, end: 'abierto' }) },
    { id: 'brazos', title: 'Bracitos', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.18 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.15 * S, length: 0.16 * S, start: 'plano', end: 'abierto' }) },
    { id: 'cola', title: 'Cola', shape: 'cono', optional: true, params: (S) => ({ diameter: 0.2 * S, height: 0.34 * S, tip: 'suave', end: 'abierto' }), step: 'Cola: rellénala bien y cósela atrás, abajo, apoyada en el piso para que el dinosaurio se sostenga.' },
    { id: 'puas', title: 'Púas', shape: 'cono', count: 5, optional: true, tint: '#f7b267', color: 'En un color que contraste (naranja, amarillo…).', params: (S) => ({ diameter: 0.07 * S, height: 0.07 * S, tip: 'aguda', end: 'abierto' }), step: 'Púas: rellénalas apenas y cóselas en fila por el medio, desde arriba de la cabeza, bajando por la espalda hasta la cola.' },
  ],
  face: 'Borda dos puntitos como orificios de la nariz y una sonrisa grande.',
}

MODELS.tortuga = {
  name: 'Tortuga', icon: 'turtle',
  description: 'Caparazón, base plana, cabeza y cuatro patitas.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'esfera', color: 'En verde claro.', params: (S) => ({ diameter: 0.32 * S, head: true }) },
    { id: 'caparazon', title: 'Caparazón', shape: 'cupula', tint: '#cfe8cf', color: 'En verde oscuro o café. Puedes bordar hexágonos encima.', params: (S) => ({ diameter: 0.7 * S, depth: 0.28 * S }), step: 'Caparazón: pon la base debajo del caparazón y cóselos por el borde, rellenando antes de cerrar.' },
    { id: 'base', title: 'Base', shape: 'circulo', color: 'En verde claro.', params: (S) => ({ diameter: 0.68 * S }) },
    { id: 'piernas', title: 'Patas', shape: 'tubo', count: 4, params: (S) => ({ diameter: 0.13 * S, length: 0.13 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'cola', title: 'Colita', shape: 'cono', optional: true, params: (S) => ({ diameter: 0.07 * S, height: 0.08 * S, tip: 'aguda', end: 'abierto' }) },
  ],
  legs: 'Patas: rellénalas un poco y cóselas debajo del borde del caparazón, dos adelante y dos atrás, en diagonal.',
  neck: 'Cabeza: cósela al frente, debajo del borde del caparazón, un poco hacia arriba.',
}

MODELS.rana = {
  name: 'Ranita', icon: 'frog',
  description: 'Cabeza ancha con ojos saltones y patas largas.',
  parts: [
    { id: 'cabeza', title: 'Cuerpo con cabeza', shape: 'ovoide', color: 'En verde.', params: (S) => ({ width: 0.8 * S, height: 0.72 * S, form: 'huevo', head: true }) },
    { id: 'ojos', title: 'Ojos saltones', shape: 'esfera', count: 2, params: (S) => ({ diameter: 0.22 * S, head: false }), step: 'Ojos saltones: pon un ojo de seguridad en cada bolita antes de rellenarla. Cóselas arriba de la cabeza, separadas.' },
    { id: 'brazos', title: 'Patas delanteras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.24 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'piernas', title: 'Patas traseras', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.12 * S, length: 0.34 * S, start: 'redondeado', end: 'abierto' }) },
    { id: 'mejillas', title: 'Cachetes', shape: 'circulo', count: 2, optional: true, tint: '#f7c9cf', color: 'En rosado.', params: (S) => ({ diameter: 0.1 * S }), step: 'Cachetes: cóselos a los lados de la sonrisa.' },
  ],
  face: 'En esta rana los ojos van en las bolitas de arriba: no hace falta ponerlos en la cabeza. Borda una sonrisa ancha.',
  legs: 'Patas traseras: dóblalas en zigzag (como una Z) con un par de puntadas y cóselas a los lados de abajo, para que la rana quede sentada.',
}

MODELS.pulpo = {
  name: 'Pulpito', icon: 'octopus',
  description: 'Cabeza redonda y ocho tentáculos.',
  parts: [
    { id: 'cabeza', title: 'Cabeza', shape: 'ovoide', color: 'En el color que quieras (rosado, lila, rojo…).', params: (S) => ({ width: 0.6 * S, height: 0.62 * S, form: 'huevo', head: true }) },
    { id: 'tentaculos', title: 'Tentáculos', shape: 'tubo', count: 8, params: (S) => ({ diameter: 0.07 * S, length: 0.36 * S, start: 'redondeado', end: 'abierto' }), step: 'Tentáculos: no los rellenes (o muy poco). Cóselos todos alrededor de la base de la cabeza, uno al lado del otro. Si quieres que queden en espiral, tejélos más apretados.' },
    { id: 'mejillas', title: 'Cachetes', shape: 'circulo', count: 2, optional: true, tint: '#f7c9cf', color: 'En rosado.', params: (S) => ({ diameter: 0.09 * S }), step: 'Cachetes: cóselos debajo de los ojos.' },
  ],
  face: 'Borda una sonrisa pequeña.',
}

MODELS.ballena = {
  name: 'Ballena', icon: 'whale',
  description: 'Cuerpo de huevo, aletas y cola.',
  parts: [
    { id: 'cabeza', title: 'Cuerpo', shape: 'ovoide', color: 'En azul o celeste.', params: (S) => ({ width: 0.95 * S, height: 0.75 * S, form: 'huevo', head: true }) },
    { id: 'barriga', title: 'Barriga', shape: 'ovalo', optional: true, color: 'En blanco o celeste claro.', params: (S) => ({ length: 0.55 * S, width: 0.35 * S }), step: 'Barriga: cósela abajo, al frente, con la parte larga de lado a lado.' },
    { id: 'alas', title: 'Aletas', shape: 'hoja', count: 2, params: (S) => ({ length: 0.24 * S, width: 0.12 * S }) },
    { id: 'cola', title: 'Cola', shape: 'hoja', count: 2, params: (S) => ({ length: 0.26 * S, width: 0.13 * S }), step: 'Cola: cose las dos hojas juntas por la base, abiertas en V, y cósela arriba atrás, como si la ballena saltara.' },
  ],
  face: 'Borda una sonrisa y, si quieres, un chorrito de agua con hebras celestes en la cabeza.',
}

MODELS.buho = {
  name: 'Búho', icon: 'owl',
  description: 'Ojos grandes, orejitas en punta y alas.',
  parts: [
    { id: 'cabeza', title: 'Cuerpo con cabeza', shape: 'ovoide', color: 'En café, gris o lila.', params: (S) => ({ width: 0.75 * S, height: 0.9 * S, form: 'huevo', head: true }) },
    { id: 'antifaz', title: 'Ojos grandes', shape: 'circulo', count: 2, tint: '#ffffff', color: 'En blanco.', params: (S) => ({ diameter: 0.24 * S }), step: 'Ojos grandes: pon un ojo de seguridad en el centro de cada círculo blanco antes de coserlos a la cara, uno al lado del otro.' },
    { id: 'pico', title: 'Pico', shape: 'cono', tint: '#f7b267', color: 'En naranja o amarillo.', params: (S) => ({ diameter: 0.08 * S, height: 0.08 * S, tip: 'aguda', end: 'abierto' }) },
    { id: 'orejas', title: 'Orejitas', shape: 'cono', count: 2, optional: true, params: (S) => ({ diameter: 0.1 * S, height: 0.1 * S, tip: 'aguda', end: 'abierto' }) },
    { id: 'alas', title: 'Alas', shape: 'hoja', count: 2, params: (S) => ({ length: 0.4 * S, width: 0.18 * S }) },
    { id: 'barriga', title: 'Barriga', shape: 'ovalo', optional: true, color: 'En beige o un color más claro.', params: (S) => ({ length: 0.42 * S, width: 0.34 * S }), step: 'Barriga: cósela al frente, abajo. Puedes bordar unas V como plumitas.' },
  ],
  face: 'Los ojos van en los círculos blancos: no hace falta ponerlos en la cabeza.',
  ears: 'Aplana las orejitas y cóselas en las "esquinas" de arriba de la cabeza',
}

// ---------- Piezas para mezclar (modo Personalizar) ----------

/** Variantes de las piezas principales: reemplazan las del modelo. */
export const VARIANTS = {
  orejas: {
    redondas: { label: 'Redondas (oso)', part: { title: 'Orejas', shape: 'cupula', count: 2, params: (S) => ({ diameter: 0.15 * S, depth: 0.06 * S }) }, ears: 'Aplana las orejas (sin relleno) y cóselas' },
    puntiagudas: { label: 'Puntiagudas (gato)', part: { title: 'Orejas', shape: 'cono', count: 2, params: (S) => ({ diameter: 0.15 * S, height: 0.12 * S, tip: 'aguda', end: 'abierto' }) }, ears: 'No rellenes las orejas; aplánalas y cóselas' },
    conejo: { label: 'Largas (conejo)', part: { title: 'Orejas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.1 * S, length: 0.32 * S, start: 'redondeado', end: 'abierto' }) }, ears: 'No rellenes las orejas; aplana la abertura y cóselas paradas' },
    caidas: { label: 'Caídas (perro)', part: { title: 'Orejas', shape: 'hoja', count: 2, params: (S) => ({ length: 0.26 * S, width: 0.14 * S }) }, ears: 'Las orejas son planas: cose la parte ancha de cada una a los lados de la cabeza, dejándolas caídas, más o menos' },
    raton: { label: 'Grandes y redondas (ratón)', part: { title: 'Orejas', shape: 'circulo', count: 2, params: (S) => ({ diameter: 0.22 * S }) }, ears: 'Dobla un poco cada oreja por la base, para que quede como una cuchara, y cóselas paradas' },
    elefante: { label: 'Gigantes (elefante)', part: { title: 'Orejas', shape: 'circulo', count: 2, params: (S) => ({ diameter: 0.3 * S }) }, ears: 'Dobla cada oreja un poquito por la mitad y cóselas por el borde recto' },
    cerdo: { label: 'Triangulitos (cerdo)', part: { title: 'Orejas', shape: 'triangulo', count: 2, params: (S) => ({ base: 0.13 * S, height: 0.11 * S }) }, ears: 'Dobla la punta de cada oreja hacia adelante y cóselas' },
  },
  hocico: {
    oso: { label: 'Redondo (oso)', part: { title: 'Hocico', shape: 'cupula', params: (S) => ({ diameter: 0.18 * S, depth: 0.07 * S }) } },
    perro: { label: 'Grande (perro)', part: { title: 'Hocico', shape: 'cupula', params: (S) => ({ diameter: 0.21 * S, depth: 0.09 * S }) } },
    cerdo: { label: 'De cerdito', part: { title: 'Hocico', shape: 'tubo', fig: 'cerdo', params: (S) => ({ diameter: 0.16 * S, length: 0.06 * S, start: 'plano', end: 'abierto' }), step: 'Hocico: rellénalo un poquito y cóselo debajo de los ojos. Borda dos rayitas (los orificios de la nariz).' } },
    zorro: { label: 'En punta (zorro)', part: { title: 'Hocico', shape: 'cono', fig: 'punta', params: (S) => ({ diameter: 0.2 * S, height: 0.13 * S, tip: 'suave', end: 'abierto' }), step: 'Hocico: rellénalo y cóselo debajo de los ojos, con la punta hacia adelante. Borda la nariz en la punta.' } },
    trompa: { label: 'Trompa (elefante)', part: { title: 'Trompa', shape: 'tubo', fig: 'trompa', params: (S) => ({ diameter: 0.1 * S, length: 0.22 * S, start: 'plano', end: 'abierto' }), step: 'Trompa: rellénala y cósela en el centro de la cara, un poco más abajo de los ojos.' } },
    pico: { label: 'Pico (pájaro)', part: { title: 'Pico', shape: 'cono', fig: 'pico', tint: '#f7b267', params: (S) => ({ diameter: 0.1 * S, height: 0.08 * S, tip: 'aguda', end: 'abierto' }), step: 'Pico: rellénalo un poquito y cóselo entre los ojos, justo debajo de ellos.' } },
  },
  cola: {
    bolita: { label: 'Bolita (oso, conejo)', part: { title: 'Cola', shape: 'esfera', params: (S) => ({ diameter: 0.1 * S }) } },
    larga: { label: 'Larga (gato, ratón)', part: { title: 'Cola', shape: 'tubo', params: (S) => ({ diameter: 0.07 * S, length: 0.38 * S, start: 'redondeado', end: 'abierto' }) } },
    gordita: { label: 'Gordita en punta (perro)', part: { title: 'Cola', shape: 'cono', params: (S) => ({ diameter: 0.08 * S, height: 0.16 * S, tip: 'suave', end: 'abierto' }) } },
    zorro: { label: 'Esponjosa (zorro)', part: { title: 'Cola', shape: 'gota', params: (S) => ({ width: 0.2 * S, height: 0.4 * S }) } },
    dinosaurio: { label: 'Gruesa (dinosaurio)', part: { title: 'Cola', shape: 'cono', params: (S) => ({ diameter: 0.2 * S, height: 0.34 * S, tip: 'suave', end: 'abierto' }) } },
    rizo: { label: 'En rizo (cerdito)', part: { title: 'Cola en rizo', shape: 'tubo', params: (S) => ({ diameter: 0.04 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }), step: 'Cola: enróscala, dale unas puntadas para que no se desenrosque y cósela atrás.' } },
  },
}
export const SLOT_NAMES = { orejas: 'Orejas', hocico: 'Hocico o nariz', cola: 'Cola' }

/** Piezas extra que se pueden agregar a cualquier muñeco. */
export const EXTRAS = {
  cuerno: { label: 'Cuerno de unicornio', part: MODELS.unicornio.parts.find((p) => p.id === 'cuerno') },
  melena: { label: 'Melena de colores', part: MODELS.unicornio.parts.find((p) => p.id === 'melena') },
  puas: { label: 'Púas de dinosaurio', part: { ...MODELS.dinosaurio.parts.find((p) => p.id === 'puas'), optional: false } },
  mejillas: { label: 'Cachetes', part: { ...MODELS.rana.parts.find((p) => p.id === 'mejillas'), optional: false, step: 'Cachetes: cóselos debajo de los ojos, a los lados.' } },
  gorrito: { label: 'Gorrito', part: { id: 'gorrito', title: 'Gorrito', shape: 'cono', tint: '#f4a6a6', color: 'En el color que quieras. Haz un pompón para la punta.', params: (S) => ({ diameter: 0.42 * S, height: 0.3 * S, tip: 'suave', end: 'abierto' }), step: 'Gorrito: ponlo sobre la cabeza, un poco de lado, y cóselo por el borde con puntadas pequeñas.' } },
  bufanda: { label: 'Bufanda', part: { id: 'bufanda', title: 'Bufanda', shape: 'rectangulo', tint: '#f4a6a6', color: 'En el color que quieras (a rayas queda linda).', params: (S) => ({ width: 1.3 * S, height: 0.06 * S }), step: 'Bufanda: envuélvela en el cuello, haz un nudo flojo al costado y fíjala con dos puntadas. Puedes anudar flecos en las puntas.' } },
  antenas: { label: 'Antenas', part: { id: 'antenas', title: 'Antenas', shape: 'tubo', count: 2, params: (S) => ({ diameter: 0.05 * S, length: 0.16 * S, start: 'redondeado', end: 'abierto' }), step: 'Antenas: rellénalas apenas (o mete un limpiapipas) y cóselas arriba de la cabeza, separadas.' } },
  alas: { label: 'Alitas', part: { id: 'alas', title: 'Alas', shape: 'cupula', count: 2, params: (S) => ({ diameter: 0.2 * S, depth: 0.06 * S }) } },
  barriga: { label: 'Barriga de otro color', part: { id: 'barriga', title: 'Barriga', shape: 'ovalo', color: 'En un color más claro.', params: (S) => ({ length: 0.26 * S, width: 0.2 * S }), step: 'Barriga: cósela al frente del cuerpo, centrada.' } },
}

const OPTIONAL_LABELS = { orejas: 'Orejas', hocico: 'Hocico', cola: 'Cola', piernas: 'Patas', puas: 'Púas', mejillas: 'Cachetes', barriga: 'Barriga' }

/** Opciones que se pueden quitar en un modelo. */
export const optionalParts = (modelId) =>
  (MODELS[modelId]?.parts || []).filter((p) => p.optional).map((p) => ({ id: p.id, label: OPTIONAL_LABELS[p.id] || p.title }))

function prefixed(section, prefix) {
  const rows = section.rows.map((r) => ({ ...r, id: `${prefix}-${r.id}` }))
  return { ...section, rows }
}

function prefixChart(chart, prefix) {
  if (!chart) return null
  const fix = (ids) => ids?.map((id) => `${prefix}-${id}`)
  return { ...chart, rowIds: fix(chart.rowIds), centerIds: fix(chart.centerIds), pointIds: fix(chart.pointIds) }
}

/** Ajusta un valor a los límites que acepta la figura. */
function clampParams(shape, params) {
  const out = { ...params }
  for (const def of shape.params) {
    if (def.type === 'number' && out[def.id] !== undefined) {
      out[def.id] = Math.round(Math.min(def.max, Math.max(def.min, out[def.id])) * 10) / 10
    }
  }
  return out
}

/**
 * Junta varias piezas en una lista de secciones.
 * parts: [{ id, title, shape, params, count?, color? }]
 * `lookup(shapeId)` devuelve la figura; `build(shapeId, params, gauge)` genera su patrón.
 */
export function combine(parts, gauge, { lookup, build }) {
  const sections = []
  const built = {}
  let meters = 0
  for (const part of parts) {
    const shape = lookup(part.shape)
    const { pattern, error } = build(part.shape, clampParams(shape, { ...part.params, pieza: true }), gauge)
    if (error) throw new Error(`${part.title}: ${error}`)
    built[part.id] = pattern
    const count = part.count || 1
    meters += pattern.meters * count
    pattern.sections.forEach((sec, i) => {
      const s = prefixed(sec, part.id)
      const many = pattern.sections.length > 1
      sections.push({
        ...s,
        id: `${part.id}-${sec.id}`,
        part: i === 0 ? part.id : undefined,
        title: (many ? `${part.title}: ${sec.title.replace(/ \((haz|repite).*\)$/, '')}` : part.title) + (count > 1 ? ` (haz ${count})` : sec.repeat ? ` (haz ${sec.repeat})` : ''),
        repeat: count > 1 ? count * (sec.repeat || 1) : sec.repeat,
        intro: [i === 0 ? part.color : null, sec.intro].filter(Boolean).join(' ') || undefined,
        size: i === 0 ? pattern.size.replace('Medida aproximada: ', '') : undefined,
        chart: prefixChart(sec.chart || (i === 0 ? pattern.chart : null), part.id),
      })
    })
  }
  return { sections, built, meters: Math.ceil(meters) }
}

/**
 * Piezas de un muñeco con lo que eligió la persona: piezas del modelo, cambiadas
 * (v_orejas, v_hocico, v_cola) o agregadas (x_cuerno, x_gorrito…). Sin medidas todavía.
 */
export function modelParts({ modelo, ...opts }) {
  const model = MODELS[modelo]
  if (!model) return []
  let parts = model.parts.filter((p) => !p.optional || opts[`con_${p.id}`] !== false || (opts[`v_${p.id}`] && opts[`v_${p.id}`] !== 'modelo'))
  const notes = {}
  for (const slot of Object.keys(VARIANTS)) {
    const v = VARIANTS[slot][opts[`v_${slot}`]]
    if (!v) continue
    const part = { ...v.part, id: slot, optional: false }
    const i = parts.findIndex((p) => p.id === slot)
    if (i >= 0) parts = parts.map((p, k) => (k === i ? part : p))
    else parts = [...parts.slice(0, 1), part, ...parts.slice(1)]
    if (v.ears) notes.ears = v.ears
  }
  for (const [id, x] of Object.entries(EXTRAS)) {
    if (opts[`x_${id}`] && !parts.some((p) => p.id === (x.part.id || id))) parts.push({ ...x.part, id: x.part.id || id, optional: false })
  }
  return Object.assign(parts, { notes })
}

/** Arma el patrón completo de un modelo. */
export function assemble({ modelo, size, ...opts }, gauge, deps) {
  const model = MODELS[modelo]
  if (!model) throw new Error('Modelo desconocido')
  const S = Number(size)
  const chosen = modelParts({ modelo, ...opts })
  const colorOf = (id) => (opts.colores || {})[id]
  const included = chosen.map((p) => {
    const c = colorOf(p.id) ? deps.colorById?.(colorOf(p.id)) : null
    return { ...p, params: p.params(S), ...(c ? { color: `En ${c.name}.`, tint: c.hex, colorName: c.name } : {}) }
  })
  const { sections, built, meters } = combine(included, gauge, deps)

  // ---------- Armado ----------
  const has = (id) => !!built[id]
  const head = built.cabeza
  const headCounts = head.chart.counts
  const H = headCounts.length
  const headMax = Math.max(...headCounts)
  const earRound = Math.max(2, Math.round(H * 0.22))
  const steps = []
  const add = (parts, text) => steps.push({ text, parts: parts.filter((id) => built[id]) })
  add(['cabeza'], 'Cabeza: antes de rellenarla, coloca los ojos de seguridad donde indica la nota de la cabeza. Luego rellénala bien y ciérrala.')
  const hoc = included.find((p) => p.id === 'hocico')
  if (hoc?.step) add(['hocico', 'cabeza'], `${hoc.step}${model.face ? ` ${model.face}` : ''}`)
  else if (has('hocico')) add(['hocico', 'cabeza'], `Hocico: rellénalo un poco y cóselo centrado debajo de los ojos, más o menos a ${Math.max(1, Math.round(H * 0.08))} vueltas de ellos.${model.face ? ` ${model.face}` : ''}`)
  else if (model.face) add(['cabeza'], `Cara: ${model.face}`)
  if (has('pico')) add(['pico', 'cabeza'], 'Pico: rellénalo un poquito y cóselo centrado entre los ojos, justo debajo de ellos.')
  if (has('orejas')) {
    add(['orejas', 'cabeza'], `Orejas: ${chosen.notes.ears || model.ears || 'cóselas'} a cada lado de la parte de arriba de la cabeza, entre la V${earRound} y la V${earRound + 2} de la cabeza, con unos ${Math.round(headMax * 0.35)} puntos de separación entre ellas.`)
  }
  if (model.neck) add(['cabeza'], model.neck)
  if (has('cuerpo')) add(['cuerpo', 'cabeza'], 'Cuello: rellena bien el cuerpo, sobre todo la parte del cuello, y cose la cabeza encima de la abertura, centrada. Agrega relleno antes de terminar la costura para que la cabeza quede firme.')
  for (const p of included) if (p.step && p.id !== 'hocico') add([p.id, ...(['cuerno', 'melena', 'puas', 'gorrito', 'antenas', 'ojos', 'antifaz', 'mejillas'].includes(p.id) ? ['cabeza'] : [])], p.step)
  if (has('alas')) add(['alas'], `${built.alas.title === 'Hoja' ? 'Aletas' : 'Alas'}: no las rellenes. Cose una a cada lado del cuerpo, a la altura de la mitad, por la parte más ancha.`)
  if (has('brazos')) add(['brazos', 'cuerpo'], 'Brazos: rellena solo la parte redondeada (la mano), aplana la abertura y cose uno a cada lado del cuerpo, 1 o 2 vueltas debajo del cuello.')
  if (has('piernas')) add(['piernas'], model.legs || (modelo === 'pollito'
    ? 'Patitas: rellénalas un poco y cóselas debajo del cuerpo, separadas, para que el pollito se pare.'
    : 'Piernas: rellénalas y cóselas en la parte de abajo del cuerpo, un poco separadas, para que el muñeco quede sentado.'))
  if (has('cola') && !included.find((p) => p.id === 'cola').step) add(['cola'], 'Cola: cósela atrás, en la parte de abajo del cuerpo.')
  if (model.extraStep) add([], model.extraStep)
  add([], 'Esconde todas las hebras dentro de la pieza. ¡Listo!')

  // Hilo de cada color, si la persona eligió colores.
  let colors = null
  if (included.some((p) => p.colorName)) {
    const by = {}
    for (const p of included) {
      const name = p.colorName || 'otro color (el que elijas)'
      by[name] = (by[name] || 0) + built[p.id].meters * (p.count || 1)
    }
    colors = Object.entries(by).map(([name, m]) => ({ name, meters: Math.ceil(m) }))
  }

  return {
    title: `${model.name} de ${fmt(S)} cm`,
    chart: null,
    sections,
    assembly: steps,
    figure: modelFigure(modelo, included),
    size: `Medida aproximada: ${fmt(S)} cm de alto${has('cuerpo') ? ' sentado' : ''}. Cabeza: ${head.size.replace('Medida aproximada: ', '')}`,
    meters,
    stuffing: true,
    eyes: true,
    colors,
  }
}
