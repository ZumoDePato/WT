/* Reglas del juego: sin dibujo, sin DOM y sin reloj propio. Todo avanza con avanza(partida, segundos). */
(function(){
  const C = window.TrapiCfg, M = C.mejoras, P = C.productos, G = C.guardia, H = C.calor, A = C.arbol, HB = C.habilidades;
  const VAR = Object.keys(P).filter(k => P[k].crece), MAQ = Object.keys(P).filter(k => P[k].maq), ZON = Object.keys(M).filter(k => k.startsWith('z_')), TAP = Object.keys(M).filter(k => k.startsWith('t_'));
  const TERR = C.territorios.lista, ULTIMA = Math.max(...Object.keys(C.etapas).map(Number)), ORDEN = Object.keys(P).sort((a, b) => P[b].precio - P[a].precio);
  const fin = (v, d) => typeof v === 'number' && isFinite(v) && v >= 0 ? v : d;
  const ent = (v, d) => Math.floor(fin(v, d));
  const RANURAS = { ropa: 1, mas: 1, ad: 1 };

  const vacia = () => ({ variedad: null, t: 0, agua: 0 });
  function nueva(){
    const niveles = {}; for(const k in M) niveles[k] = 0;
    const almacen = {}; for(const k in P) almacen[k] = 0;
    return { v: C.version, r: 0, l: 0, u: 0, gana: 0, dinero: C.inicio.dinero, hojas: 0, respeto: 0, etapa: 1, niveles, almacen,
      plantas: Array.from({ length: 8 }, vacia), semilla: 'parque', variedades: { parque: 1 }, vistos: {}, sonido: true, lote: 1,
      cuenta: { ventas: 0, cosechas: 0, multas: 0, esquivas: 0, pelos: 0, pedidos: 0, redadas: 0, mejoras: 0, mudanzas: 0, habilidades: 0, eventos: 0 },
      calor: 0, bajo: false, pedidos: [], territorios: TERR.map(() => 0), logros: {}, tengo: {}, puesto: { ropa: '', mas: '', ad: '' }, pots: {}, arbol: {}, habs: {}, misiones: { dia: '', lista: [] }, visto: 0, rt: tiempoReal() };
  }
  // lo que no se guarda
  function tiempoReal(){ return { venta: null, escondido: false, escT: 0, guardia: null, prox: G.primera, nico: 0, yaya: 0, reloj: 0, frac: {}, pedT: 12, rayoT: 0, entrega: null, redada: null, evento: null, evT: C.eventos.cada[0], trato: 0, asalto: null, ef: {} }; }

  function guarda(p, ahora){
    p.u = p.visto = ahora; const { rt, ...x } = p; x.almacen = { ...x.almacen };
    if(rt.venta) x.almacen[rt.venta.prod] += rt.venta.n;
    if(rt.entrega) x.pedidos = [rt.entrega.pedido, ...x.pedidos], x.almacen[rt.entrega.pedido.prod] += rt.entrega.pedido.n;
    if(rt.asalto) x.dinero += TERR[rt.asalto.i].coste;
    return JSON.stringify(x);
  }
  function carga(txt){
    let d; try{ d = JSON.parse(txt); }catch(e){ return null; }
    if(!d || typeof d !== 'object' || !(d.v >= 1) || d.v > C.version) return null;   // aquí irán las migraciones de versiones futuras
    const p = nueva(), o = x => x && typeof x === 'object' ? x : {};
    p.r = ent(d.r, 0); p.l = fin(d.l, 0); p.u = fin(d.u, 0); p.visto = fin(d.visto, 0); p.gana = fin(d.gana, p.l);
    p.dinero = fin(d.dinero, 0); p.hojas = ent(d.hojas, 0); p.respeto = ent(d.respeto, 0); p.etapa = Math.min(ULTIMA, Math.max(1, ent(d.etapa, 1)));
    for(const k in M) p.niveles[k] = Math.min(maximo(k), ent(o(d.niveles)[k], 0));
    for(const k in P) p.almacen[k] = ent(o(d.almacen)[k], 0);
    for(const k of VAR) if(o(d.variedades)[k]) p.variedades[k] = 1;
    p.semilla = p.variedades[d.semilla] ? d.semilla : 'parque';
    for(let i = 0; i < 8; i++){ const x = o(Array.isArray(d.plantas) && d.plantas[i]); if(activa(p, i) && VAR.includes(x.variedad)) p.plantas[i] = { variedad: x.variedad, t: fin(x.t, 0), agua: 0 }; }
    for(const k of Object.keys(o(d.vistos)).slice(0, 80)) p.vistos[k] = 1;
    p.sonido = d.sonido !== false; p.lote = [1, 10, 'max'].includes(d.lote) ? d.lote : 1;
    for(const k in p.cuenta) p.cuenta[k] = ent(o(d.cuenta)[k], 0);
    p.calor = Math.min(99, fin(d.calor, 0)); p.bajo = !!d.bajo;
    if(Array.isArray(d.pedidos)) p.pedidos = d.pedidos.filter(x => x && P[x.prod] && ent(x.n, 0) > 0).slice(0, C.pedidos.tope).map(x => ({ prod: x.prod, n: ent(x.n, 1), t: Math.min(C.pedidos.dura, fin(x.t, 0)) }));
    if(Array.isArray(d.territorios)) p.territorios = TERR.map((_, i) => d.territorios[i] ? 1 : 0);
    for(const k in C.logros) if(o(d.logros)[k]) p.logros[k] = 1;
    for(const k in C.tienda){ if(o(d.tengo)[k]) p.tengo[k] = 1; const s = fin(o(d.pots)[k], 0); if(s && C.tienda[k].dura) p.pots[k] = Math.min(s, C.tienda[k].dura * 4); }
    for(const s in RANURAS){ const x = o(d.puesto)[s]; if(p.tengo[x] && x.startsWith(s + '_')) p.puesto[s] = x; }
    let resta = p.respeto; for(const k in A){ let n = Math.min(A[k].costes.length, ent(o(d.arbol)[k], 0)), g = 0; for(let i = 0; i < n; i++) g += A[k].costes[i]; if(n && g <= resta){ p.arbol[k] = n; resta -= g; } }
    for(const k in HB){ const s = fin(o(d.habs)[k], 0); if(s) p.habs[k] = Math.min(s, HB[k].cada); }
    const m = o(d.misiones); if(typeof m.dia === 'string' && Array.isArray(m.lista)) p.misiones = { dia: m.dia.slice(0, 10), lista: m.lista.filter(x => x && C.misiones.lista[x.id]).slice(0, 3).map(x => ({ id: x.id, base: ent(x.base, 0), cobrada: !!x.cobrada })) };
    return p;
  }

  /* ---- fórmulas ---- */
  // macetas 0-3: el armario; 4-7: el piso
  const activa = (p, i) => i < 4 ? p.etapa >= 2 && i <= p.niveles.macetas : p.etapa >= 3 && i - 4 <= p.niveles.tiestos;
  const macetas = p => { const s = []; for(let i = 0; i < 8; i++) if(activa(p, i)) s.push(i); return s; };
  const hito = n => { let m = 1; for(const h of C.hitos) if(n >= h) m *= 2; return m; };
  const maximo = k => M[k].costes ? M[k].costes.length : (M[k].max || 9999);
  const costeNivel = (k, n) => M[k].costes ? M[k].costes[n] : Math.ceil(M[k].base * Math.pow(C.crecimiento, n));
  // cuántos niveles y cuánto cuestan, según x1 / x10 / Máx
  function compra(p, k, lote){
    const n0 = p.niveles[k]; let tope = maximo(k) - n0; if(tope <= 0) return { n: 0, coste: 0, tope: true };
    if(M[k].etapas){ const falta = M[k].etapas.slice(n0).findIndex(e => e > p.etapa); if(falta === 0) return { n: 0, coste: 0, tope: false, etapa: M[k].etapas[n0] }; if(falta > 0) tope = falta; }
    const pide = Math.min(tope, lote === 'max' ? 1e4 : lote); let n = 0, coste = 0;
    while(n < pide){ const c = costeNivel(k, n0 + n); if(lote === 'max' && n && coste + c > p.dinero) break; coste += c; n++; }
    return { n, coste, tope: false };
  }
  const nTerr = p => p.territorios.reduce((a, b) => a + b, 0);
  const rama = (p, k) => p.arbol[k] || 0;
  const ef = (p, k) => p.rt.ef[k] > 0 ? HB[k].x : 1;   // habilidad en marcha
  const imperio = p => (1 + M.i_banco.por * p.niveles.i_banco) * M.c_cohete.por[p.niveles.c_cohete] * (1 + M.c_estatua.por * p.niveles.c_estatua);
  const global = p => imperio(p) * (1 + C.prestigio.por * p.respeto) * (1 + C.territorios.bonus * nTerr(p)) * (p.pots.pot_ventas ? 2 : 1) * (p.rt.trato > 0 ? .7 : 1);
  const multPrecio = p => (1 + M.labia.por * p.niveles.labia) * hito(p.niveles.labia) * global(p);
  const precio = (p, k) => k === 'colega' ? P.colega.precio * (1 + M.labia.por * p.niveles.labia) * global(p) : P[k].precio * multPrecio(p) * (P[k].crece ? 1 + M.abono.por * p.niveles.abono : 1);
  const tVenta = p => C.venta.segundos * Math.pow(M.manos.por, p.niveles.manos) / hito(p.niveles.manos) / ef(p, 'nico');
  const porVenta = p => (1 + p.niveles.clientela) * (1 + rama(p, 'r_labia')) * hito(p.niveles.clientela);
  const capacidad = p => Math.floor((C.almacenBase + M.mochila.por * p.niveles.mochila * hito(p.niveles.mochila) + M.armario.por[p.niveles.armario]) * (1 + M.c_cupula.por * p.niveles.c_cupula));
  const ocupado = p => { let t = (p.rt.venta ? p.rt.venta.n : 0) + (p.rt.entrega ? p.rt.entrega.pedido.n : 0); for(const k in p.almacen) t += p.almacen[k]; return t; };
  const libre = p => Math.max(0, capacidad(p) - ocupado(p));
  const maquinas = p => (1 + M.chispas.por * p.niveles.chispas) * ef(p, 'chispas') * (p.pots.pot_crece ? 2 : 1);
  const tCrece = (p, v) => P[v].crece / M.luz.por[p.niveles.luz] / (1 + M.riego.por * p.niveles.riego) / maquinas(p);
  const cosecha = (p, v) => Math.round(P[v].cosecha * M.maceta.por[p.niveles.maceta]);
  const nivSeg = (p, k) => M[k].por * p.niveles[k] * hito(p.niveles[k]);
  const nicoSeg = p => nivSeg(p, 'nico') * ef(p, 'nico');
  const zonaSeg = (p, z) => nivSeg(p, z) * ef(p, 'primo');          // unidades por segundo
  const maqSeg = (p, prod) => nivSeg(p, P[prod].maq) * maquinas(p);
  const cuadrillaSeg = p => nivSeg(p, 'cuadrilla') * (p.pots.pot_crece ? 2 : 1);
  const comision = p => Math.max(.1, .4 - M.primo.por * p.niveles.primo);
  const yayaEspera = p => p.niveles.yaya ? Math.max(.25, M.yaya.espera * Math.pow(M.yaya.por, p.niveles.yaya - 1) / hito(p.niveles.yaya)) : Infinity;
  const rayoEspera = p => p.niveles.rayo ? Math.max(3, M.rayo.espera * Math.pow(M.rayo.por, p.niveles.rayo - 1)) : Infinity;
  // lo apalabrado en pedidos no se vende a otros
  const suelto = (p, k) => { let n = p.almacen[k]; for(const x of p.pedidos) if(x.prod === k) n -= x.n; return Math.max(0, n); };
  const mejorProd = p => ORDEN.find(k => suelto(p, k) > 0) || null;
  const mejorPaga = p => ZON.reduce((a, z) => p.niveles[z] ? Math.max(a, M[z].paga * (1 - comision(p))) : a, 1);
  const fase = (p, x) => !x.variedad ? 0 : Math.min(4, Math.floor(4 * x.t / tCrece(p, x.variedad)));
  const lista = (p, x) => !!x.variedad && x.t >= tCrece(p, x.variedad);
  const avisoSeg = p => G.aviso + M.silbido.por * p.niveles.silbido;
  const pagoPedido = (p, x) => x.n * precio(p, x.prod) * C.pedidos.paga * mejorPaga(p) * (1 + M.fijos.por * p.niveles.fijos);
  const fuerza = p => nivSeg(p, 'banda');
  const opcionAsalto = (p, i) => Math.min(.97, Math.max(.05, .9 * fuerza(p) / TERR[i].fuerza));
  const respetoGana = p => p.etapa < C.prestigio.etapa ? 0 : Math.floor(Math.sqrt(p.gana / C.prestigio.base));
  const tapas = p => TAP.reduce((a, k) => a + nivSeg(p, k), 0) * global(p);

  // todo lo que se produce solo, por segundo: [producto, unidades, coste por unidad]
  function produce(p){
    const s = []; for(const k of MAQ){ const u = maqSeg(p, k); if(u) s.push([k, u, 0]); }
    const v = p.semilla, c = cosecha(p, v), n = macetas(p).length;
    if(n && p.niveles.yaya) s.push([v, n * c / (tCrece(p, v) + yayaEspera(p) * Math.max(1, n / 2)), P[v].semilla / c]);
    const q = cuadrillaSeg(p); if(q) s.push([v, q, 0]);
    return s.sort((a, b) => P[b[0]].precio - P[a[0]].precio);
  }
  // € limpios por segundo sin tocar nada (es la base de lo que se gana fuera)
  function ritmo(p){
    const canales = ZON.filter(z => p.niveles[z]).map(z => [zonaSeg(p, z), M[z].paga * (1 - comision(p))]);
    const n = nicoSeg(p); if(n) canales.push([n, 1]); canales.sort((a, b) => b[1] - a[1]);
    const prod = produce(p); let e = 0;
    for(const c of canales){ let u = c[0]; for(const q of prod){ const m = Math.min(u, q[1]); if(m > 0){ e += m * Math.max(0, precio(p, q[0]) * c[1] - q[2]); q[1] -= m; u -= m; } } if(c[1] === 1 && u > 0) e += u * Math.max(0, precio(p, 'colega') - P.colega.compra); }
    return e + tapas(p);
  }
  const ritmoMano = p => porVenta(p) * (precio(p, mejorProd(p) || 'colega') - P.colega.compra) / tVenta(p);
  const ingreso = p => Math.max(ritmo(p), Math.min(ritmoMano(p), ritmo(p) * 2 + 20));
  // puntos de Calor por segundo
  function calorSeg(p){
    if(p.etapa < H.etapa) return 0; const n = p.niveles;
    let s = H.planta * p.plantas.filter(x => x.variedad).length + (n.nico ? H.nico : 0) + H.maquina * MAQ.filter(k => n[P[k].maq]).length + H.zona * ZON.filter(k => n[k]).length;
    s *= 1 - A.r_fresco.por * rama(p, 'r_fresco'); let f = H.enfria + (n.i_hamaca ? M.i_hamaca.frio + .02 * n.i_hamaca : 0) + H.ventilacion * n.ventilacion + TAP.reduce((a, k) => a + (n[k] ? M[k].frio + .004 * n[k] : 0), 0);
    if(p.bajo){ s *= H.bajoVende; f += H.bajoFrio; } return s - f;
  }
  const calienta = (p, x) => { if(p.etapa >= H.etapa) p.calor = Math.max(0, Math.min(100, p.calor + (x > 0 ? x * (1 - A.r_fresco.por * rama(p, 'r_fresco')) : x))); };

  /* ---- acciones ---- devuelven algo falso si no se puede */
  function ingresa(p, e){ p.dinero += e; p.l += e; p.gana += e; }
  function mejora(p, k, lote){
    if(!M[k] || M[k].etapa > p.etapa) return null;
    const c = compra(p, k, lote || 1); if(!c.n || c.coste > p.dinero) return null;
    const antes = hito(p.niveles[k]); p.dinero -= c.coste; p.niveles[k] += c.n; p.cuenta.mejoras += c.n;
    return { ...c, hito: !M[k].costes && hito(p.niveles[k]) > antes };
  }
  // compra botes; sin blanca y sin nada, el colega fía uno
  function pilla(p){
    if(p.rt.escondido) return null;
    const l = Math.floor(libre(p)); if(l < 1) return { lleno: true };
    let n = Math.min(l, Math.floor(p.dinero / P.colega.compra), Math.max(20, porVenta(p) * 10));
    if(n < 1){ if(ocupado(p)) return null; p.almacen.colega++; return { n: 1, coste: 0, fiado: true }; }
    p.dinero -= n * P.colega.compra; p.almacen.colega += n; return { n, coste: n * P.colega.compra };
  }
  function vende(p){
    const r = p.rt; if(r.venta || r.escondido || r.redada) return null;
    const k = mejorProd(p); if(!k) return null;
    const n = Math.min(porVenta(p), suelto(p, k)); p.almacen[k] -= n; r.venta = { prod: k, n, t: 0, dur: tVenta(p) }; return r.venta;
  }
  function devuelve(p){ const v = p.rt.venta; if(v){ p.almacen[v.prod] += v.n; p.rt.venta = null; } }
  function esconde(p, si){ const r = p.rt; if(si === r.escondido) return; r.escondido = si; r.escT = r.reloj; if(si) devuelve(p); }
  function variedad(p, v){
    const d = P[v]; if(!d || !d.crece || d.etapa > p.etapa) return null;
    if(!p.variedades[v]){ if(p.dinero < d.desbloqueo) return null; p.dinero -= d.desbloqueo; p.variedades[v] = 1; p.semilla = v; return { nueva: true }; }
    p.semilla = v; return {};
  }
  function planta(p, i){
    const x = p.plantas[i]; if(!activa(p, i) || x.variedad) return null;
    let v = p.semilla; if(p.dinero < P[v].semilla) v = 'parque';
    const gratis = p.dinero < P[v].semilla && !ocupado(p) && p.plantas.every(q => !q.variedad);   // nunca te quedas atascado
    if(p.dinero < P[v].semilla && !gratis) return null;
    if(!gratis) p.dinero -= P[v].semilla;
    x.variedad = v; x.t = 0; x.agua = 0; return { v };
  }
  function recoge(p, i, azar){
    const x = p.plantas[i]; if(!activa(p, i) || !lista(p, x)) return null;
    const v = x.variedad, l = Math.floor(libre(p)); if(l < 1) return { lleno: true };
    const doble = (azar || Math.random)() < P[v].suerte + M.abono.suerte * p.niveles.abono, n = Math.min(l, cosecha(p, v) * (doble ? 2 : 1));
    p.almacen[v] += n; p.plantas[i] = vacia(); p.cuenta.cosechas++; return { v, n, doble };
  }
  function riega(p, i){
    const x = p.plantas[i]; if(!activa(p, i) || !x.variedad || lista(p, x) || x.agua > 0) return null;
    x.t += tCrece(p, x.variedad) * C.riego.adelanta; x.agua = C.riego.espera; return {};
  }
  function toca(p, i, azar){   // tocar una maceta hace lo que toque
    const x = p.plantas[i]; if(!x || !activa(p, i)) return null;
    if(!x.variedad){ const r = planta(p, i); return r && { que: 'planta', ...r }; }
    if(lista(p, x)){ const r = recoge(p, i, azar); return r && { que: 'cosecha', ...r }; }
    const r = riega(p, i); return r && { que: 'riego' };
  }
  function sube(p){
    const e = C.etapas[p.etapa + 1]; if(!e || e.pronto || p.dinero < e.coste) return null;
    p.dinero -= e.coste; p.etapa++; return { etapa: p.etapa };
  }
  // pedidos
  function pideAlgo(p, azar){
    const s = produce(p), op = s.length ? s.map(x => x[0]) : [p.semilla], prod = op[Math.floor(azar() * Math.min(3, op.length))];
    const u = s.filter(x => x[0] === prod).reduce((a, x) => a + x[1], 0);
    const n = Math.min(Math.floor(capacidad(p) * .6), Math.max(C.pedidos.minimo, Math.ceil(u * C.pedidos.segundos * (.7 + azar() * .6)))) * M.transporte.por[p.niveles.transporte];
    return { prod, n: Math.max(1, Math.min(Math.floor(capacidad(p) * .8), Math.round(n))), t: C.pedidos.dura };
  }
  function entrega(p, i){
    const x = p.pedidos[i]; if(!x || p.almacen[x.prod] < x.n || p.rt.escondido) return null;
    p.almacen[x.prod] -= x.n; p.pedidos.splice(i, 1); return cobraPedido(p, x);
  }
  function cobraPedido(p, x){ const e = pagoPedido(p, x); ingresa(p, e); p.cuenta.pedidos++; return { e, prod: x.prod }; }
  // eventos: op = 'a' | 'b'
  function decide(p, op, azar){
    const r = p.rt, ev = r.evento; if(!ev) return null; r.evento = null; p.cuenta.eventos++;
    let f = C.eventos.lista[ev.id][op][1], bien = null, e = 0;
    if(f.prob){ bien = (azar || Math.random)() < f.prob; f = bien ? f.bien : f.mal; }
    if(f.vende) for(const k in p.almacen){ const n = Math.floor(p.almacen[k] * f.vende); p.almacen[k] -= n; e += n * precio(p, k) * f.paga; }
    if(f.seg) e += f.seg * ingreso(p);
    if(e > 0) ingresa(p, e); else if(e < 0){ e = -Math.min(-e, p.dinero * .5); p.dinero += e; }
    if(f.calor) calienta(p, f.calor); if(f.hojas) p.hojas += f.hojas; if(f.trato) r.trato = f.trato;
    if(f.plantas) for(const x of p.plantas) x.t *= f.plantas;
    if(f.pierde) pierde(p, f.pierde);
    return { id: ev.id, e, bien, calor: f.calor || 0, hojas: f.hojas || 0, pierde: f.pierde || 0 };
  }
  function pierde(p, q){ let t = 0; for(const k in p.almacen){ const n = Math.ceil(p.almacen[k] * q); p.almacen[k] -= n; t += n; } return t; }
  // mafia
  function asalta(p, i){
    const t = TERR[i]; if(p.etapa < 7 || !t || p.territorios[i] || p.rt.asalto || p.dinero < t.coste || (t.jefe && nTerr(p) < TERR.length - 1)) return null;
    p.dinero -= t.coste; p.rt.asalto = { i, t: 0, dur: C.territorios.dura, op: opcionAsalto(p, i) }; return p.rt.asalto;
  }
  function muda(p){   // cambiar de ciudad: se queda lo que es tuyo de verdad
    const g = respetoGana(p); if(g < 1) return null; const n = nueva();
    for(const k of ['l', 'hojas', 'vistos', 'sonido', 'lote', 'cuenta', 'logros', 'tengo', 'puesto', 'pots', 'misiones', 'arbol']) n[k] = p[k];
    n.r = p.r + 1; n.respeto = p.respeto + g; n.cuenta.mudanzas++; reparte(n); for(const k in p) delete p[k]; Object.assign(p, n); return { respeto: g };
  }
  // lo que el árbol te da al llegar a una ciudad
  function reparte(n){
    const m = A.r_maleta.por * rama(n, 'r_maleta'); n.dinero = A.r_cartera.por[rama(n, 'r_cartera')]; n.etapa = 1 + rama(n, 'r_contactos');
    n.niveles.nico = Math.min(maximo('nico'), m); n.niveles.mochila = m; n.niveles.yaya = m;
  }
  const gastado = p => { let g = 0; for(const k in p.arbol) for(let i = 0; i < p.arbol[k]; i++) g += A[k].costes[i]; return g; };
  const respetoLibre = p => p.respeto - gastado(p);
  function crece(p, k){
    const x = A[k], n = rama(p, k); if(!x || n >= x.costes.length || respetoLibre(p) < x.costes[n]) return null;
    p.arbol[k] = n + 1; return { n: n + 1 };
  }
  // habilidades: una por personaje fichado
  const habilidades = p => Object.keys(HB).filter(k => p.niveles[k] > 0);
  const espera = (p, k) => HB[k].cada * (1 - A.r_garra.por * rama(p, 'r_garra'));
  function usa(p, k, azar){
    const h = HB[k], r = p.rt; if(!h || !p.niveles[k] || p.habs[k] > 0 || r.escondido || r.redada) return null;
    const s = { id: k, e: 0, n: 0 };
    if(k === 'yaya'){ for(const i of macetas(p)){ const x = p.plantas[i]; if(!x.variedad) continue; x.t = tCrece(p, x.variedad); const q = recoge(p, i, azar); if(q && !q.lleno){ s.n += q.n; planta(p, i); } } if(!s.n) return null; }
    else if(k === 'rayo'){ if(!p.pedidos.length) return null; for(const x of p.pedidos.splice(0)){ p.almacen[x.prod] -= Math.min(p.almacen[x.prod], x.n); s.e += cobraPedido(p, x).e; s.n++; } }
    else if(k === 'gestora'){ s.e = h.seg * ingreso(p); ingresa(p, s.e); }
    else if(k === 'banda'){ if(p.calor < 1) return null; p.calor = Math.max(0, p.calor - h.frio); }
    else r.ef[k] = h.dura;
    p.habs[k] = espera(p, k); p.cuenta.habilidades++; return s;
  }
  // logros, misiones y tienda
  const medida = (p, k) => k === 'etapa' ? p.etapa : k === 'territorios' ? nTerr(p) : k === 'estatua' ? p.niveles.c_estatua : k === 'arbol' ? Object.values(p.arbol).reduce((a, b) => a + b, 0) : p.cuenta[k] || 0;
  function mirarLogros(p){ const s = []; for(const k in C.logros){ const [q, n, , h] = C.logros[k]; if(!p.logros[k] && medida(p, q) >= n){ p.logros[k] = 1; p.hojas += h; s.push(k); } } return s; }
  function ponMisiones(p, dia){
    if(p.misiones.dia === dia) return; let s = 0; for(const c of dia) s = (s * 31 + c.charCodeAt(0)) % 9973;
    const op = Object.keys(C.misiones.lista).filter(k => (C.misiones.lista[k][2] || 1) <= p.etapa), l = [];
    while(l.length < 3 && op.length) l.push(op.splice((s = (s * 137 + 71) % 9973) % op.length, 1)[0]);
    p.misiones = { dia, lista: l.map(id => ({ id, base: p.cuenta[id], cobrada: false })) };
  }
  const avance = (p, m) => Math.min(C.misiones.lista[m.id][1], p.cuenta[m.id] - m.base);
  function cobraMision(p, i){ const m = p.misiones.lista[i]; if(!m || m.cobrada || avance(p, m) < C.misiones.lista[m.id][1]) return null; m.cobrada = true; p.hojas += C.misiones.hojas; return { hojas: C.misiones.hojas }; }
  function tienda(p, k){
    const x = C.tienda[k]; if(!x) return null; const s = k.split('_')[0];
    if(p.tengo[k]){ p.puesto[s] = p.puesto[s] === k ? '' : k; return { pone: !!p.puesto[s] }; }
    if(p.hojas < x.hojas) return null; p.hojas -= x.hojas;
    if(x.dura) p.pots[k] = (p.pots[k] || 0) + x.dura; else { p.tengo[k] = 1; p.puesto[s] = k; } return { compra: true };
  }

  /* ---- tiempo ---- ops: { patrulla: hay alguien mirando la pantalla, azar } */
  function avanza(p, seg, ops){
    const ev = [], o = ops || {}; let q = Math.min(seg, 120);
    while(q > 1e-6){ const d = Math.min(q, .25); paso(p, d, o, ev); q -= d; }
    return ev;
  }
  // vende hasta n unidades, de lo más caro a lo más barato
  function despacha(p, n, mult){ let e = 0, prod = null; while(n > 0){ const k = mejorProd(p); if(!k) break; const m = Math.min(n, suelto(p, k)); p.almacen[k] -= m; n -= m; e += m * precio(p, k) * mult; prod = prod || k; } return { e, prod, quedan: n }; }
  const entero = (r, k, x) => { const t = (r.frac[k] || 0) + x, n = Math.floor(t); r.frac[k] = t - n; return n; };
  function paso(p, d, o, ev){
    const r = p.rt, azar = o.azar || Math.random, lento = p.bajo ? H.bajoVende : 1; r.reloj += d; r.trato = Math.max(0, r.trato - d);
    for(const k in p.pots) if((p.pots[k] -= d) <= 0) delete p.pots[k];
    for(const k in p.habs) if((p.habs[k] -= d) <= 0) delete p.habs[k];
    for(const k in r.ef) if((r.ef[k] -= d) <= 0) delete r.ef[k];
    // venta a mano
    if(r.venta){ r.venta.t += d; if(r.venta.t >= r.venta.dur){ const v = r.venta, e = v.n * precio(p, v.prod); r.venta = null; ingresa(p, e); calienta(p, H.venta); p.cuenta.ventas++; ev.push({ q: 'venta', e, prod: v.prod }); } }
    // vender solo: zonas y Nico (escondidos no vende nadie)
    if(!r.escondido && !r.redada){
      for(let i = ZON.length - 1; i >= 0; i--){ const z = ZON[i]; if(!p.niveles[z]) continue; const n = entero(r, z, zonaSeg(p, z) * d * lento); if(n){ const s = despacha(p, n, M[z].paga * (1 - comision(p))); if(s.e){ ingresa(p, s.e); ev.push({ q: 'zona', i, e: s.e }); } } }
      if(p.niveles.nico){ const n = entero(r, 'nico', nicoSeg(p) * d * lento);
        if(n){ const s = despacha(p, n, 1); let e = s.e; const c = Math.min(s.quedan, Math.floor(p.dinero / P.colega.compra)); if(c > 0){ p.dinero -= c * P.colega.compra; e += c * precio(p, 'colega'); } if(e){ ingresa(p, e); ev.push({ q: 'nico', e, prod: s.prod || 'colega' }); } } }
    }
    const tp = tapas(p); if(tp) ingresa(p, tp * d);
    // fabricar: lo mejor puede llenar el almacén; lo demás deja hueco
    const cap = capacidad(p), prodMax = MAQ.concat(p.semilla).filter(k => P[k].maq ? p.niveles[P[k].maq] : 1).sort((a, b) => P[b].precio - P[a].precio)[0];
    const mete = (k, u) => { const n = entero(r, 'h' + k, u * d); if(n){ const l = Math.floor(cap * (k === prodMax ? 1 : .75) - ocupado(p)); if(l > 0) p.almacen[k] += Math.min(l, n); } };
    for(const k of MAQ) if(p.niveles[P[k].maq]) mete(k, maqSeg(p, k));
    if(p.niveles.cuadrilla) mete(p.semilla, cuadrillaSeg(p));
    // plantas y La Yaya
    const ms = macetas(p);
    for(const i of ms){ const x = p.plantas[i]; if(x.variedad){ x.t = Math.min(x.t + d, tCrece(p, x.variedad)); x.agua = Math.max(0, x.agua - d); } }
    if(p.niveles.yaya && ms.length){
      r.yaya += d; const es = yayaEspera(p);
      if(r.yaya >= es){
        let i = ms.find(j => lista(p, p.plantas[j])), hecho = null;
        if(i !== undefined && libre(p) >= 1){ hecho = recoge(p, i, azar); if(hecho) ev.push({ q: 'yaya', i, ...hecho }); planta(p, i); }
        else if((i = ms.find(j => !p.plantas[j].variedad)) !== undefined) hecho = planta(p, i);
        else if((i = ms.find(j => !lista(p, p.plantas[j]) && p.plantas[j].agua <= 0)) !== undefined){ hecho = riega(p, i); ev.push({ q: 'riego', i }); }
        r.yaya = hecho ? 0 : es;
      }
    }
    // pedidos y Rayo
    if(p.etapa >= 3){
      p.pedidos = p.pedidos.filter(x => (x.t -= d) > 0);
      if((r.pedT -= d) <= 0){ r.pedT = C.pedidos.cada / (1 + .05 * p.niveles.fijos); if(p.pedidos.length < C.pedidos.tope){ p.pedidos.push(pideAlgo(p, azar)); ev.push({ q: 'pedido' }); } }
      const w = r.entrega; if(w){ w.t += d; if(w.t >= w.dur){ r.entrega = null; ev.push({ q: 'entregado', ...cobraPedido(p, w.pedido) }); } }
      else if(p.niveles.rayo && !r.escondido && !r.redada){ const i = p.pedidos.findIndex(x => p.almacen[x.prod] >= x.n); if(i >= 0){ const x = p.pedidos.splice(i, 1)[0]; p.almacen[x.prod] -= x.n; r.entrega = { pedido: x, t: 0, dur: rayoEspera(p) }; } }
    }
    // asalto
    const a = r.asalto; if(a){ a.t += d; if(a.t >= a.dur){ r.asalto = null; const gana = azar() < a.op; if(gana) p.territorios[a.i] = 1; else { p.dinero += TERR[a.i].coste * C.territorios.devuelve; calienta(p, C.territorios.calor); } ev.push({ q: 'asalto', i: a.i, gana, jefe: !!TERR[a.i].jefe }); } }
    // Calor: solo sube con alguien delante
    if(r.redada && (r.redada.t += d) >= H.dura) r.redada = null;
    if(p.etapa >= H.etapa){ const c = calorSeg(p); if(c < 0 || o.patrulla) p.calor = Math.max(0, Math.min(100, p.calor + c * d)); if(p.calor >= 100){ if(o.patrulla){ devuelve(p); const n = pierde(p, H.redada); p.calor = H.tras; p.cuenta.redadas++; r.redada = { t: 0 }; r.evento = null; ev.push({ q: 'redada', n }); } else p.calor = 99; } }
    if(o.patrulla && !r.redada){ patrulla(p, d, azar, ev); eventos(p, d, azar, ev); }
  }
  function eventos(p, d, azar, ev){
    const r = p.rt, E = C.eventos; if(p.etapa < E.etapa) return;
    if(r.evento){ if((r.evento.t -= d) <= 0) r.evento = null; return; }
    if(r.guardia || (r.evT -= d) > 0) return;
    const op = Object.keys(E.lista).filter(k => (E.lista[k].etapa || 0) <= p.etapa), id = op[Math.floor(azar() * op.length)]; r.evT = E.cada[0] + azar() * (E.cada[1] - E.cada[0]); r.evento = { id, t: E.dura }; ev.push({ q: 'evento', id });
  }
  function patrulla(p, d, azar, ev){
    const r = p.rt, g = r.guardia;
    if(!g){
      if(p.pots.pot_vacas || r.evento) return;
      r.prox -= d; if(r.prox > 0) return;
      r.guardia = { estado: 'aviso', t: 0, dur: avisoSeg(p), auto: azar() < M.silbido.auto * p.niveles.silbido }; ev.push({ q: 'aviso' }); return;
    }
    g.t += d;
    if(g.estado === 'aviso'){
      if(g.auto && !r.escondido && g.t > g.dur * .6){ esconde(p, true); g.solo = true; ev.push({ q: 'soloEscondido' }); }
      if(g.t >= g.dur){ g.pelos = r.escondido && !g.solo && r.reloj - r.escT <= G.porLosPelos; g.estado = 'ronda'; g.t = 0; g.dur = G.ronda; g.cuela = azar() < M.disfraz.pasa * p.niveles.disfraz; }
      return;
    }
    if(!r.escondido && !g.cuela){
      const tope = Math.max(G.topeMinimo, Math.max(ritmo(p), ritmoMano(p)) * G.topeSegundos);
      const aviso = !p.vistos.multa; p.vistos.multa = 1;                               // la primera es solo un susto
      const e = aviso ? 0 : Math.floor(Math.min(p.dinero * G.multa, tope) * (1 - M.disfraz.por * p.niveles.disfraz));
      p.dinero -= e; p.cuenta.multas++; if(!aviso) calienta(p, H.multa); devuelve(p); termina(p, azar); ev.push({ q: 'multa', e, aviso }); return;
    }
    if(g.t >= g.dur){
      const cuela = !r.escondido, pelos = !!g.pelos && !cuela; let e = 0;
      if(pelos){ e = G.bonusVentas * precio(p, 'colega') * porVenta(p); ingresa(p, e); p.cuenta.pelos++; }
      if(r.escondido) esconde(p, false);
      p.cuenta.esquivas++; termina(p, azar); ev.push({ q: 'esquiva', e, pelos, cuela });
    }
  }
  function termina(p, azar){ p.rt.guardia = null; p.rt.prox = (G.cada[0] + azar() * (G.cada[1] - G.cada[0])) * (1 + M.ventilacion.por * p.niveles.ventilacion) * (1 + A.r_fama.por * rama(p, 'r_fama')); }

  // vuelta tras estar fuera: ganancias al 50 %, máx. 8 h (más con La Gestora); las plantas siguen creciendo
  const fuera = p => ({ factor: Math.min(1, C.offline.factor + M.gestora.por * p.niveles.gestora + M.i_hamaca.por * p.niveles.i_hamaca + A.r_siesta.por * rama(p, 'r_siesta')), horas: C.offline.maxHoras + M.gestora.horas * p.niveles.gestora });
  function vuelve(p, seg){
    if(!(seg > 0)) return { e: 0, seg: 0 };
    devuelve(p); const w = p.rt.entrega; if(w) cobraPedido(p, w.pedido);
    const a = p.rt.asalto; if(a) p.dinero += TERR[a.i].coste;       // un asalto a medias se cancela y se devuelve
    for(const k in p.pots) if((p.pots[k] -= seg) <= 0) delete p.pots[k];
    for(const k in p.habs) if((p.habs[k] -= seg) <= 0) delete p.habs[k];
    const guardados = p.pots; p.pots = {}; p.rt = tiempoReal(); const f = fuera(p), s = Math.min(seg, f.horas * 3600), e = Math.floor(ritmo(p) * s * f.factor * (p.bajo ? H.bajoVende : 1)); p.pots = guardados;
    for(const i of macetas(p)){ const x = p.plantas[i]; if(x.variedad) x.t = Math.min(x.t + seg, tCrece(p, x.variedad)); }
    if(p.etapa >= 5) for(const q of produce(p)) if(P[q[0]].maq) p.almacen[q[0]] += Math.max(0, Math.min(Math.floor(q[1] * seg * .1), Math.floor(capacidad(p) * .5 - ocupado(p))));
    p.calor = Math.max(0, p.calor - H.enfria * seg); p.pedidos = p.pedidos.filter(x => (x.t -= seg) > 0);
    ingresa(p, e); return { e, seg: s, tope: seg > s };
  }

  const SUF = ['', ' K', ' M', ' B', ' T', ' aa', ' ab', ' ac', ' ad', ' ae', ' af', ' ag'];
  function abrevia(n){
    n = fin(n, 0); if(n < 1000){ const x = n < 100 && Math.abs(n - Math.round(n)) > .05 ? Math.floor(n * 10 + 1e-6) / 10 : Math.floor(n + 1e-6); return String(x).replace('.', ','); }
    const i = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / Math.pow(1000, i);
    return (v < 100 ? Math.floor(v * 10 + 1e-6) / 10 : Math.floor(v + 1e-6)).toString().replace('.', ',') + SUF[i];
  }

  window.TrapiLogica = { nueva, guarda, carga, avanza, vuelve, mejora, compra, pilla, vende, esconde, variedad, toca, sube, entrega, decide, asalta, muda, usa, habilidades, espera, crece, rama, respetoLibre, tienda, mirarLogros, ponMisiones, avance, cobraMision,
    activa, macetas, maximo, precio, tVenta, porVenta, capacidad, ocupado, libre, tCrece, cosecha, fase, lista, ritmo, ritmoMano, ingreso, calorSeg, avisoSeg, pagoPedido, opcionAsalto, respetoGana, fuerza, nTerr, medida, fuera, comision, nivSeg, abrevia, mejorProd, suelto, hito, VAR, MAQ, ZON, TAP, ULTIMA };
})();
