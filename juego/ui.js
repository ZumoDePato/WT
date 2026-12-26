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
    lleno: ['Almacén lleno', 'Almacén lleno'], semillas: ['Qué plantar', 'Qué plantar']
  };
  const VIN = {
    intro: [['intro1', 'Bolsillos: vacíos. Banco: libre.', 'Bolsillos: vacíos. Puesto: libre.'], ['intro2', 'Nico te pasa el primer bote.', 'Nico te pasa la primera cesta.'], ['intro3', 'Píllalo a 1 €, véndelo a 2 €. Negocio.', 'Compra a 1 €, vende a 2 €. Negocio.']],
    guardia: [['guardia', 'El guardia patrulla y pone multas.', 'El vigilante patrulla y pone multas.'], ['esquiva', 'Cuando lo veas venir, escóndete.', 'Cuando lo veas venir, escóndete.']],
    multa: [['multa', 'La primera es de aviso.', 'La primera es de aviso.']],
    etapa2: [['etapa2a', 'Un armario viejo. Amor a primera vista.', 'Un rincón libre. Amor a primera vista.'], ['etapa2b', 'Toca una maceta: planta, riega y cosecha.', 'Toca una maceta: planta, riega y cosecha.']],
    yaya: [['yaya', '«Quita, que tú las ahogas»', '«Quita, que tú las ahogas»']]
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
    const j = J = { el, api, p: null, chispas: [], brillo: {}, temp: [], cache: {}, avisos: [], ult: 0, reloj: 0, gT: 0, nubeT: 0, din: 0, raf: 0, vineta: false, disc: api.discreto(), firma: '' };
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
    J.p = (txt && L.carga(txt)) || L.nueva(); J.din = J.p.dinero; J.ult = Date.now();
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
    const visto = j.caja.offsetParent !== null, libre = visto && !j.api.bloqueado() && !j.vineta;
    if(d >= C.offline.minSegundos) pasado(d);
    else L.avanza(j.p, d, { patrulla: libre && d < 1 }).forEach(e => suceso(e, visto));
    j.reloj += d; j.gT += d; j.nubeT += d; if(j.gT >= C.guardarCada) guarda(false);
    if(!visto) return;
    if(j.avisos.length && libre) fuera(j.avisos.shift());
    pinta(d); refresca();
  }

  /* ---- estructura ---- */
  const t = k => T[k][J.disc ? 1 : 0], par = a => a[J.disc ? 1 : 0];
  const $q = s => J.el.querySelector(s);
  function icono(cv, id){ const s = TrapiArte.sprite(id, { discreto: J.disc }); if(cv.dataset.id === id + J.disc) return; cv.dataset.id = id + J.disc; cv.width = s.width; cv.height = s.height; cv.className = 'px'; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(s, 0, 0); }
  const iconos = () => J.el.querySelectorAll('canvas[data-i]').forEach(c => icono(c, c.dataset.i));
  function monta(){
    const p = J.p; J.cache = {};
    J.el.innerHTML = `<div class="tj"><div class="tj-dos"><div class="tj-izq">
      <div class="tj-top"><div class="tj-din"><canvas data-i="moneda"></canvas><div><b id="tjDin" aria-live="off"></b><small id="tjRit"></small></div></div><button class="tj-ico" id="tjSon" aria-label="Sonido"><canvas></canvas></button></div>
      <div class="tj-esc"><canvas class="px" id="tjCan" width="${TrapiArte.W}" height="${TrapiArte.H}"></canvas><canvas class="px fx" id="tjFx" width="${TrapiArte.W}" height="${TrapiArte.H}"></canvas><div class="tj-lug" id="tjLug"></div><div class="tj-alerta hidden" id="tjAle" role="alert"><span></span><i><u></u></i></div></div>
      <div class="tj-acc"><button class="tj-b" id="tjPil"><canvas data-i="comprar"></canvas><span>${t('pillar')}</span><small></small></button><button class="tj-b ven" id="tjVen"><u></u><canvas data-i="vender"></canvas><span>Vender</span><small></small></button><button class="tj-b esc" id="tjEsc" aria-pressed="false"><canvas data-i="escondite"></canvas><span></span></button></div>
      <div class="tj-alm" id="tjAlm"><span>Almacén</span><div><u></u></div><b></b></div></div>
      <div class="tj-der"><div id="tjSem"></div>
      <div class="tj-h"><h3>Mejoras</h3><div class="tj-lote" id="tjLot">${[[1, 'x1'], [10, 'x10'], ['max', 'Máx']].map(([v, n]) => `<button data-l="${v}">${n}</button>`).join('')}</div></div>
      <div class="tj-mej" id="tjMej"></div><button class="tj-sube" id="tjSub"></button>
      <div class="tj-pie">Todo es inventado. No usa nada de tu registro ni dinero real.</div></div></div></div>`;
    J.caja = $q('.tj'); J.cx = $q('#tjCan').getContext('2d'); J.fx = $q('#tjFx').getContext('2d'); J.cx.imageSmoothingEnabled = J.fx.imageSmoothingEnabled = false;
    J.mej = {}; listas();
    $q('#tjPil').onclick = pilla; $q('#tjVen').onclick = vende; $q('#tjEsc').onclick = () => { L.esconde(p, !p.rt.escondido); suena('toca'); hunde($q('#tjEsc')); };
    $q('#tjSon').onclick = () => { p.sonido = !p.sonido; suena('toca'); };
    $q('#tjLot').onclick = e => { const b = e.target.closest('[data-l]'); if(b){ p.lote = b.dataset.l === 'max' ? 'max' : +b.dataset.l; suena('toca'); } };
    $q('#tjSub').onclick = subeEtapa; $q('#tjCan').onpointerdown = tocaEscena;
    refresca();
  }
  function listas(){   // lo que cambia al pasar de etapa
    const p = J.p;
    $q('#tjMej').innerHTML = Object.keys(M).filter(k => M[k].etapa <= p.etapa).sort((a, b) => M[b].etapa - M[a].etapa).map(k => `<button class="tj-m" data-m="${k}"><canvas></canvas><span><b>${par(M[k].nombre)}<em></em></b><small>${M[k].efecto}</small>${M[k].frase ? `<small class="fr">${M[k].frase}</small>` : ''}${M[k].costes ? '' : '<div class="tj-hito"><u></u></div>'}</span><span class="tj-pre"><span></span><small></small></span></button>`).join('');
    $q('#tjMej').querySelectorAll('[data-m]').forEach(b => { b.onclick = () => compraMejora(b.dataset.m, b); J.mej[b.dataset.m] = { b, cv: b.querySelector('canvas'), n: b.querySelector('em'), pre: b.querySelector('.tj-pre'), c: b.querySelector('.tj-pre span'), x: b.querySelector('.tj-pre small'), h: b.querySelector('.tj-hito u') }; });
    const vs = L.VAR.filter(v => P[v].etapa <= p.etapa);
    $q('#tjSem').innerHTML = vs.length ? `<div class="tj-h"><h3>${t('semillas')}</h3></div><div class="tj-sem">${vs.map(v => `<button class="tj-s" data-v="${v}"><canvas data-i="${v}"></canvas><span>${par(P[v].nombre)}</span><small></small></button>`).join('')}</div>` : '';
    $q('#tjSem').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const r = L.variedad(p, b.dataset.v); if(!r) return niega(b); suena(r.nueva ? 'hito' : 'toca'); hunde(b); if(r.nueva) guarda(false); });
    J.cache = {}; iconos();
  }

  /* ---- refresco de textos: solo toca el DOM si algo cambia ---- */
  function pon(k, el, prop, v){ if(J.cache[k] === v) return; J.cache[k] = v; if(prop === 'text') el.textContent = v; else if(prop === 'x') el.style.transform = `scaleX(${v})`; else el.classList.toggle(prop, v); }
  const cien = v => Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
  function refresca(){
    const p = J.p, r = p.rt, g = r.guardia, mejor = L.mejorProd(p);
    J.din += (p.dinero - J.din) * (quieto() ? 1 : .35); if(Math.abs(p.dinero - J.din) < .05 + p.dinero * .002) J.din = p.dinero;
    pon('din', $q('#tjDin'), 'text', eur(J.din)); const rit = L.ritmo(p); pon('rit', $q('#tjRit'), 'text', rit ? eur(rit) + '/s sin tocar nada' : 'Vende a mano para empezar');
    if(J.cache.son !== p.sonido){ J.cache.son = p.sonido; icono($q('#tjSon canvas'), p.sonido ? 'sonido' : 'silencio'); $q('#tjSon').setAttribute('aria-pressed', p.sonido); }
    pon('lug', $q('#tjLug'), 'text', par(C.etapas[p.etapa].nombre));
    // almacén y botones
    const oc = L.ocupado(p), cap = L.capacidad(p), lb = Math.floor(L.libre(p)), n = Math.min(lb, Math.floor(p.dinero / P.colega.compra)), fia = !n && !oc;
    pon('almx', $q('#tjAlm u'), 'x', cien(oc / cap)); pon('almt', $q('#tjAlm b'), 'text', `${L.abrevia(oc)}/${L.abrevia(cap)}`); pon('alml', $q('#tjAlm'), 'lleno', lb < 1);
    pon('pilt', $q('#tjPil small'), 'text', lb < 1 ? t('lleno') : fia ? t('fia') : n ? `${L.abrevia(n)} por ${eur(n * P.colega.compra)}` : 'Sin dinero'); pon('piln', $q('#tjPil'), 'no', r.escondido || lb < 1 || (!n && !fia));
    pon('venx', $q('#tjVen u'), 'x', r.venta ? cien(r.venta.t / r.venta.dur) : 0); pon('vent', $q('#tjVen small'), 'text', r.venta ? eur(r.venta.n * L.precio(p, r.venta.prod)) : mejor ? '+' + eur(Math.min(L.porVenta(p), p.almacen[mejor]) * L.precio(p, mejor)) : t('sin')); pon('venn', $q('#tjVen'), 'no', r.escondido || (!r.venta && !mejor));
    pon('esct', $q('#tjEsc span'), 'text', r.escondido ? 'Salir' : g ? '¡Ya!' : 'Escondite'); pon('esco', $q('#tjEsc'), 'on', r.escondido); pon('escy', $q('#tjEsc'), 'ya', !!g && !r.escondido);
    if(J.cache.escA !== r.escondido){ J.cache.escA = r.escondido; $q('#tjEsc').setAttribute('aria-pressed', r.escondido); }
    // guardia
    pon('aleh', $q('#tjAle'), 'hidden', !g); if(g){ pon('alet', $q('#tjAle span'), 'text', g.estado === 'ronda' ? t('ronda') : r.escondido ? 'Escondido. Ni respires' : t('aviso')); pon('aleo', $q('#tjAle'), 'ok', r.escondido); pon('alex', $q('#tjAle u'), 'x', cien(1 - g.t / g.dur)); }
    // mejoras
    for(const l of $q('#tjLot').children) pon('lot' + l.dataset.l, l, 'on', String(p.lote) === l.dataset.l);
    for(const k in J.mej){ const o = J.mej[k], c = L.compra(p, k, p.lote), nv = p.niveles[k], m = M[k];
      icono(o.cv, m.niveles && k !== 'armario' ? k + Math.min(m.por.length, nv + (c.tope ? 1 : 2)) : k);
      pon(k + 'n', o.n, 'text', m.niveles ? m.niveles[nv] : k === 'macetas' ? `${nv + 1} en total` : nv ? 'nv. ' + nv : '');
      pon(k + 'c', o.c, 'text', c.tope ? 'Tope' : eur(c.coste)); pon(k + 'x', o.x, 'text', !c.tope && c.n > 1 ? '+' + c.n : ''); pon(k + 'm', o.pre, 'max', c.tope); pon(k + 'o', o.pre, 'no', !c.tope && c.coste > p.dinero);
      if(o.h){ const a = [0, ...C.hitos].filter(h => h <= nv).pop(), s = C.hitos.find(h => h > nv); pon(k + 'h', o.h, 'x', s ? cien((nv - a) / (s - a)) : 1); } }
    J.el.querySelectorAll('.tj-s').forEach(b => { const v = b.dataset.v, si = !!p.variedades[v]; pon(v + 's', b, 'on', p.semilla === v); pon(v + 'k', b, 'cerr', !si); pon(v + 't', b.querySelector('small'), 'text', si ? `${eur(P[v].semilla)} · ${Math.ceil(L.tCrece(p, v))} s` : eur(P[v].desbloqueo)); });
    // siguiente etapa
    const e = C.etapas[p.etapa + 1]; pon('subn', $q('#tjSub'), 'no', !!e.pronto || p.dinero < e.coste);
    const st = e.pronto ? 'pronto' + J.disc : eur(e.coste) + J.disc; if(J.cache.subt !== st){ J.cache.subt = st; $q('#tjSub').innerHTML = `${par(e.nombre)}<small>${e.pronto ? 'Próximamente' : 'Mudarte cuesta ' + eur(e.coste)}</small>`; }
  }

  /* ---- escena y partículas ---- */
  function vista(){
    const p = J.p, r = p.rt, g = r.guardia;
    return { etapa: p.etapa, t: J.reloj, discreto: J.disc, reducido: quieto(), niveles: p.niveles, almacen: Math.min(1, L.ocupado(p) / L.capacidad(p)), vendiendo: r.venta ? Math.min(1, r.venta.t / r.venta.dur) : null, escondido: r.escondido,
      guardia: g ? { estado: g.estado, p: Math.min(1, g.t / g.dur) } : null, plantas: p.plantas.map(x => ({ variedad: x.variedad, fase: L.fase(p, x), lista: L.lista(p, x) })), brillo: J.brillo };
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

  /* ---- acciones ---- */
  function pilla(){
    const b = $q('#tjPil'), r = L.pilla(J.p); if(!r || r.lleno) return niega(b);
    hunde(b); suena('pilla'); numero(r.fiado ? t('fia') : '+' + L.abrevia(r.n), puntos().almacen, 'item'); salta(puntos().almacen, 3, 'colega');
  }
  function vende(){
    const b = $q('#tjVen'); if(J.p.rt.venta) return hunde(b);
    if(!L.vende(J.p)) return niega(L.mejorProd(J.p) ? b : $q('#tjPil')); hunde(b); suena('toca');
  }
  function compraMejora(k, b){
    const pre = J.mej[k].pre, r = L.mejora(J.p, k, J.p.lote); if(!r) return niega(pre);
    hunde(pre); suena(r.hito ? 'hito' : 'compra'); J.brillo[k] = 1; anima(J.mej[k].cv, [{ transform: 'scale(1.3) rotate(-7deg)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], 380);
    const q = puntos(), pt = ['macetas', 'maceta', 'luz', 'yaya', 'riego', 'abono', 'ventilacion'].includes(k) ? q.macetas[q.macetas.length - 1] : ['mochila', 'armario'].includes(k) ? q.almacen : q.prota;
    salta(pt, r.hito ? 16 : 8, ['#ffc83d', '#fff4dc', '#1fb5a3']); if(r.hito) numero('¡x2!', pt);
    if(k === 'yaya' && !J.p.vistos.yaya) vinetas('yaya');
    guarda(false);
  }
  function subeEtapa(){
    const b = $q('#tjSub'), r = L.sube(J.p); if(!r) return niega(b);
    suena('hito'); J.v = null; listas(); vinetas('etapa' + r.etapa); guarda(true); $q('.tj-esc').scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' });
  }
  function tocaEscena(e){
    const c = $q('#tjCan').getBoundingClientRect(), x = (e.clientX - c.left) / c.width * TrapiArte.W, y = (e.clientY - c.top) / c.height * TrapiArte.H, v = J.v || vista();
    const z = TrapiArte.zonas(v).filter(q => x >= q.x - 3 && x <= q.x + q.w + 3 && y >= q.y - 3 && y <= q.y + q.h + 3).sort((a, b) => (a.id === 'maceta' ? 0 : 1) - (b.id === 'maceta' ? 0 : 1))[0];
    if(!z) return; if(z.id === 'cliente') return vende(); if(z.id !== 'maceta' || J.p.rt.escondido) return;
    const r = L.toca(J.p, z.i), pt = puntos().macetas[z.i]; if(!r) { const pl = J.p.plantas[z.i]; if(pl && !pl.variedad) niega($q('.tj-esc')); return; }
    if(r.lleno){ niega($q('#tjAlm')); return numero(t('lleno'), pt, 'mal'); }
    if(r.que === 'cosecha') cosechada(r, pt); else if(r.que === 'riego'){ suena('riego'); salta(pt, 6, ['#8fd3ff', '#2f6bff']); } else { suena('pilla'); salta(pt, 3, 'semilla'); }
  }
  function cosechada(r, pt){ suena('cosecha'); salta(pt, r.doble ? 9 : 5, r.v); numero((r.doble ? '¡Doble! +' : '+') + r.n, pt, 'item'); }

  function suceso(e, visto){
    if(!visto) return; const q = puntos(), din = $q('.tj-din');
    if(e.q === 'venta'){ suena('venta'); salta(q.venta, 5, 'moneda'); numero('+' + eur(e.e), q.venta); anima(din, [{ transform: 'scale(1.06)' }, { transform: 'none' }], 220); }
    else if(e.q === 'nico'){ if(J.reloj - (J.nicoT || 0) > 1.2){ J.nicoT = J.reloj; salta(q.venta, 1, 'moneda'); } }
    else if(e.q === 'yaya') { if(e.n) { salta(q.macetas[e.i], 3, e.v); numero('+' + e.n, q.macetas[e.i], 'item'); } }
    else if(e.q === 'aviso'){ suena('aviso'); if(!J.p.vistos.guardia) vinetas('guardia'); }
    else if(e.q === 'soloEscondido') numero(t('solo'), q.prota, 'item');
    else if(e.q === 'multa'){ suena('multa'); if(e.aviso){ vinetas('multa'); J.api.toast(t('susto')); } else { numero('-' + eur(e.e), q.prota, 'mal'); J.api.toast(t('multa') + eur(e.e)); anima($q('.tj-esc'), [0, -6, 6, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 320); } }
    else if(e.q === 'esquiva'){ suena('esquiva'); numero(e.pelos ? `${t('pelos')} +${eur(e.e)}` : t(e.cuela ? 'cuela' : 'esq'), q.prota, e.pelos ? '' : 'item'); if(e.pelos) salta(q.prota, 8, 'moneda'); }
  }

  /* ---- viñetas de cómic ---- */
  function panel(vs, extra, boton, fin){
    const j = J; j.vineta = true; const o = document.createElement('div'); o.className = 'tj-vin' + (vs.length === 1 ? ' sola' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = vs.map(v => `<div class="tj-pan"><canvas width="700" height="500"></canvas>${v[1] ? `<p>${j.disc ? v[2] : v[1]}</p>` : ''}</div>`).join('') + (extra || '') + `<button class="tj-ok">${boton}</button>`;
    J.caja.appendChild(o);
    o.querySelectorAll('.tj-pan').forEach((x, i) => { TrapiArte.vineta(x.firstChild.getContext('2d'), 700, 500, vs[i][0], { t: 1, discreto: j.disc, reducido: true }); if(!quieto() && x.animate) x.animate([{ opacity: 0, scale: .7 }, { opacity: 1, scale: 1 }], { duration: 300, delay: i * 260, fill: 'backwards', easing: 'cubic-bezier(.3,1.5,.5,1)' }); });
    const b = o.querySelector('.tj-ok'); b.focus({ preventScroll: true }); b.onclick = () => { o.remove(); if(J === j){ j.vineta = false; suena('toca'); } if(fin) fin(); };
  }
  function vinetas(id){ J.p.vistos[id] = 1; panel(VIN[id], '', id === 'intro' ? 'Al lío' : 'Entendido'); }
  function fuera(r){
    const h = Math.floor(r.seg / 3600), m = Math.floor(r.seg % 3600 / 60);
    panel([['vuelta', '', '']], `<div class="tj-gordo">+${eur(r.e)}<small>Nico ha seguido ${h ? h + ' h ' : ''}${m} min sin ti${r.tope ? ' (es el máximo)' : ''}</small></div>`, 'A la saca', () => { if(J){ suena('venta'); salta(puntos().prota, 12, 'moneda'); } });
  }

  WTGames.register({
    id: 'trapi', name: C.nombre[0], nameDiscreto: C.nombre[1], desc: C.desc[0], descDiscreto: C.desc[1],
    mount, unmount: () => cierra(true), tirar: () => cierra(false),
    look(){ if(J && J.disc !== J.api.discreto()){ J.disc = !J.disc; J.v = null; document.querySelectorAll('.tj-vin').forEach(x => x.remove()); J.vineta = false; monta(); } },
    remoto(txt){ if(J && L.carga(txt)){ document.querySelectorAll('.tj-vin').forEach(x => x.remove()); J.vineta = false; J.avisos = []; J.v = null; toma(txt); monta(); J.api.toast('Partida actualizada desde tu cuenta'); } }
  });
})();
