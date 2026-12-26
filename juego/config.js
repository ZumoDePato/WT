/* Del banco al búnker · TODOS los valores del juego están aquí.
   Los textos van en pareja [normal, discreto]. */
window.TrapiCfg = {
  version: 2,               // sube si una versión vieja del juego no podría leer el guardado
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
    3: { nombre: ['El piso', 'La terraza'], coste: 600 },
    4: { nombre: ['La nave', 'La cooperativa'], coste: 7000 },
    5: { nombre: ['El laboratorio', 'La conservera'], coste: 80000 },
    6: { nombre: ['El barrio', 'Las tiendas'], coste: 9e5 },
    7: { nombre: ['La mafia', 'El sindicato hortelano'], coste: 1e7 }
  },

  // crece: s · cosecha: unidades por maceta · suerte: probabilidad de cosecha doble · desbloqueo: precio único
  productos: {
    colega:  { nombre: ['Bote del colega', 'Bolsa de verdura'], compra: 1, precio: 2 },
    parque:  { nombre: ['Verde Parque', 'Lechuga del parque'],  etapa: 2, semilla: 1,   crece: 18,  cosecha: 4, precio: 3.8,   suerte: .02, rareza: 'Común',      desbloqueo: 0 },
    limon:   { nombre: ['Limón Kush', 'Pimiento limón'],        etapa: 2, semilla: 3,  crece: 40,  cosecha: 6, precio: 4.8,   suerte: .05, rareza: 'Poco común', desbloqueo: 250 },
    abuela:  { nombre: ['Abuela Púrpura', 'Berenjena abuela'],  etapa: 2, semilla: 6,  crece: 90,  cosecha: 9, precio: 5.5,  suerte: .08, rareza: 'Rara',       desbloqueo: 1300 },
    niebla:  { nombre: ['Niebla de Vallecas', 'Col de Vallecas'], etapa: 3, semilla: 15, crece: 120, cosecha: 10, precio: 6.5, suerte: .1, rareza: 'Épica', desbloqueo: 2200 },
    dragon:  { nombre: ['Dragón Dorado', 'Tomate dorado'],      etapa: 4, semilla: 35, crece: 160, cosecha: 12, precio: 9, suerte: .15, rareza: 'Legendaria', desbloqueo: 25000 },
    // inventadas: solo máquinas, tiempo y mejoras
    polvo:     { nombre: ['Polvo de Luna', 'Harina de luna'],             etapa: 5, maq: 'm_polvo',     precio: 60 },
    chispazo:  { nombre: ['Chispas', 'Caramelos con chispa'],             etapa: 5, maq: 'm_chispazo',  precio: 110 },
    gominolas: { nombre: ['Gominolas Cósmicas', 'Gominolas de fruta'],    etapa: 5, maq: 'm_gominolas', precio: 190 },
    jarabe:    { nombre: ['Jarabe Neón', 'Mermelada'],                    etapa: 5, maq: 'm_jarabe',    precio: 330 },
    cristal:   { nombre: ['Cristal de Unicornio', 'Caramelo de cristal'], etapa: 5, maq: 'm_cristal',   precio: 600 }
  },
  riego: { adelanta: .12, espera: 4 },   // tocar una planta: adelanta un 12 % de su tiempo, cada 4 s

  // costes: lista propia (cada nivel es un objeto distinto). Si no hay lista: base * 1.15^nivel
  mejoras: {
    labia:     { etapa: 1, base: 9,  por: 0.07, max: 25, nombre: ['Labia', 'Simpatía'], efecto: '+7 % al precio de venta' },
    manos:     { etapa: 1, base: 9,  por: .93, max: 9, nombre: ['Zapatillas nuevas', 'Zapatillas nuevas'], efecto: 'Vendes un 7 % más rápido' },
    mochila:   { etapa: 1, base: 15,  por: 4,   nombre: ['Mochila', 'Cesta'], efecto: '+4 de almacén' },
    nico:      { etapa: 1, base: 30,  por: 0.03, max: 25, nombre: ['Nico, el del banco', 'Nico, el del puesto'], efecto: 'Compra y vende por ti, también cuando no estás', frase: ['«Yo controlo. Bueno, controlo lo del banco»', '«Yo controlo. Bueno, controlo lo del puesto»'] },
    silbido:   { etapa: 1, base: 20,  por: .5,  auto: .06, max: 10, nombre: ['Silbido de aviso', 'Silbido de aviso'], efecto: '+0,5 s de aviso y +6 % de que te escondas solo' },
    disfraz:   { etapa: 1, base: 40,  por: .06, pasa: .03, max: 10, nombre: ['Disfraz de señor', 'Disfraz de señor'], efecto: 'Multas un 6 % más baratas y +3 % de colar' },
    clientela: { etapa: 2, base: 90,  por: 1,   max: 5, nombre: ['Clientela fija', 'Clientela fija'], efecto: '+1 unidad por venta' },
    macetas:   { etapa: 2, costes: [80, 350, 1200], nombre: ['Otra maceta', 'Otra maceta'], efecto: 'Un hueco más para plantar' },
    maceta:    { etapa: 2, costes: [200, 1200, 9000, 70000], etapas: [2, 2, 3, 4], por: [1, 1.4, 1.9, 2.5, 3.2], nombre: ['Macetas mejores', 'Macetas mejores'], efecto: 'Más cosecha por planta',
                 niveles: ['Plástico', 'Barro', 'Textil', 'Hidropónica', 'Dorada'] },
    luz:       { etapa: 2, costes: [260, 1600, 12000], etapas: [2, 2, 3], por: [1, 1.4, 1.9, 2.5], nombre: ['Luces', 'Luces'], efecto: 'Las plantas crecen más rápido',
                 niveles: ['Bombilla', 'Fluorescente', 'LED', 'Sol artificial'] },
    riego:     { etapa: 2, base: 200,  por: 0.05, max: 15, nombre: ['Riego por goteo', 'Riego por goteo'], efecto: 'Las plantas crecen un 5 % más rápido' },
    abono:     { etapa: 2, base: 350, por: 0.03,  suerte: .01, max: 20, nombre: ['Abono', 'Abono'], efecto: '+3 % al precio de lo que plantas y +1 % de cosecha doble' },
    ventilacion: { etapa: 2, base: 130, por: .1, max: 10, nombre: ['Ventilación', 'Ventilación'], efecto: 'Menos olor: las patrullas tardan un 10 % más en volver' },
    armario:   { etapa: 2, costes: [120, 600, 2200, 9000, 9e4, 9e5], etapas: [2, 2, 2, 3, 4, 5], por: [0, 40, 120, 300, 800, 2500, 9000], nombre: ['Almacén', 'Almacén'], efecto: 'Mucho más sitio para guardar',
                 niveles: ['Sin cajones', 'Caja de zapatos', 'Cajonera', 'Doble fondo', 'Trastero', 'Nave', 'Búnker'] },
    yaya:      { etapa: 2, base: 160, por: .85, espera: 9, nombre: ['La Yaya', 'La Yaya'], efecto: 'Riega, cosecha y vuelve a plantar sola', frase: '«Esto con agua del grifo y cariño, hijo»' },
    // etapa 3
    tiestos:   { etapa: 3, costes: [700, 1800, 4000], nombre: ['Otra maceta en el piso', 'Otra maceta en la terraza'], efecto: 'Un hueco más para plantar en el piso' },
    fijos:     { etapa: 3, base: 450, por: .08, max: 30, nombre: ['Clientes de confianza', 'Clientes de confianza'], efecto: 'Pagan un 8 % más los pedidos y piden más a menudo' },
    // etapa 4
    cuadrilla: { etapa: 4, base: 5000, por: 0.04, max: 50, nombre: ['Cuadrilla', 'Cuadrilla'], efecto: 'Cultivan en la nave lo que tengas elegido', frase: '«¿Esto cotiza?»' },
    chispas:   { etapa: 4, base: 9000, por: .06, max: 30, nombre: ['El Chispas', 'El Chispas'], efecto: 'Luces y máquinas un 6 % más rápidas', frase: '«Si huele a quemado, es que funciona»' },
    rayo:      { etapa: 4, base: 3000, por: .9, espera: 22, max: 25, nombre: ['Rayo', 'Rayo'], efecto: 'Entrega los pedidos sin que tengas que hacer nada', frase: '«Llego en cinco minutos» (son veinte)' },
    transporte:{ etapa: 4, costes: [4000, 18000, 120000, 1500000], etapas: [4, 4, 5, 6], por: [1, 1.3, 1.7, 2.2, 3], nombre: ['Transporte', 'Transporte'], efecto: 'Pedidos más grandes',
                 niveles: ['A pie', 'Patinete', 'Moto', 'Furgoneta', 'Dron'] },
    // etapa 5: una máquina por producto
    m_polvo:     { etapa: 5, base: 20000,  por: 0.04,  max: 50, nombre: ['Tamizador lunar', 'Molino de luna'], efecto: ['Fabrica Polvo de Luna', 'Fabrica harina de luna'] },
    m_chispazo:  { etapa: 5, base: 45000,  por: 0.04, max: 50, nombre: ['Chisporroteadora', 'Caramelera'], efecto: ['Fabrica Chispas', 'Fabrica caramelos con chispa'] },
    m_gominolas: { etapa: 5, base: 100000, por: 0.04, max: 50, nombre: ['Gominolator 3000', 'Gominolator 3000'], efecto: ['Fabrica Gominolas Cósmicas', 'Fabrica gominolas de fruta'] },
    m_jarabe:    { etapa: 5, base: 230000, por: 0.04, max: 50, nombre: ['Alambique de neón', 'Olla de mermelada'], efecto: ['Fabrica Jarabe Neón', 'Fabrica mermelada'] },
    m_cristal:   { etapa: 5, base: 520000,  por: 0.04, max: 50, nombre: ['Establo de unicornios', 'Horno de cristal'], efecto: ['Fabrica Cristal de Unicornio', 'Fabrica caramelo de cristal'] },
    gestora:   { etapa: 5, base: 60000, por: .05, horas: 1, max: 10, nombre: ['La Gestora', 'La Gestora'], efecto: '+5 % de lo que ganas fuera y +1 h de tope', frase: '«Esto lo ponemos como dietas»' },
    // etapa 6
    primo:     { etapa: 6, base: 200000, por: .02, max: 15, nombre: ['El Primo', 'El Primo'], efecto: 'Su comisión en las zonas baja un 2 %', frase: '«Me quedo lo justo. Lo justo para mí»' },
    z_plaza:   { etapa: 6, base: 120000,  por: 0.1, paga: 3, max: 50, nombre: ['La Plaza', 'Puesto de la Plaza'], efecto: 'Venden solos y pagan el triple, menos la comisión' },
    z_mercado: { etapa: 6, base: 350000,  por: 0.1, paga: 4.5, max: 50, nombre: ['El Mercado', 'Puesto del Mercado'], efecto: 'Venden solos y pagan 4,5 veces más, menos la comisión' },
    z_estacion:{ etapa: 6, base: 1e6,   por: 0.1, paga: 6.5, max: 50, nombre: ['La Estación', 'Puesto de la Estación'], efecto: 'Venden solos y pagan 6,5 veces más, menos la comisión' },
    z_puerto:  { etapa: 6, base: 3e6,     por: 0.1, paga: 9, max: 50, nombre: ['El Puerto', 'Puesto del Puerto'], efecto: 'Venden solos y pagan 9 veces más, menos la comisión' },
    // etapa 7
    banda:        { etapa: 7, base: 1.5e6, por: 1, max: 60, nombre: ['La banda', 'La peña'], efecto: '+1 de fuerza para conquistar territorios', frase: '«Jefe, ¿los pegamos o les reñimos?»' },
    t_lavanderia: { etapa: 7, base: 2e6,   por: 2500, frio: .1, max: 50, nombre: ['Lavandería El Burbujeo', 'Lavandería El Burbujeo'], efecto: 'Da dinero limpio y baja el Calor' },
    t_floristeria:{ etapa: 7, base: 7e6,   por: 8000, frio: .1, max: 50, nombre: ['Floristería Mustia', 'Floristería Mustia'], efecto: 'Da dinero limpio y baja el Calor' },
    t_kebab:      { etapa: 7, base: 2.5e7, por: 26000, frio: .15, max: 50, nombre: ['Kebab Los Hermanos', 'Kebab Los Hermanos'], efecto: 'Da dinero limpio y baja el Calor' }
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
  },

  // pedidos: desde la etapa 3
  pedidos: { cada: 40, tope: 3, dura: 150, paga: 1.5, segundos: 5, minimo: 4 },

  /* Calor: 0 a 100. Suma lo que huele y lo que se vende; resta el tiempo, la ventilación y las tapaderas. Puntos por segundo. */
  calor: { etapa: 3, planta: .02, nico: .04, maquina: .06, zona: .1, venta: .12, multa: 10, enfria: .25, ventilacion: .04, bajoVende: .4, bajoFrio: .6, redada: .4, tras: 35, dura: 4 },

  // eventos con dos salidas. seg = segundos de ingresos; prob = probabilidad de que salga bien la segunda
  eventos: { etapa: 3, cada: [110, 190], dura: 25, lista: {
    pedido:     { texto: ['Un señor con maletín se lleva un buen pellizco del almacén. Paga mejor que nadie.', 'Un restaurante se lleva un buen pellizco del almacén. Paga mejor que nadie.'], a: ['Vendido', { vende: .3, paga: 1.6, calor: 18 }], b: ['Mejor no', { calor: -8 }] },
    inspeccion: { texto: ['Una inspectora pregunta por qué huele a selva.', 'Una inspectora quiere ver los papeles.'], a: ['Invitarla a merendar', { seg: -25, calor: -30 }], b: ['Hacerte el sueco', { prob: .5, bien: { calor: -10 }, mal: { calor: 30 } }] },
    plaga:      { texto: ['Unos bichos han reservado mesa en tus macetas.', 'Unos bichos han reservado mesa en tus macetas.'], a: ['Echar colonia', { seg: -15 }], b: ['Que aproveche', { plantas: .5 }] },
    rival:      { texto: ['Don Berenjena te ofrece dinero ya, a cambio de vender más barato un rato.', 'La competencia te ofrece dinero ya, a cambio de vender más barato un rato.'], a: ['Trato hecho', { seg: 80, trato: 60 }], b: ['Mandarlo a paseo', { prob: .5, bien: { hojas: 1 }, mal: { pierde: .15 } }] }
  } },

  // cada territorio sube un 20 % todo lo que ganas. fuerza = la que hace falta para ir seguro
  territorios: { bonus: .2, dura: 40, devuelve: .4, calor: 15, lista: [
    { nombre: ['Los Pepinillos', 'Peña Los Pepinillos'], coste: 4e6, fuerza: 4 },
    { nombre: ['Las Comadres', 'Peña Las Comadres'], coste: 1.5e7, fuerza: 9 },
    { nombre: ['Los del Bingo', 'Peña del Bingo'], coste: 6e7, fuerza: 15 },
    { nombre: ['La Tuna', 'La Tuna'], coste: 2.5e8, fuerza: 22 },
    { nombre: ['Don Berenjena', 'Don Berenjena'], coste: 1e9, fuerza: 30, jefe: true }
  ] },

  // Cambiar de ciudad: Respeto = raíz de (ganado en esta ciudad / base)
  prestigio: { etapa: 6, base: 1e7, por: .1 },

  misiones: { hojas: 2, lista: { ventas: [['Haz # ventas a mano'], 40], cosechas: [['Cosecha # plantas'], 25], esquivas: [['Esquiva a # patrullas'], 4], pedidos: [['Entrega # pedidos'], 6, 3], mejoras: [['Compra # mejoras'], 30] } },
  logros: {
    v1: ['ventas', 10, 'Primeros clientes', 1], v2: ['ventas', 250, 'Labia de oro', 3], v3: ['ventas', 2000, 'Leyenda del barrio', 8],
    c1: ['cosechas', 10, 'Mano verde', 1], c2: ['cosechas', 300, 'Dedos de jardinero', 4],
    e1: ['esquivas', 5, 'Aquí no hay nadie', 2], e2: ['esquivas', 60, 'El invisible', 6], p1: ['pelos', 3, 'Por los pelos', 3],
    d1: ['pedidos', 10, 'Servicio a domicilio', 2], d2: ['pedidos', 150, 'Más rápido que Correos', 6], m1: ['multas', 3, 'Coleccionista de multas', 1], r1: ['redadas', 1, 'Mudanza sorpresa', 2],
    s3: ['etapa', 3, 'Independizado', 2], s5: ['etapa', 5, 'Con bata y todo', 4], s7: ['etapa', 7, 'Un sillón muy grande', 8],
    t1: ['territorios', 1, 'Con banderita', 4], t5: ['territorios', 5, 'Berenjena al horno', 20], x1: ['mudanzas', 1, 'Ciudad nueva, vida nueva', 10]
  },
  tienda: {
    pot_ventas: { hojas: 5, dura: 300, nombre: ['Racha buena', 'Racha buena'], efecto: 'Todo se vende al doble durante 5 min' },
    pot_crece:  { hojas: 4, dura: 300, nombre: ['Música para plantas', 'Música para plantas'], efecto: 'Todo crece y se fabrica al doble durante 5 min' },
    pot_vacas:  { hojas: 3, dura: 600, nombre: ['Guardias de vacaciones', 'Vigilante de vacaciones'], efecto: 'Sin patrullas durante 10 min' },
    ropa_roja: { hojas: 6, nombre: ['Sudadera roja', 'Sudadera roja'] }, ropa_verde: { hojas: 6, nombre: ['Sudadera verde', 'Sudadera verde'] }, ropa_dorada: { hojas: 20, nombre: ['Sudadera dorada', 'Sudadera dorada'] }, ropa_galaxia: { hojas: 30, nombre: ['Sudadera galaxia', 'Sudadera galaxia'] },
    mas_gato: { hojas: 12, nombre: ['Gato con mala cara', 'Gato con mala cara'] }, mas_loro: { hojas: 15, nombre: ['Loro chivato', 'Loro chivato'] }, mas_carpincho: { hojas: 25, nombre: ['Carpincho', 'Carpincho'] },
    ad_neon: { hojas: 10, nombre: ['Cartel de neón', 'Cartel de neón'] }, ad_flamenco: { hojas: 8, nombre: ['Flamenco de jardín', 'Flamenco de jardín'] }, ad_estatua: { hojas: 25, nombre: ['Estatua tuya', 'Estatua tuya'] }
  }
};
