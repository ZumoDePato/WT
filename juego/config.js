/* Del banco al búnker · TODOS los valores del juego están aquí.
   Los textos van en pareja [normal, discreto]. */
window.TrapiCfg = {
  version: 1,
  nombre: ['Del banco al búnker', 'El huerto'],
  desc: ['De trapichear en el parque a montar un imperio', 'Cultiva, vende y haz crecer tu huerto'],

  inicio: { dinero: 10 },
  guardarCada: 10,            // s, en el dispositivo
  nubeCada: 120,              // s, como mucho, en la cuenta
  crecimiento: 1.15,          // coste = base * 1.15^nivel
  hitos: [10, 25, 50, 100],   // cada uno duplica el efecto

  venta: { segundos: 3 },     // base: 1 € limpio cada 3 s
  almacenBase: 6,
  offline: { factor: .5, maxHoras: 8, minSegundos: 60 },

  // etapa: lo que cuesta llegar a ella
  etapas: {
    1: { nombre: ['El banco del parque', 'El puesto del parque'], coste: 0 },
    2: { nombre: ['El armario', 'El invernadero de casa'], coste: 60 },
    3: { nombre: ['El piso', 'La terraza'], coste: 600, pronto: true }
  },

  // crece: s · cosecha: unidades por maceta · suerte: probabilidad de cosecha doble · desbloqueo: precio único
  productos: {
    colega:  { nombre: ['Bote del colega', 'Bolsa de verdura'], compra: 1, precio: 2 },
    parque:  { nombre: ['Verde Parque', 'Lechuga del parque'],  etapa: 2, semilla: 3,   crece: 18,  cosecha: 4, precio: 4,   suerte: .02, rareza: 'Común',      desbloqueo: 0 },
    limon:   { nombre: ['Limón Kush', 'Pimiento limón'],        etapa: 2, semilla: 10,  crece: 40,  cosecha: 6, precio: 7,   suerte: .05, rareza: 'Poco común', desbloqueo: 250 },
    abuela:  { nombre: ['Abuela Púrpura', 'Berenjena abuela'],  etapa: 2, semilla: 30,  crece: 90,  cosecha: 9, precio: 14,  suerte: .08, rareza: 'Rara',       desbloqueo: 1300 },
    niebla:  { nombre: ['Niebla de Vallecas', 'Col de Vallecas'], etapa: 3, semilla: 400, crece: 180, cosecha: 10, precio: 80, suerte: .1, rareza: 'Épica', desbloqueo: 40000 },
    dragon:  { nombre: ['Dragón Dorado', 'Tomate dorado'],      etapa: 4, semilla: 2500, crece: 420, cosecha: 12, precio: 320, suerte: .15, rareza: 'Legendaria', desbloqueo: 400000 }
  },
  riego: { adelanta: .12, espera: 4 },   // tocar una planta: adelanta un 12 % de su tiempo, cada 4 s

  // costes: lista propia (cada nivel es un objeto distinto). Si no hay lista: base * 1.15^nivel
  mejoras: {
    labia:     { etapa: 1, base: 8,  por: .2, nombre: ['Labia', 'Simpatía'], efecto: '+20 % al precio de venta' },
    manos:     { etapa: 1, base: 14,  por: .93, max: 9, nombre: ['Zapatillas nuevas', 'Zapatillas nuevas'], efecto: 'Vendes un 7 % más rápido' },
    mochila:   { etapa: 1, base: 15,  por: 4,   nombre: ['Mochila', 'Cesta'], efecto: '+4 de almacén' },
    nico:      { etapa: 1, base: 30,  por: .05, nombre: ['Nico, el del banco', 'Nico, el del puesto'], efecto: 'Compra y vende por ti, también cuando no estás', frase: '«Yo controlo. Bueno, controlo lo del banco»' },
    silbido:   { etapa: 1, base: 20,  por: .5,  auto: .06, max: 10, nombre: ['Silbido de aviso', 'Silbido de aviso'], efecto: '+0,5 s de aviso y +6 % de que te escondas solo' },
    disfraz:   { etapa: 1, base: 40,  por: .06, pasa: .03, max: 10, nombre: ['Disfraz de señor', 'Disfraz de señor'], efecto: 'Multas un 6 % más baratas y +3 % de colar' },
    clientela: { etapa: 2, base: 90,  por: 1,   max: 9, nombre: ['Clientela fija', 'Clientela fija'], efecto: '+1 unidad por venta' },
    macetas:   { etapa: 2, costes: [80, 350, 1200], nombre: ['Otra maceta', 'Otra maceta'], efecto: 'Un hueco más para plantar' },
    maceta:    { etapa: 2, costes: [180, 900], por: [1, 1.5, 2.2, 3.2, 5], nombre: ['Macetas mejores', 'Macetas mejores'], efecto: 'Más cosecha por planta',
                 niveles: ['Plástico', 'Barro', 'Textil', 'Hidropónica', 'Dorada'] },
    luz:       { etapa: 2, costes: [220, 1100], por: [1, 1.4, 2, 3], nombre: ['Luces', 'Luces'], efecto: 'Las plantas crecen más rápido',
                 niveles: ['Bombilla', 'Fluorescente', 'LED', 'Sol artificial'] },
    riego:     { etapa: 2, base: 70,  por: .08, max: 15, nombre: ['Riego por goteo', 'Riego por goteo'], efecto: 'Las plantas crecen un 8 % más rápido' },
    abono:     { etapa: 2, base: 110, por: .1,  suerte: .01, max: 20, nombre: ['Abono', 'Abono'], efecto: '+10 % al precio de lo que plantas y +1 % de cosecha doble' },
    ventilacion: { etapa: 2, base: 130, por: .1, max: 10, nombre: ['Ventilación', 'Ventilación'], efecto: 'Menos olor: las patrullas tardan un 10 % más en volver' },
    armario:   { etapa: 2, costes: [120, 600, 2200], por: [0, 40, 120, 300], nombre: ['Cajones del armario', 'Estantes'], efecto: 'Mucho más almacén',
                 niveles: ['Sin cajones', 'Caja de zapatos', 'Cajonera', 'Doble fondo'] },
    yaya:      { etapa: 2, base: 160, por: .85, espera: 9, nombre: ['La Yaya', 'La Yaya'], efecto: 'Riega, cosecha y vuelve a plantar sola', frase: '«Esto con agua del grifo y cariño, hijo»' }
  },

  /* Guardias: solo patrullan con el juego delante. Avisan, pasan y, si te ven, multa.
     Nunca tocan mejoras ni progreso. */
  guardia: {
    primera: 60,              // s hasta la primera patrulla
    cada: [70, 130],          // s entre patrullas
    aviso: 5,                 // s para esconderse, sin mejoras
    ronda: 4.5,               // s que tarda en pasar
    multa: .15,               // parte del dinero
    topeSegundos: 60,         // la multa nunca pasa de lo que ganas en este tiempo...
    topeMinimo: 10,           // ...ni baja el tope de aquí
    porLosPelos: 1.2,         // s antes de que llegue: bonus
    bonusVentas: 5            // el bonus vale estas ventas
  }
};
