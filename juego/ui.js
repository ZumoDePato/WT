/* Interfaz del juego: botones, animaciones, sonido, viñetas y guardado. Las reglas están en logica.js y los dibujos en arte.js. */
(function(){
  const C = window.TrapiCfg, L = window.TrapiLogica, M = C.mejoras, P = C.productos;
  let J = null;                       // la partida en marcha (null = juego cerrado)

  // textos que cambian en modo discreto
  const T = {
    pillar: ['Pillar', 'Comprar'], fia: ['Te lo fían', 'Te lo fían'], sin: ['No queda género', 'No queda nada'],
    aviso: ['¡Agua! Viene el guardia', '¡Ojo! Viene el vigilante'], ronda: ['Quieto, está pasando...', 'Quieto, está pasando...'], corre: ['¡Escóndete!', '¡Escóndete!'],
    multa: ['Multa: ', 'Multa: '], susto: ['El guardia te perdona la primera. A la próxima, multa.', 'El vigilante te perdona la primera. A la próxima, multa.'],
    esq: ['Ha pasado de largo', 'Ha pasado de largo'], pelos: ['¡Por los pelos!', '¡Por los pelos!'], cuela: ['«Buenas tardes, señor»', '«Buenas tardes, señor»'], solo: ['Nico silba y te escondes', 'Nico silba y te escondes'],
    lleno: ['Almacén lleno', 'Almacén lleno'], semillas: ['Qué plantar', 'Qué plantar'], guardado: ['Reservado para pedidos', 'Reservado para pedidos'],
    redada: ['¡Redada! Se llevan parte del almacén', '¡Inspección! Se llevan parte del almacén'], berenjena: ['Primero, los otros cuatro', 'Primero, los otros cuatro'],
    calor: ['Calor', 'Avisos'], bajo: ['Perfil bajo', 'Perfil bajo'], caliente: ['Mucho Calor: baja el ritmo o habrá redada', 'Muchos avisos: baja el ritmo o habrá inspección']
  };
  const VIN = {
    intro: [['intro1', 'Bolsillos: vacíos. Banco: libre.', 'Bolsillos: vacíos. Puesto: libre.'], ['intro2', 'Nico te pasa el primer bote.', 'Nico te pasa la primera cesta.'], ['intro3', 'Píllalo a 1 €, véndelo a 2 €. Negocio.', 'Compra a 1 €, vende a 2 €. Negocio.']],
    guardia: [['guardia', 'El guardia patrulla y pone multas.', 'El vigilante patrulla y pone multas.'], ['esquiva', 'Cuando lo veas venir, escóndete.', 'Cuando lo veas venir, escóndete.']],
    multa: [['multa', 'La primera es de aviso.', 'La primera es de aviso.']],
    etapa2: [['etapa2a', 'Un armario viejo. Amor a primera vista.', 'Un rincón libre. Amor a primera vista.'], ['etapa2b', 'Toca una maceta: planta, riega y cosecha.', 'Toca una maceta: planta, riega y cosecha.']],
    yaya: [['yaya', '«Quita, que tú las ahogas»', '«Quita, que tú las ahogas»']],
    etapa3: [['etapa3a', 'Un piso para ti solo. Bueno, y para ellas.', 'Una terraza para ti solo. Bueno, y para ellas.'], ['etapa3b', 'Aquí la gente llama y encarga. Mira los pedidos.', 'Aquí la gente llama y encarga. Mira los pedidos.']],
    etapa4: [['etapa4a', 'Una nave. ¿Quién va a llenar esto?', 'Una nave. ¿Quién va a llenar esto?'], ['etapa4b', 'La cuadrilla. Cobran por horas y descansan por días.', 'La cuadrilla. Cobran por horas y descansan por días.']],
    etapa5: [['etapa5a', 'Tienes una bata. Ya eres científico.', 'Tienes una bata. Ya eres confitero.'], ['etapa5b', 'Nadie sabe cómo funciona, pero sale género.', 'Nadie sabe cómo funciona, pero salen gominolas.']],
    etapa6: [['etapa6a', 'Cuatro zonas. Todas tuyas, si pagas.', 'Cuatro puestos. Todos tuyos, si pagas.'], ['etapa6b', 'Ellos venden, tú miras. Se quedan una comisión.', 'Ellos venden, tú miras. Se quedan una comisión.']],
    etapa7: [['etapa7a', 'Sillón grande, gato y negocios. Ya está.', 'Sillón grande, gato y negocios. Ya está.'], ['etapa7b', 'Pero hay otro. Y tiene muy mala verdura.', 'Pero hay otro. Y tiene muy mala verdura.']],
    chispas: [['chispas', '«Tranquilo, el rojo con el azul»', '«Tranquilo, el rojo con el azul»']], rayo: [['rayo', '«Llego en cinco minutos»', '«Llego en cinco minutos»']],
    primo: [['primo', '«Confía en mí, que somos familia»', '«Confía en mí, que somos familia»']], gestora: [['gestora', '«¿Y esto? Dietas. ¿Y esto? Más dietas»', '«¿Y esto? Dietas. ¿Y esto? Más dietas»']],
    calor: [['calor', 'El Calor sube si vendes mucho. A 100, redada.', 'Los avisos suben si vendes mucho. A 100, inspección.']], redada: [['redada', 'Se llevan parte del almacén. Las mejoras, no.', 'Se llevan parte del almacén. Las mejoras, no.']],
    tapadera: [['tapadera', 'Nunca un calcetín dio tanto dinero.', 'Nunca un calcetín dio tanto dinero.']],
    gana: [['asalto_gana', 'Territorio tuyo: ganas un 20 % más en todo.', 'Zona tuya: ganas un 20 % más en todo.']], pierde: [['asalto_pierde', 'Esta vez, no. Te devuelven parte del dinero.', 'Esta vez, no. Te devuelven parte del dinero.']],
    final: [['etapa7b', '«¡Esto no quedará así!»', '«¡Esto no quedará así!»'], ['final', 'Ha quedado así.', 'Ha quedado así.']], ciudad: [['ciudad', 'Ciudad nueva. Aquí ya te respetan.', 'Ciudad nueva. Aquí ya te respetan.'], ['respeto', 'Gasta el Respeto en la pestaña Ciudad.', 'Gasta el Respeto en la pestaña Ciudad.']],
    etapa8: [['etapa8a', 'Una isla. Por motivos fiscales.', 'Una isla. Por motivos de playa.'], ['etapa8b', 'El volcán echa helado. No preguntes.', 'El volcán echa helado. No preguntes.']],
    etapa9: [['etapa9a', 'La Tierra se queda pequeña.', 'La Tierra se queda pequeña.'], ['etapa9b', 'Un pequeño paso para ti, un gran negocio.', 'Un pequeño paso para ti, un gran huerto.']],
    z_submarino: [['submarino', '«Glu, glu. Eso es que sí»', '«Glu, glu. Eso es que sí»']], z_marcianos: [['marcianos', '«Bip. Póngame cuarto y mitad»', '«Bip. Póngame cuarto y mitad»']], c_estatua: [['estatua', 'Modestia aparte.', 'Modestia aparte.']]
  };
  const quieto = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const eur = n => L.abrevia(n) + ' €';

  /* ---- sonido: pitidos cortos hechos al vuelo ---- */
  let ac = null;
  const NOTAS = { toca: [[330, 0, .05]], pilla: [[260, 0, .05], [350, .05, .06]], venta: [[880, 0, .05], [1320, .05, .09]], compra: [[523, 0, .06], [659, .06, .06], [784, .12, .1]], hito: [[523, 0, .08], [659, .08, .08], [784, .16, .08], [1047, .24, .2]],
    no: [[150, 0, .09]], cosecha: [[420, 0, .05], [630, .05, .08]], riego: [[700, 0, .03], [560, .04, .04]], aviso: [[988, 0, .1], [740, .13, .1], [988, .26, .1]], multa: [[300, 0, .13], [220, .13, .24]], esquiva: [[590, 0, .07], [880, .08, .14]] };
  function suena(n){
    if(!J || !J.p.sonido || document.hidden) return;
    try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state === 'suspended') ac.resume();
      for(const [f, t, d] of NOTAS[n] || []){ const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(.035, s); g.gain.exponentialRampToValueAtTime(.0005, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02); } }catch(e){}
  }

  /* ---- montar y desmontar ---- */
  function mount(el, api){
    if(J) cierra(true);
    TrapiArte.init();
    const j = J = { el, api, p: null, chispas: [], cola: [], lugar: 1, tab: 'mej', mT: 0, lT: 0, brillo: {}, temp: [], cache: {}, avisos: [], ult: 0, reloj: 0, gT: 0, nubeT: 0, din: 0, raf: 0, vineta: false, disc: api.discreto(), firma: '' };
    toma(api.guardado.leer());
    monta();
    j.onVis = () => { if(J !== j) return; if(document.hidden){ guarda(true); cancelAnimationFrame(j.raf); j.raf = 0; } else arranca(); };
    j.onSal = () => { if(J === j) guarda(true); };
    document.addEventListener('visibilitychange', j.onVis); window.addEventListener('pagehide', j.onSal);
    arranca();
    if(!j.p.vistos.intro) vinetas('intro');
  }
  // carga un guardado y apunta lo ganado mientras no estabas
  function toma(txt){
    J.p = (txt && L.carga(txt)) || L.nueva(); J.din = J.p.dinero; J.ult = Date.now(); J.lugar = J.p.etapa; J.cola = [];
    const seg = J.p.visto ? (Date.now() - J.p.visto) / 1000 : 0;
    pasado(seg);
  }
  function pasado(seg){
    if(seg < C.offline.minSegundos){ if(seg > 0) L.avanza(J.p, seg, {}); return; }
    const r = L.vuelve(J.p, seg); if(r.e >= 1) J.avisos.push(r);
  }
  function cierra(guardar){
    const j = J; if(!j) return; if(guardar) guarda(true);
    cancelAnimationFrame(j.raf); j.temp.forEach(clearTimeout); document.removeEventListener('visibilitychange', j.onVis); window.removeEventListener('pagehide', j.onSal);
    J = null; document.querySelectorAll('.tj-vin').forEach(x => x.remove()); j.el.innerHTML = '';
  }
  function guarda(nube){
    if(!J) return; const p = J.p, s = L.guarda(p, Date.now()), meta = { r: p.r, l: p.l, u: p.u }; J.gT = 0;
    J.api.guardado.local(meta, s);
    if(nube || J.nubeT >= C.nubeCada){ J.nubeT = 0; J.api.guardado.nube(meta, s); }
  }
  const luego = (f, ms) => { const j = J; j.temp.push(setTimeout(() => { if(J === j) f(); }, ms)); };

  /* ---- bucle: la lógica va por tiempo real; el dibujo solo si se ve ---- */
  function arranca(){ if(J && !J.raf && !document.hidden){ J.raf = requestAnimationFrame(bucle); } }
  function bucle(){
    const j = J; if(!j) return; j.raf = requestAnimationFrame(bucle);
    const ahora = Date.now(), d = Math.max(0, (ahora - j.ult) / 1000); if(d < .03) return; j.ult = ahora;
    L.ponMisiones(j.p, dia()); const visto = j.caja.offsetParent !== null, libre = visto && !j.api.bloqueado() && !j.vineta;
    if(d >= C.offline.minSegundos) pasado(d);
    else L.avanza(j.p, d, { patrulla: libre && d < 1 }).forEach(e => suceso(e, visto));
    j.reloj += d; j.gT += d; j.nubeT += d; if(j.gT >= C.guardarCada) guarda(false);
    if(!visto) return;
    if(j.avisos.length && libre) fuera(j.avisos.shift());
    if((j.lT += d) > 1){ j.lT = 0; premios(); }
    pinta(d); refresca(d);
  }

  const dia = () => { const f = new Date(Date.now()); return f.getFullYear() + '-' + (f.getMonth() + 1) + '-' + f.getDate(); };
  function premios(){
    const n = L.mirarLogros(J.p); if(!n.length) return; suena('hito'); const h = n.reduce((a, k) => a + C.logros[k][3], 0);
    J.api.toast(n.length > 1 ? `${n.length} logros nuevos: +${h} hojas` : `Logro: ${C.logros[n[0]][2]} (+${h} ${h === 1 ? 'hoja' : 'hojas'})`); guarda(false);
  }

  /* ---- estructura ---- */
  const t = k => T[k][J.disc ? 1 : 0], par = a => a[J.disc ? 1 : 0];
  const $q = s => J.el.querySelector(s);
  function icono(cv, id){ const s = TrapiArte.sprite(id, { discreto: J.disc }); if(cv.dataset.id === id + J.disc) return; cv.dataset.id = id + J.disc; cv.width = s.width; cv.height = s.height; cv.className = 'px'; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(s, 0, 0); }
  const iconos = () => J.el.querySelectorAll('canvas[data-i]').forEach(c => icono(c, c.dataset.i));
  const TABS = { mej: ['Mejoras', 1], neg: ['Pedidos', 3], ciu: ['Ciudad', 6], ret: ['Retos', 1], tie: ['Tienda', 1] };
  const hay = k => TABS[k][1] <= J.p.etapa || (k === 'ciu' && J.p.respeto > 0);
  function monta(){
    const p = J.p; J.cache = {};
    J.el.innerHTML = `<div class="tj"><div class="tj-dos"><div class="tj-izq">
      <div class="tj-top"><div class="tj-din"><canvas data-i="moneda"></canvas><div><b id="tjDin" aria-live="off"></b><small id="tjRit"></small></div></div><button class="tj-ico tj-hoj" id="tjHoj" aria-label="Hojas doradas: abrir la tienda"><canvas data-i="hoja"></canvas><b></b></button><button class="tj-ico" id="tjSon" aria-label="Sonido"><canvas></canvas></button></div>
      <div class="tj-esc"><canvas class="px" id="tjCan" width="${TrapiArte.W}" height="${TrapiArte.H}"></canvas><canvas class="px fx" id="tjFx" width="${TrapiArte.W}" height="${TrapiArte.H}"></canvas>
        <div class="tj-lug"><button id="tjAnt" aria-label="Lugar anterior">‹</button><span id="tjLug"></span><button id="tjSig" aria-label="Lugar siguiente">›</button></div><div class="tj-pots" id="tjPot"></div>
        <div class="tj-alerta hidden" id="tjAle" role="alert"><span></span><i><u></u></i></div><div class="tj-ev hidden" id="tjEv" role="alertdialog"></div></div>
      <div class="tj-acc"><button class="tj-b" id="tjPil"><canvas data-i="comprar"></canvas><span>${t('pillar')}</span><small></small></button><button class="tj-b ven" id="tjVen"><u></u><canvas data-i="vender"></canvas><span>Vender</span><small></small></button><button class="tj-b esc" id="tjEsc" aria-pressed="false"><canvas data-i="escondite"></canvas><span></span></button></div>
      <div class="tj-habs" id="tjHab"></div>
      <div class="tj-alm" id="tjAlm"><span>Almacén</span><div><u></u></div><b></b></div>
      <div class="tj-alm tj-cal" id="tjCal"><span>${t('calor')}</span><div><u></u></div><button id="tjBaj" aria-pressed="false">${t('bajo')}</button></div></div>
      <div class="tj-der"><div class="tj-tabs" id="tjTab" role="tablist"></div><div id="tjPanel"></div>
      <div class="tj-pie">Todo es inventado. No usa nada de tu registro ni dinero real.</div></div></div></div>`;
    J.caja = $q('.tj'); J.cx = $q('#tjCan').getContext('2d'); J.fx = $q('#tjFx').getContext('2d'); J.cx.imageSmoothingEnabled = J.fx.imageSmoothingEnabled = false;
    $q('#tjPil').onclick = pilla; $q('#tjVen').onclick = vende; $q('#tjEsc').onclick = () => { L.esconde(p, !p.rt.escondido); suena('toca'); hunde($q('#tjEsc')); };
    $q('#tjSon').onclick = () => { p.sonido = !p.sonido; suena('toca'); }; $q('#tjHoj').onclick = () => abre('tie');
    $q('#tjBaj').onclick = () => { p.bajo = !p.bajo; suena('toca'); hunde($q('#tjBaj')); }; $q('#tjAnt').onclick = () => ve(J.lugar - 1); $q('#tjSig').onclick = () => ve(J.lugar + 1);
    $q('#tjCan').onpointerdown = tocaEscena; listas();
  }
  function ve(n){ if(n < 1 || n > J.p.etapa || n === J.lugar) return; J.lugar = n; J.v = null; suena('toca'); if(J.tab === 'mej') pestana(); refresca(); }
  function abre(k){ if(!hay(k)) return; J.tab = k; suena('toca'); listas(); }
  function listas(){   // lo que cambia al pasar de etapa
    $q('#tjTab').innerHTML = Object.keys(TABS).filter(k => hay(k)).map(k => `<button role="tab" data-t="${k}" aria-selected="${k === J.tab}" class="${k === J.tab ? 'on' : ''}">${TABS[k][0]}</button>`).join('');
    $q('#tjTab').querySelectorAll('button').forEach(b => b.onclick = () => abre(b.dataset.t)); pestana();
  }
  function pestana(){ J.mej = {}; J.cache = {}; $q('#tjPanel').innerHTML = ''; PON[J.tab]($q('#tjPanel')); iconos(); refresca(); }
  const ef = m => Array.isArray(m.efecto) ? par(m.efecto) : m.efecto;
  const PON = {
    mej(el){
      const p = J.p, n = J.lugar;
      el.innerHTML = `${p.etapa > 1 ? `<div class="tj-chips">${Array.from({ length: p.etapa }, (_, i) => `<button data-n="${i + 1}" class="${i + 1 === n ? 'on' : ''}">${par(C.etapas[i + 1].nombre)}</button>`).join('')}</div>` : ''}<div id="tjSem"></div>
      <div class="tj-h"><h3>${par(C.etapas[n].nombre)}</h3><div class="tj-lote" id="tjLot">${[[1, 'x1'], [10, 'x10'], ['max', 'Máx']].map(([v, x]) => `<button data-l="${v}">${x}</button>`).join('')}</div></div>
      <div class="tj-mej" id="tjMej">${Object.keys(M).filter(k => M[k].etapa === n).map(k => `<button class="tj-m" data-m="${k}"><canvas></canvas><span><b>${par(M[k].nombre)}<em></em></b><small>${ef(M[k])}</small>${M[k].frase ? `<small class="fr">${[].concat(M[k].frase)[J.disc ? 1 : 0] || M[k].frase}</small>` : ''}${M[k].costes ? '' : '<div class="tj-hito"><u></u></div>'}</span><span class="tj-pre"><span></span><small></small></span></button>`).join('')}</div><button class="tj-sube" id="tjSub"></button>`;
      el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => ve(+b.dataset.n)); const on = el.querySelector('.tj-chips .on'); if(on) on.parentNode.scrollLeft = on.offsetLeft - 90;
      $q('#tjLot').onclick = e => { const b = e.target.closest('[data-l]'); if(b){ p.lote = b.dataset.l === 'max' ? 'max' : +b.dataset.l; suena('toca'); refresca(); } }; $q('#tjSub').onclick = subeEtapa;
      el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => compraMejora(b.dataset.m); J.mej[b.dataset.m] = { b, cv: b.querySelector('canvas'), n: b.querySelector('em'), pre: b.querySelector('.tj-pre'), c: b.querySelector('.tj-pre span'), x: b.querySelector('.tj-pre small'), h: b.querySelector('.tj-hito u') }; });
      const vs = n > 1 && n < 5 ? L.VAR.filter(v => P[v].etapa <= p.etapa) : [];
      $q('#tjSem').innerHTML = vs.length ? `<div class="tj-h"><h3>${t('semillas')}</h3></div><div class="tj-sem">${vs.map(v => `<button class="tj-s" data-v="${v}"><canvas data-i="${v}"></canvas><span>${par(P[v].nombre)}</span><small></small></button>`).join('')}</div>` : '';
      $q('#tjSem').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const r = L.variedad(p, b.dataset.v); if(!r) return niega(b); suena(r.nueva ? 'hito' : 'toca'); hunde(b); if(r.nueva) guarda(false); });
    },
    neg(el){
      el.innerHTML = `<div class="tj-h"><h3>Pedidos</h3></div><p class="tj-txt">Pagan más que la calle. Lo encargado se aparta solo.</p><div class="tj-mej">${[0, 1, 2].map(i => `<div class="tj-m tj-ped" data-p="${i}"><canvas></canvas><span><b></b><small></small><div class="tj-hito"><u></u></div></span><button class="tj-pre"></button></div>`).join('')}</div><p class="tj-txt" id="tjRay"></p>`;
      el.querySelectorAll('[data-p]').forEach((b, i) => b.querySelector('button').onclick = () => { const q = b.querySelector('button'), e = L.entrega(J.p, i); if(!e) return niega(q); hunde(q); cobrado(e); guarda(false); });
    },
    ciu(el){
      el.innerHTML = `${J.p.etapa >= 7 ? `<div class="tj-h"><h3>Territorios</h3><b class="tj-fue" id="tjFue"></b></div><div class="tj-mej">${C.territorios.lista.map((x, i) => `<div class="tj-m" data-a="${i}"><canvas data-i="${x.jefe ? 'berenjena' : 'territorio'}"></canvas><span><b>${par(x.nombre)}</b><small></small><div class="tj-hito"><u></u></div></span><button class="tj-pre"></button></div>`).join('')}</div>` : ''}
      <div class="tj-h"><h3>Cambiar de ciudad</h3></div><div class="tj-m tj-ciu"><canvas data-i="ciudad"></canvas><span><b id="tjRes"></b><small>Empiezas de cero, pero el Respeto sube un ${C.prestigio.por * 100} % cada uno todo lo que ganes, para siempre. Guardas hojas, logros y lo de la tienda.</small></span></div><button class="tj-sube" id="tjMud"></button>
      <div class="tj-h"><h3>Árbol de Respeto</h3><b class="tj-fue" id="tjLib"></b></div><p class="tj-txt">Ventajas para siempre. Gastar Respeto no te quita lo que ya suma.</p><div class="tj-mej">${Object.keys(C.arbol).map(k => `<div class="tj-m" data-r="${k}"><canvas data-i="${k}"></canvas><span><b>${C.arbol[k].nombre}<em></em></b><small>${C.arbol[k].efecto}</small></span><button class="tj-pre"></button></div>`).join('')}</div>`;
      el.querySelectorAll('[data-r]').forEach(b => b.querySelector('button').onclick = () => { const q = b.querySelector('button'); if(!L.crece(J.p, b.dataset.r)) return niega(q); hunde(q); suena('hito'); refresca(); guarda(true); });
      el.querySelectorAll('[data-a]').forEach((b, i) => b.querySelector('button').onclick = () => { const q = b.querySelector('button'); if(!L.asalta(J.p, i)) return niega(q); hunde(q); suena('aviso'); ve(7); guarda(false); }); $q('#tjMud').onclick = mudanza;
    },
    ret(el){
      const p = J.p; L.ponMisiones(p, dia());
      el.innerHTML = `<div class="tj-h"><h3>Misiones de hoy</h3></div><div class="tj-mej">${p.misiones.lista.map((m, i) => `<div class="tj-m" data-q="${i}"><canvas data-i="mision"></canvas><span><b>${C.misiones.lista[m.id][0][0].replace('#', C.misiones.lista[m.id][1])}</b><small></small><div class="tj-hito"><u></u></div></span><button class="tj-pre"></button></div>`).join('')}</div>
      <div class="tj-h"><h3>Logros</h3></div><div class="tj-log">${Object.keys(C.logros).map(k => `<div data-k="${k}"><canvas data-i="logro"></canvas><b>${C.logros[k][2]}</b><small></small></div>`).join('')}</div>`;
      el.querySelectorAll('[data-q]').forEach((b, i) => b.querySelector('button').onclick = () => { const q = b.querySelector('button'), r = L.cobraMision(p, i); if(!r) return niega(q); hunde(q); suena('hito'); J.api.toast(`+${r.hojas} hojas`); guarda(false); });
      J.dia = p.misiones.dia;
    },
    tie(el){
      const g = (tit, ks) => `<div class="tj-h"><h3>${tit}</h3></div><div class="tj-log tj-tie">${ks.map(k => `<button data-c="${k}"><canvas data-i="${k}"></canvas><b>${par(C.tienda[k].nombre)}</b>${C.tienda[k].efecto ? `<small>${C.tienda[k].efecto}</small>` : ''}<em class="tj-pre"></em></button>`).join('')}</div>`, ks = Object.keys(C.tienda);
      el.innerHTML = `<p class="tj-txt">Las hojas doradas salen de los logros y las misiones. No se compran.</p>` + g('Para un rato', ks.filter(k => C.tienda[k].dura)) + g('Para presumir', ks.filter(k => !C.tienda[k].dura));
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const r = L.tienda(J.p, b.dataset.c); if(!r) return niega(b); hunde(b); suena(r.compra ? 'hito' : 'toca'); refresca(); guarda(false); });
    }
  };

  /* ---- refresco de textos: solo toca el DOM si algo cambia ---- */
  function pon(k, el, prop, v){ if(J.cache[k] === v) return; J.cache[k] = v; if(prop === 'text') el.textContent = v; else if(prop === 'x') el.style.transform = `scaleX(${v})`; else el.classList.toggle(prop, v); }
  const cien = v => Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
  function refresca(d){
    const p = J.p, r = p.rt, g = r.guardia, mejor = L.mejorProd(p);
    J.din += (p.dinero - J.din) * (quieto() ? 1 : .35); if(Math.abs(p.dinero - J.din) < .05 + p.dinero * .002) J.din = p.dinero;
    pon('din', $q('#tjDin'), 'text', eur(J.din)); const rit = L.ritmo(p); pon('rit', $q('#tjRit'), 'text', rit ? eur(rit) + '/s sin tocar nada' : 'Vende a mano para empezar');
    if(J.cache.son !== p.sonido){ J.cache.son = p.sonido; icono($q('#tjSon canvas'), p.sonido ? 'sonido' : 'silencio'); $q('#tjSon').setAttribute('aria-pressed', p.sonido); }
    pon('lug', $q('#tjLug'), 'text', par(C.etapas[J.lugar].nombre)); pon('lga', $q('#tjAnt'), 'hidden', p.etapa < 2); pon('lgs', $q('#tjSig'), 'hidden', p.etapa < 2); pon('lgA', $q('#tjAnt'), 'no', J.lugar < 2); pon('lgS', $q('#tjSig'), 'no', J.lugar >= p.etapa);
    pon('hoj', $q('#tjHoj b'), 'text', L.abrevia(p.hojas));
    // almacén y botones
    const oc = L.ocupado(p), cap = L.capacidad(p), lb = Math.floor(L.libre(p)), n = Math.min(lb, Math.floor(p.dinero / P.colega.compra)), fia = !n && !oc;
    pon('almx', $q('#tjAlm u'), 'x', cien(oc / cap)); pon('almt', $q('#tjAlm b'), 'text', `${L.abrevia(oc)}/${L.abrevia(cap)}`); pon('alml', $q('#tjAlm'), 'lleno', lb < 1);
    pon('pilt', $q('#tjPil small'), 'text', lb < 1 ? t('lleno') : fia ? t('fia') : n ? `${L.abrevia(n)} por ${eur(n * P.colega.compra)}` : 'Sin dinero'); pon('piln', $q('#tjPil'), 'no', r.escondido || lb < 1 || (!n && !fia));
    pon('venx', $q('#tjVen u'), 'x', r.venta ? cien(r.venta.t / r.venta.dur) : 0); pon('vent', $q('#tjVen small'), 'text', r.venta ? eur(r.venta.n * L.precio(p, r.venta.prod)) : mejor ? '+' + eur(Math.min(L.porVenta(p), L.suelto(p, mejor)) * L.precio(p, mejor)) : t(oc ? 'guardado' : 'sin')); pon('venn', $q('#tjVen'), 'no', r.escondido || (!r.venta && !mejor));
    pon('esct', $q('#tjEsc span'), 'text', r.escondido ? 'Salir' : g ? '¡Ya!' : 'Escondite'); pon('esco', $q('#tjEsc'), 'on', r.escondido); pon('escy', $q('#tjEsc'), 'ya', !!g && !r.escondido);
    if(J.cache.escA !== r.escondido){ J.cache.escA = r.escondido; $q('#tjEsc').setAttribute('aria-pressed', r.escondido); }
    // guardia
    pon('aleh', $q('#tjAle'), 'hidden', !g && !r.redada); if(r.redada){ pon('alet', $q('#tjAle span'), 'text', t('redada')); pon('aleo', $q('#tjAle'), 'ok', false); pon('alex', $q('#tjAle u'), 'x', cien(1 - r.redada.t / C.calor.dura)); } else if(g){ pon('alet', $q('#tjAle span'), 'text', g.estado === 'ronda' ? t('ronda') : r.escondido ? 'Escondido. Ni respires' : t('aviso')); pon('aleo', $q('#tjAle'), 'ok', r.escondido); pon('alex', $q('#tjAle u'), 'x', cien(1 - g.t / g.dur)); }
    // Calor, evento y potenciadores
    pon('calh', $q('#tjCal'), 'hidden', p.etapa < C.calor.etapa); pon('calx', $q('#tjCal u'), 'x', cien(p.calor / 100)); pon('cala', $q('#tjCal'), 'lleno', p.calor > 70); pon('calb', $q('#tjBaj'), 'on', p.bajo);
    if(J.cache.bajA !== p.bajo){ J.cache.bajA = p.bajo; $q('#tjBaj').setAttribute('aria-pressed', p.bajo); }
    evento(r.evento);
    if(d && (J.mT += d) < .1) return; J.mT = 0;   // lo demás, diez veces por segundo
    const ps = Object.keys(p.pots), fp = ps.join() + J.disc; if(J.cache.pots !== fp){ J.cache.pots = fp; $q('#tjPot').innerHTML = ps.map(k => `<span><canvas data-i="${k}"></canvas><b></b></span>`).join(''); iconos(); }
    habilidades();
    ps.forEach((k, i) => pon('pot' + i, $q('#tjPot').children[i].lastChild, 'text', reloj(p.pots[k])));
    for(const b of $q('#tjTab').children) pon('tab' + b.dataset.t, b, 'ojo', b.dataset.t !== J.tab && llama(b.dataset.t));
    AL[J.tab](p, r);
  }
  const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const puede = k => { const c = L.compra(J.p, k, 1); return c.n > 0 && c.coste <= J.p.dinero; };
  // qué pestañas tienen algo que hacer ahora
  const llama = k => { const p = J.p; return k === 'neg' ? p.pedidos.some(x => p.almacen[x.prod] >= x.n) : k === 'ret' ? p.misiones.lista.some(m => !m.cobrada && L.avance(p, m) >= C.misiones.lista[m.id][1]) : k === 'ciu' ? Object.keys(C.arbol).some(x => L.respetoLibre(p) >= C.arbol[x].costes[L.rama(p, x)]) || p.etapa >= 7 && !p.rt.asalto && C.territorios.lista.some((x, i) => !p.territorios[i] && p.dinero >= x.coste && L.opcionAsalto(p, i) > .6 && (!x.jefe || L.nTerr(p) === 4)) : false; };
  const AL = {
    mej(p){
      for(const l of $q('#tjLot').children) pon('lot' + l.dataset.l, l, 'on', String(p.lote) === l.dataset.l);
      J.el.querySelectorAll('.tj-chips button').forEach(b => { const n = +b.dataset.n; pon('chip' + n, b, 'ojo', n !== J.lugar && Object.keys(M).some(k => M[k].etapa === n && puede(k))); });
      for(const k in J.mej){ const o = J.mej[k], c = L.compra(p, k, p.lote), nv = p.niveles[k], m = M[k], sg = nv + (c.tope ? 0 : 1);
        icono(o.cv, k === 'armario' ? (sg > 3 ? 'almacen' + sg : k) : m.niveles ? k + Math.min(m.por.length, sg + 1) : k);
        pon(k + 'n', o.n, 'text', m.niveles ? m.niveles[nv] : k === 'macetas' || k === 'tiestos' ? `${nv + 1} en total` : nv ? 'nv. ' + nv : '');
        pon(k + 'c', o.c, 'text', c.tope ? 'Tope' : c.etapa ? 'Más adelante' : eur(c.coste)); pon(k + 'x', o.x, 'text', c.etapa ? par(C.etapas[c.etapa].nombre) : !c.tope && c.n > 1 ? '+' + c.n : ''); pon(k + 'm', o.pre, 'max', c.tope); pon(k + 'o', o.pre, 'no', !c.tope && (!!c.etapa || c.coste > p.dinero)); pon(k + 'l', o.pre, 'luego', !!c.etapa);
        if(o.h){ const a = [0, ...C.hitos].filter(h => h <= nv).pop(), s = C.hitos.find(h => h > nv && h <= L.maximo(k)); pon(k + 'h', o.h, 'x', s ? cien((nv - a) / (s - a)) : 1); } }
      J.el.querySelectorAll('.tj-s').forEach(b => { const v = b.dataset.v, si = !!p.variedades[v]; pon(v + 's', b, 'on', p.semilla === v); pon(v + 'k', b, 'cerr', !si); pon(v + 't', b.querySelector('small'), 'text', si ? `${eur(P[v].semilla)} · ${Math.ceil(L.tCrece(p, v))} s` : eur(P[v].desbloqueo)); });
      // siguiente etapa
      const e = C.etapas[p.etapa + 1]; pon('subh', $q('#tjSub'), 'hidden', !e); if(!e) return; pon('subn', $q('#tjSub'), 'no', p.dinero < e.coste);
      if(J.cache.subt !== p.etapa){ J.cache.subt = p.etapa; $q('#tjSub').innerHTML = `${par(e.nombre)}<small>${p.etapa < 4 ? 'Mudarte' : 'Abrirlo'} cuesta ${eur(e.coste)}</small>`; }
    },
    neg(p, r){
      J.el.querySelectorAll('[data-p]').forEach((b, i) => { const x = p.pedidos[i], k = 'pd' + i, q = b.querySelector('button'); pon(k + 'h', b, 'vacio', !x); pon(k + 'q', q, 'hidden', !x); icono(b.querySelector('canvas'), x ? x.prod : 'pedido'); const f = x ? x.n - p.almacen[x.prod] : 0;
        pon(k + 'b', b.querySelector('b'), 'text', x ? `${L.abrevia(x.n)} de ${par(P[x.prod].nombre)}` : 'Esperando que alguien llame'); pon(k + 's', b.querySelector('small'), 'text', x ? (f > 0 ? `Faltan ${L.abrevia(f)} · ` : 'Listo · ') + 'caduca en ' + reloj(x.t) : ''); pon(k + 'x', b.querySelector('u'), 'x', x ? cien(p.almacen[x.prod] / x.n) : 0); if(x){ pon(k + 'e', q, 'text', eur(L.pagoPedido(p, x))); pon(k + 'n', q, 'no', f > 0); } });
      pon('ray', $q('#tjRay'), 'text', p.niveles.rayo ? (r.entrega ? 'Rayo va de camino con un pedido.' : 'Rayo está esperando a que haya un pedido listo.') : p.etapa >= 4 ? 'En La nave puedes fichar a alguien que los reparta.'.replace('La nave', par(C.etapas[4].nombre)) : 'Toca el precio cuando esté listo para entregarlo.');
    },
    ciu(p, r){
      if(p.etapa >= 7){ pon('fue', $q('#tjFue'), 'text', 'Fuerza ' + L.fuerza(p));
        J.el.querySelectorAll('[data-a]').forEach((b, i) => { const x = C.territorios.lista[i], a = r.asalto, si = p.territorios[i], mio = a && a.i === i, k = 'tr' + i, q = b.querySelector('button'), cierra = x.jefe && L.nTerr(p) < 4;
          pon(k + 's', b.querySelector('small'), 'text', si ? 'Es tuyo: +20 % a todo' : mio ? 'La banda está en ello...' : cierra ? t('berenjena') : `${Math.round(L.opcionAsalto(p, i) * 100)} % de que salga bien. Si no, recuperas el ${C.territorios.devuelve * 100} %`); pon(k + 'x', b.querySelector('u'), 'x', si ? 1 : mio ? cien(a.t / a.dur) : 0);
          pon(k + 'q', q, 'text', si ? 'Tuyo' : mio ? reloj(a.dur - a.t) : eur(x.coste)); pon(k + 'm', q, 'max', !!si); pon(k + 'n', q, 'no', !si && (!!a || cierra || p.dinero < x.coste)); }); }
      const g = L.respetoGana(p), b = C.prestigio; pon('res', $q('#tjRes'), 'text', `Respeto: ${p.respeto}` + (p.respeto ? ` (+${Math.round(p.respeto * b.por * 100)} %)` : '')); pon('mudn', $q('#tjMud'), 'no', g < 1);
      const s = g ? `Mudarte: +${g} de Respeto` : 'Aún no te conocen lo suficiente'; if(J.cache.mud !== s){ J.cache.mud = s; $q('#tjMud').innerHTML = `${s}<small>${p.etapa < b.etapa ? 'Podrás mudarte al llegar a ' + par(C.etapas[b.etapa].nombre) : `El siguiente punto, al ganar ${eur(b.base * (g + 1) * (g + 1))} en esta ciudad`}</small>`; }
      pon('lib', $q('#tjLib'), 'text', `${L.respetoLibre(p)} para gastar`);
      J.el.querySelectorAll('[data-r]').forEach(o => { const k = o.dataset.r, x = C.arbol[k], n = L.rama(p, k), q = o.querySelector('button'), tope = n >= x.costes.length; pon('rn' + k, o.querySelector('em'), 'text', n ? `${n} de ${x.costes.length}` : ''); pon('rc' + k, q, 'text', tope ? 'Tope' : `${x.costes[n]} de Respeto`); pon('rm' + k, q, 'max', tope); pon('ro' + k, q, 'no', !tope && L.respetoLibre(p) < x.costes[n]); });
    },
    ret(p){
      if(J.dia !== p.misiones.dia) return pestana();
      p.misiones.lista.forEach((m, i) => { const b = J.el.querySelector(`[data-q="${i}"]`), q = b.querySelector('button'), a = L.avance(p, m), n = C.misiones.lista[m.id][1]; pon('ms' + i, b.querySelector('small'), 'text', `${a} de ${n}`); pon('mx' + i, b.querySelector('u'), 'x', cien(a / n)); pon('mq' + i, q, 'text', m.cobrada ? 'Hecha' : `+${C.misiones.hojas} hojas`); pon('mm' + i, q, 'max', m.cobrada); pon('mn' + i, q, 'no', !m.cobrada && a < n); });
      J.el.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, [q, n, , h] = C.logros[k], si = !!p.logros[k]; pon('lg' + k, b, 'cerr', !si); pon('lt' + k, b.querySelector('small'), 'text', si ? 'Conseguido' : (q === 'etapa' ? 'Llega a ' + par(C.etapas[n].nombre) : `${L.abrevia(L.medida(p, q))} de ${n} ${[].concat(QUE[q])[J.disc ? 1 : 0] || QUE[q]}`) + ` · +${h}`); });
    },
    tie(p){
      J.el.querySelectorAll('[data-c]').forEach(b => { const k = b.dataset.c, x = C.tienda[k], e = b.querySelector('em'), si = !!p.tengo[k], on = si && p.puesto[k.split('_')[0]] === k; pon('tn' + k, e, 'text', p.pots[k] ? reloj(p.pots[k]) : on ? 'Quitar' : si ? 'Poner' : `${x.hojas} hojas`); pon('tm' + k, e, 'max', si || !!p.pots[k]); pon('to' + k, b, 'on', on); pon('tk' + k, e, 'no', !si && p.hojas < x.hojas); });
    }
  };
  const QUE = { ventas: 'ventas a mano', cosechas: 'cosechas', esquivas: 'patrullas esquivadas', pelos: 'esquivas justas', pedidos: 'pedidos', multas: 'multas', redadas: ['redadas', 'inspecciones'], territorios: 'territorios', mudanzas: 'mudanzas', habilidades: 'habilidades', eventos: 'decisiones', estatua: 'niveles de la estatua', arbol: 'ventajas del árbol' };

  /* ---- habilidades de los personajes ---- */
  function habilidades(){
    const p = J.p, hs = L.habilidades(p), f = hs.join() + J.disc; if(J.cache.habs !== f){ J.cache.habs = f; $q('#tjHab').innerHTML = hs.map(k => `<button data-h="${k}" aria-label="${C.habilidades[k].nombre}: ${C.habilidades[k].efecto}"><u></u><canvas data-i="h_${k}"></canvas><small></small></button>`).join(''); iconos();
      $q('#tjHab').querySelectorAll('button').forEach(b => b.onclick = () => habilidad(b.dataset.h, b)); }
    hs.forEach((k, i) => { const b = $q('#tjHab').children[i], w = p.habs[k] || 0, e = p.rt.ef[k] || 0, x = C.habilidades[k]; pon('hx' + k, b.firstChild, 'x', e ? cien(e / x.dura) : 0); pon('ht' + k, b.lastChild, 'text', e ? Math.ceil(e) + ' s' : w ? reloj(w) : x.nombre); pon('hn' + k, b, 'no', w > 0 && !e); pon('ho' + k, b, 'on', e > 0); });
  }
  function habilidad(k, b){
    const x = C.habilidades[k], r = L.usa(J.p, k); if(!r){ niega(b); if(!J.p.habs[k]) J.api.toast(J.p.rt.escondido ? 'Escondido no se puede' : k === 'rayo' ? 'No hay pedidos que entregar' : k === 'yaya' ? 'No hay plantas o no queda sitio' : k === 'banda' ? 'No hace falta' : 'Ahora no'); return; }
    hunde(b); suena('hito'); const pt = puntos().prota; salta(pt, 12, r.e ? 'moneda' : ['#ffc83d', '#fff4dc', '#6a4cff']); numero(r.e ? '+' + eur(r.e) : r.n ? '+' + L.abrevia(r.n) : `¡${x.nombre}!`, pt, r.e ? '' : 'item');
    if(!J.p.vistos['h_' + k]){ J.p.vistos['h_' + k] = 1; J.api.toast(`${x.nombre}: ${k === 'banda' ? `-${x.frio} ${t('calor')}` : x.efecto.toLowerCase()}`); } refresca(); guarda(false);
  }

  /* ---- eventos con dos salidas ---- */
  function efecto(f){
    if(f.prob) return Math.round(f.prob * 100) + ' % de que salga bien'; const s = [], p = J.p; let e = 0;
    if(f.vende) for(const k in p.almacen) e += Math.floor(p.almacen[k] * f.vende) * L.precio(p, k) * f.paga; if(f.seg) e += f.seg > 0 ? f.seg * L.ingreso(p) : -Math.min(-f.seg * L.ingreso(p), p.dinero * .5);
    if(Math.abs(e) >= 1) s.push((e > 0 ? '+' : '-') + eur(Math.abs(e))); if(f.calor) s.push(`${f.calor > 0 ? '+' : '-'}${Math.abs(f.calor)} ${t('calor')}`); if(f.trato) s.push(`-30 % ${f.trato} s`); if(f.plantas) s.push('Crecen más tarde'); if(f.hojas) s.push(`+${f.hojas} hoja`); if(f.pierde) s.push(`-${Math.round(f.pierde * 100)} % del almacén`); return s.join(' · ') || 'Sin cambios';
  }
  function evento(ev){
    const o = $q('#tjEv'), id = ev ? ev.id : ''; if(J.cache.ev !== id){ J.cache.ev = id; o.classList.toggle('hidden', !ev); if(!ev){ o.innerHTML = ''; return; } const x = C.eventos.lista[id];
      o.innerHTML = `<canvas width="336" height="240"></canvas><p>${par(x.texto)}</p><i><u></u></i><div>${['a', 'b'].map(k => `<button data-o="${k}">${x[k][0]}<small>${efecto(x[k][1])}</small></button>`).join('')}</div>`;
      TrapiArte.vineta(o.firstChild.getContext('2d'), 336, 240, 'ev_' + id, { t: 1, discreto: J.disc, reducido: true }); anima(o, [{ transform: 'translateY(30px) scale(.9)' }, { transform: 'none' }], 300);
      o.querySelectorAll('button').forEach(b => b.onclick = () => { const r = L.decide(J.p, b.dataset.o); if(r) decidido(r); }); }
    if(ev) pon('evx', o.querySelector('i u'), 'x', cien(ev.t / C.eventos.dura));
  }
  function decidido(r){
    refresca(); const pt = puntos().prota; suena(r.bien === false ? 'no' : r.e > 0 ? 'venta' : 'toca'); if(r.e > 0) salta(pt, 10, 'moneda');
    const s = []; if(r.bien !== null) s.push(r.bien ? 'Ha colado' : 'No ha colado'); if(Math.abs(r.e) >= 1) s.push((r.e > 0 ? '+' : '-') + eur(Math.abs(r.e))); if(r.calor) s.push(`${r.calor > 0 ? '+' : '-'}${Math.abs(r.calor)} ${t('calor')}`); if(r.hojas) s.push(`+${r.hojas} hoja`); if(r.pierde) s.push('pierdes parte del almacén');
    if(s.length) J.api.toast(s.join(' · ')); guarda(false);
  }

  /* ---- escena y partículas ---- */
  function vista(){
    const p = J.p, r = p.rt, g = r.guardia, a = r.asalto, n = J.lugar, z = s => (p.puesto[s] || '').split('_')[1] || null;
    return { etapa: n, t: J.reloj, discreto: J.disc, reducido: quieto(), niveles: p.niveles, almacen: Math.min(1, L.ocupado(p) / L.capacidad(p)), vendiendo: r.venta ? Math.min(1, r.venta.t / r.venta.dur) : null, escondido: r.escondido,
      guardia: g ? { estado: g.estado, p: Math.min(1, g.t / g.dur) } : null, plantas: p.plantas.slice(n === 3 ? 4 : 0, n === 3 ? 8 : n < 3 ? 4 : 0).map(x => ({ variedad: x.variedad, fase: L.fase(p, x), lista: L.lista(p, x) })), brillo: J.brillo,
      calor: p.calor / 100, redada: r.redada ? Math.min(1, r.redada.t / C.calor.dura) : null, pedidos: p.pedidos.length, entrega: r.entrega ? Math.min(1, r.entrega.t / r.entrega.dur) : null, territorios: p.territorios.map(x => !!x), asalto: a ? { i: a.i, p: Math.min(1, a.t / a.dur) } : null, cosmeticos: { ropa: z('ropa'), mascota: z('mas'), adorno: z('ad') } };
  }
  function pinta(d){
    for(const k in J.brillo) if((J.brillo[k] -= d / .9) <= 0) delete J.brillo[k];
    TrapiArte.escena(J.cx, J.v = vista());
    const f = J.fx; if(!J.chispas.length && !J.sucio) return; f.clearRect(0, 0, TrapiArte.W, TrapiArte.H); J.sucio = J.chispas.length > 0;
    J.chispas = J.chispas.filter(c => (c.v -= d) > 0);
    for(const c of J.chispas){ c.x += c.dx * d; c.y += c.dy * d; c.dy += 260 * d; const x = Math.round(c.x), y = Math.round(c.y);
      if(c.s) f.drawImage(c.s, x - 5, y - 5, 10, 10); else { f.fillStyle = '#1d1b2e'; f.fillRect(x - 1, y - 1, 4, 4); f.fillStyle = c.c; f.fillRect(x, y, 2, 2); } }
  }
  const TOPE = 60;
  function salta(pt, n, que){   // que = id de sprite o lista de colores
    if(quieto() || !pt) return; const s = typeof que === 'string' ? TrapiArte.sprite(que, { discreto: J.disc }) : null;
    for(let i = 0; i < n && J.chispas.length < TOPE; i++) J.chispas.push({ x: pt.x, y: pt.y, dx: (Math.random() - .5) * 90, dy: -60 - Math.random() * 70, v: .3 + Math.random() * .25, s, c: s ? '' : que[i % que.length] });
  }
  function numero(txt, pt, cl){
    if(!pt) return; const e = $q('.tj-esc'); if(e.querySelectorAll('.tj-num').length > 7) return;
    const x = document.createElement('div'); x.className = 'tj-num ' + (cl || ''); x.textContent = txt; x.style.left = Math.min(86, Math.max(14, pt.x / TrapiArte.W * 100)) + '%'; x.style.top = pt.y / TrapiArte.H * 100 + '%'; e.appendChild(x);
    if(!quieto() && x.animate) x.animate([{ transform: 'translate(-50%,-30%) scale(.6)' }, { transform: 'translate(-50%,-90%) scale(1.15)', offset: .25 }, { transform: 'translate(-50%,-190%) scale(1)', opacity: 0 }], { duration: 850, easing: 'ease-out' });
    luego(() => x.remove(), 830);
  }
  const anima = (el, k, ms) => { if(!quieto() && el.animate) el.animate(k, { duration: ms, easing: 'cubic-bezier(.3,1.5,.5,1)' }); };
  const hunde = el => anima(el, [{ transform: 'translateY(4px) scale(.97)' }, { transform: 'translateY(-2px) scale(1.02)' }, { transform: 'none' }], 260);
  function niega(el){ suena('no'); anima(el, [0, -5, 5, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 240); }
  const puntos = () => TrapiArte.puntos(J.v || vista());
  const maceta = i => J.lugar === (i < 4 ? 2 : 3) ? puntos().macetas[i % 4] : null;   // null si no se está viendo

  /* ---- acciones ---- */
  function pilla(){
    const b = $q('#tjPil'), r = L.pilla(J.p); if(!r || r.lleno) return niega(b);
    hunde(b); suena('pilla'); numero(r.fiado ? t('fia') : '+' + L.abrevia(r.n), puntos().almacen, 'item'); salta(puntos().almacen, 3, 'colega');
  }
  function vende(){
    const b = $q('#tjVen'); if(J.p.rt.venta) return hunde(b);
    if(!L.vende(J.p)) return niega(L.mejorProd(J.p) ? b : $q('#tjPil')); hunde(b); suena('toca');
  }
  function compraMejora(k){
    const pre = J.mej[k].pre, r = L.mejora(J.p, k, J.p.lote); if(!r) return niega(pre);
    hunde(pre); suena(r.hito ? 'hito' : 'compra'); J.brillo[k] = 1; anima(J.mej[k].cv, [{ transform: 'scale(1.3) rotate(-7deg)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], 380);
    const q = puntos(), im = L.MAQ.findIndex(x => P[x].maq === k), iz = L.ZON.indexOf(k);
    const pt = q.mejoras && q.mejoras[k] ? q.mejoras[k] : im >= 0 ? (q.maquinas || [])[im] : iz >= 0 ? (q.zonas || [])[iz] : ['macetas', 'maceta', 'tiestos', 'luz', 'yaya', 'riego', 'abono', 'ventilacion'].includes(k) ? q.macetas[q.macetas.length - 1] : ['mochila', 'armario'].includes(k) ? q.almacen : q.prota;
    salta(pt, r.hito ? 16 : 8, ['#ffc83d', '#fff4dc', '#1fb5a3']); if(r.hito) numero('¡x2!', pt); refresca();
    const v = k.startsWith('t_') ? 'tapadera' : k; if(VIN[v] && !J.p.vistos[v]) vinetas(v);
    guarda(false);
  }
  function subeEtapa(){
    const b = $q('#tjSub'), r = L.sube(J.p); if(!r) return niega(b);
    suena('hito'); J.v = null; J.lugar = r.etapa; J.tab = 'mej'; listas(); vinetas('etapa' + r.etapa); guarda(true); $q('.tj-esc').scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' });
  }
  function cobrado(e){ suena('venta'); const q = puntos(); salta(q.venta, 8, 'moneda'); numero('+' + eur(e.e), q.venta); }
  function mudanza(){
    const b = $q('#tjMud'), g = L.respetoGana(J.p); if(g < 1) return niega(b); suena('toca');
    panel([['ciudad', '', '']], `<div class="tj-gordo">+${g} de Respeto<small>Pierdes el dinero, el almacén, las mejoras y los territorios de esta ciudad. No se puede deshacer.</small></div>`, 'Hacer la maleta', () => { if(!J) return; if(!L.muda(J.p)) return; J.din = J.p.dinero; J.lugar = J.p.etapa; J.tab = 'mej'; J.v = null; J.brillo = {}; monta(); suena('hito'); vinetas('ciudad'); guarda(true); }, 'Mejor me quedo');
  }
  function tocaEscena(e){
    const c = $q('#tjCan').getBoundingClientRect(), x = (e.clientX - c.left) / c.width * TrapiArte.W, y = (e.clientY - c.top) / c.height * TrapiArte.H, v = J.v || vista();
    const z = TrapiArte.zonas(v).filter(q => x >= q.x - 3 && x <= q.x + q.w + 3 && y >= q.y - 3 && y <= q.y + q.h + 3).sort((a, b) => (a.id === 'maceta' ? 0 : 1) - (b.id === 'maceta' ? 0 : 1))[0];
    if(!z) return; if(z.id === 'cliente') return vende(); if(z.id === 'rayo') return abre('neg'); if(z.id === 'territorio') return abre('ciu');
    if(z.id === 'maquina' || z.id === 'zona' || z.id === 'mejora'){ const k = z.k ? z.k : z.id === 'zona' ? L.ZON[z.i] : P[L.MAQ[z.i]].maq; if(J.tab !== 'mej') abre('mej'); const m = J.mej[k]; if(m){ m.b.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' }); hunde(m.b); } return; }
    if(z.id !== 'maceta' || J.p.rt.escondido) return; const i = z.i + (J.lugar === 3 ? 4 : 0);
    const r = L.toca(J.p, i), pt = puntos().macetas[z.i]; if(!r) { const pl = J.p.plantas[i]; if(pl && !pl.variedad) niega($q('.tj-esc')); return; }
    if(r.lleno){ niega($q('#tjAlm')); return numero(t('lleno'), pt, 'mal'); }
    if(r.que === 'cosecha') cosechada(r, pt); else if(r.que === 'riego'){ suena('riego'); salta(pt, 6, ['#8fd3ff', '#2f6bff']); } else { suena('pilla'); salta(pt, 3, 'semilla'); }
  }
  function cosechada(r, pt){ suena('cosecha'); salta(pt, r.doble ? 9 : 5, r.v); numero((r.doble ? '¡Doble! +' : '+') + r.n, pt, 'item'); }

  function suceso(e, visto){
    if(!visto) return; if(J.p.calor > 70 && !J.p.vistos.calor) vinetas('calor'); const q = puntos(), din = $q('.tj-din');
    if(e.q === 'venta'){ suena('venta'); salta(q.venta, 5, 'moneda'); numero('+' + eur(e.e), q.venta); anima(din, [{ transform: 'scale(1.06)' }, { transform: 'none' }], 220); }
    else if(e.q === 'nico'){ if(J.reloj - (J.nicoT || 0) > 1.2){ J.nicoT = J.reloj; salta(q.venta, 1, 'moneda'); } }
    else if(e.q === 'yaya') { const pt = maceta(e.i); if(e.n && pt){ salta(pt, 3, e.v); numero('+' + e.n, pt, 'item'); } }
    else if(e.q === 'zona'){ const pt = (q.zonas || [])[e.i] || (q.mejoras || {})[L.ZON[e.i]]; if(pt && J.reloj - (J.zonT || 0) > .9){ J.zonT = J.reloj; salta(pt, 2, 'moneda'); numero('+' + eur(e.e), pt); } }
    else if(e.q === 'entregado') cobrado(e);
    else if(e.q === 'evento') suena('aviso');
    else if(e.q === 'redada'){ suena('multa'); if(!J.p.vistos.redada) vinetas('redada'); J.api.toast(`${t('redada')} (-${L.abrevia(e.n)})`); guarda(false); }
    else if(e.q === 'asalto'){ suena(e.gana ? 'hito' : 'multa'); vinetas(e.gana ? (e.jefe ? 'final' : 'gana') : 'pierde'); guarda(true); }
    else if(e.q === 'aviso'){ suena('aviso'); if(!J.p.vistos.guardia) vinetas('guardia'); }
    else if(e.q === 'soloEscondido') numero(t('solo'), q.prota, 'item');
    else if(e.q === 'multa'){ suena('multa'); if(e.aviso){ vinetas('multa'); J.api.toast(t('susto')); } else { numero('-' + eur(e.e), q.prota, 'mal'); J.api.toast(t('multa') + eur(e.e)); anima($q('.tj-esc'), [0, -6, 6, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 320); } }
    else if(e.q === 'esquiva'){ suena('esquiva'); numero(e.pelos ? `${t('pelos')} +${eur(e.e)}` : t(e.cuela ? 'cuela' : 'esq'), q.prota, e.pelos ? '' : 'item'); if(e.pelos) salta(q.prota, 8, 'moneda'); }
  }

  /* ---- viñetas de cómic ---- */
  function panel(vs, extra, boton, fin, no){
    const j = J; if(j.vineta) return void j.cola.push([vs, extra, boton, fin, no]); j.vineta = true; const o = document.createElement('div'); o.className = 'tj-vin' + (vs.length === 1 ? ' sola' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = vs.map(v => `<div class="tj-pan"><canvas width="700" height="500"></canvas>${v[1] ? `<p>${j.disc ? v[2] : v[1]}</p>` : ''}</div>`).join('') + (extra || '') + `<button class="tj-ok">${boton}</button>${no ? `<button class="tj-ok tj-no">${no}</button>` : ''}`;
    J.caja.appendChild(o);
    o.querySelectorAll('.tj-pan').forEach((x, i) => { TrapiArte.vineta(x.firstChild.getContext('2d'), 700, 500, vs[i][0], { t: 1, discreto: j.disc, reducido: true }); if(!quieto() && x.animate) x.animate([{ opacity: 0, scale: .7 }, { opacity: 1, scale: 1 }], { duration: 300, delay: i * 260, fill: 'backwards', easing: 'cubic-bezier(.3,1.5,.5,1)' }); });
    const sale = f => () => { o.remove(); if(J !== j) return; j.vineta = false; suena('toca'); if(f) f(); if(J === j && !j.vineta && j.cola.length) panel(...j.cola.shift()); };
    const b = o.querySelector('.tj-ok'); b.focus({ preventScroll: true }); b.onclick = sale(fin); if(no) o.querySelector('.tj-no').onclick = sale();
  }
  function vinetas(id){ J.p.vistos[id] = 1; panel(VIN[id], '', id === 'intro' ? 'Al lío' : 'Entendido'); }
  function fuera(r){
    const h = Math.floor(r.seg / 3600), m = Math.floor(r.seg % 3600 / 60);
    panel([['vuelta', '', '']], `<div class="tj-gordo">+${eur(r.e)}<small>El negocio ha seguido ${h ? h + ' h ' : ''}${m} min sin ti${r.tope ? ' (es el máximo)' : ''}</small></div>`, 'A la saca', () => { if(J){ suena('venta'); salta(puntos().prota, 12, 'moneda'); } });
  }

  WTGames.register({
    id: 'trapi', name: C.nombre[0], nameDiscreto: C.nombre[1], desc: C.desc[0], descDiscreto: C.desc[1],
    mount, unmount: () => cierra(true), tirar: () => cierra(false),
    look(){ if(J && J.disc !== J.api.discreto()){ J.disc = !J.disc; J.v = null; document.querySelectorAll('.tj-vin').forEach(x => x.remove()); J.vineta = false; J.cola = []; monta(); } },
    remoto(txt){ if(J && L.carga(txt)){ document.querySelectorAll('.tj-vin').forEach(x => x.remove()); J.vineta = false; J.cola = []; J.avisos = []; J.v = null; toma(txt); monta(); J.api.toast('Partida actualizada desde tu cuenta'); } }
  });
})();
