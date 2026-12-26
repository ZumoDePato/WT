/* Reglas del juego: sin dibujo, sin DOM y sin reloj propio. Todo avanza con avanza(partida, segundos). */
(function(){
  const C = window.TrapiCfg, M = C.mejoras, P = C.productos, G = C.guardia;
  const VAR = Object.keys(P).filter(k => P[k].crece);
  const fin = (v, d) => typeof v === 'number' && isFinite(v) && v >= 0 ? v : d;
  const ent = (v, d) => Math.floor(fin(v, d));

  function nueva(){
    const niveles = {}; for(const k in M) niveles[k] = 0;
    const almacen = {}; for(const k in P) almacen[k] = 0;
    return { v: C.version, r: 0, l: 0, u: 0, dinero: C.inicio.dinero, hojas: 0, etapa: 1, niveles, almacen,
      plantas: [], semilla: 'parque', variedades: { parque: 1 }, vistos: {}, sonido: true, lote: 1,
      cuenta: { ventas: 0, cosechas: 0, multas: 0, esquivas: 0 }, visto: 0, rt: tiempoReal() };
  }
  // lo que no se guarda
  function tiempoReal(){ return { venta: null, escondido: false, escT: 0, guardia: null, prox: G.primera, nico: 0, yaya: 0, reloj: 0 }; }

  function guarda(p, ahora){ p.u = p.visto = ahora; const { rt, ...x } = p; if(rt.venta){ x.almacen = { ...x.almacen }; x.almacen[rt.venta.prod] += rt.venta.n; } return JSON.stringify(x); }
  function carga(txt){
    let d; try{ d = JSON.parse(txt); }catch(e){ return null; }
    if(!d || typeof d !== 'object' || !(d.v >= 1) || d.v > C.version) return null;   // aquí irán las migraciones de versiones futuras
    const p = nueva();
    p.r = ent(d.r, 0); p.l = fin(d.l, 0); p.u = fin(d.u, 0); p.visto = fin(d.visto, 0);
    p.dinero = fin(d.dinero, 0); p.hojas = ent(d.hojas, 0); p.etapa = Math.min(2, Math.max(1, ent(d.etapa, 1)));
    for(const k in M) p.niveles[k] = Math.min(maximo(k), ent(d.niveles && d.niveles[k], 0));
    for(const k in P) p.almacen[k] = ent(d.almacen && d.almacen[k], 0);
    for(const k of VAR) if(d.variedades && d.variedades[k]) p.variedades[k] = 1;
    p.semilla = p.variedades[d.semilla] ? d.semilla : 'parque';
    for(let i = 0; i < huecos(p); i++){ const x = (Array.isArray(d.plantas) && d.plantas[i]) || {}; p.plantas.push(VAR.includes(x.variedad) ? { variedad: x.variedad, t: fin(x.t, 0), agua: 0 } : vacia()); }
    if(d.vistos && typeof d.vistos === 'object') for(const k of Object.keys(d.vistos).slice(0, 40)) p.vistos[k] = 1;
    p.sonido = d.sonido !== false; p.lote = [1, 10, 'max'].includes(d.lote) ? d.lote : 1;
    for(const k in p.cuenta) p.cuenta[k] = ent(d.cuenta && d.cuenta[k], 0);
    return p;
  }
  const vacia = () => ({ variedad: null, t: 0, agua: 0 });
  const huecos = p => p.etapa < 2 ? 0 : 1 + p.niveles.macetas;

  /* ---- fórmulas ---- */
  const hito = n => { let m = 1; for(const h of C.hitos) if(n >= h) m *= 2; return m; };
  const maximo = k => M[k].costes ? M[k].costes.length : (M[k].max || 9999);
  const costeNivel = (k, n) => M[k].costes ? M[k].costes[n] : Math.ceil(M[k].base * Math.pow(C.crecimiento, n));
  // cuántos niveles y cuánto cuestan, según x1 / x10 / Máx
  function compra(p, k, lote){
    const n0 = p.niveles[k], tope = maximo(k) - n0; if(tope <= 0) return { n: 0, coste: 0, tope: true };
    const pide = Math.min(tope, lote === 'max' ? 1e4 : lote); let n = 0, coste = 0;
    while(n < pide){ const c = costeNivel(k, n0 + n); if(lote === 'max' && n && coste + c > p.dinero) break; coste += c; n++; }
    return { n, coste, tope: false };
  }
  const multPrecio = p => (1 + M.labia.por * p.niveles.labia) * hito(p.niveles.labia);
  const precio = (p, k) => P[k].precio * multPrecio(p) * (P[k].crece ? 1 + M.abono.por * p.niveles.abono : 1);
  const tVenta = p => C.venta.segundos * Math.pow(M.manos.por, p.niveles.manos) / hito(p.niveles.manos);
  const porVenta = p => (1 + p.niveles.clientela) * hito(p.niveles.clientela);
  const capacidad = p => C.almacenBase + M.mochila.por * p.niveles.mochila * hito(p.niveles.mochila) + M.armario.por[p.niveles.armario];
  const ocupado = p => { let t = p.rt.venta ? p.rt.venta.n : 0; for(const k in p.almacen) t += p.almacen[k]; return t; };
  const libre = p => Math.max(0, capacidad(p) - ocupado(p));
  const tCrece = (p, v) => P[v].crece / M.luz.por[p.niveles.luz] / (1 + M.riego.por * p.niveles.riego);
  const cosecha = (p, v) => Math.round(P[v].cosecha * M.maceta.por[p.niveles.maceta]);
  const nicoSeg = p => M.nico.por * p.niveles.nico * hito(p.niveles.nico);          // unidades por segundo
  const yayaEspera = p => p.niveles.yaya ? Math.max(.5, M.yaya.espera * Math.pow(M.yaya.por, p.niveles.yaya - 1) / hito(p.niveles.yaya)) : Infinity;
  const mejorProd = p => { let b = null; for(const k in p.almacen) if(p.almacen[k] > 0 && (!b || P[k].precio > P[b].precio)) b = k; return b; };
  const fase = (p, x) => !x.variedad ? 0 : Math.min(4, Math.floor(4 * x.t / tCrece(p, x.variedad)));
  const lista = (p, x) => !!x.variedad && x.t >= tCrece(p, x.variedad);
  const avisoSeg = p => G.aviso + M.silbido.por * p.niveles.silbido;

  // € limpios por segundo sin tocar nada (es la base de lo que se gana fuera)
  function ritmo(p){
    const n = nicoSeg(p); if(!n) return 0;
    const v = p.semilla, ciclo = p.niveles.yaya && p.etapa > 1 ? tCrece(p, v) + yayaEspera(p) : Infinity;
    const c = cosecha(p, v), prod = huecos(p) * c / ciclo, planta = Math.min(prod, n);
    const deColega = Math.max(0, precio(p, 'colega') - P.colega.compra);
    return Math.max(0, planta * (precio(p, v) - P[v].semilla / c) + (n - planta) * deColega);
  }
  const ritmoMano = p => porVenta(p) * (precio(p, mejorProd(p) || 'colega') - P.colega.compra) / tVenta(p);

  /* ---- acciones ---- devuelven algo falso si no se puede */
  function ingresa(p, e){ p.dinero += e; p.l += e; }
  function mejora(p, k, lote){
    if(!M[k] || M[k].etapa > p.etapa) return null;
    const c = compra(p, k, lote || 1); if(!c.n || c.coste > p.dinero) return null;
    const antes = hito(p.niveles[k]); p.dinero -= c.coste; p.niveles[k] += c.n;
    while(p.plantas.length < huecos(p)) p.plantas.push(vacia());
    return { ...c, hito: !M[k].costes && hito(p.niveles[k]) > antes };
  }
  // compra botes; sin blanca y sin nada, el colega fía una
  function pilla(p){
    if(p.rt.escondido) return null;
    const l = Math.floor(libre(p)); if(l < 1) return { lleno: true };
    let n = Math.min(l, Math.floor(p.dinero / P.colega.compra));
    if(n < 1){ if(ocupado(p)) return null; p.almacen.colega++; return { n: 1, coste: 0, fiado: true }; }
    p.dinero -= n * P.colega.compra; p.almacen.colega += n; return { n, coste: n * P.colega.compra };
  }
  function vende(p){
    const r = p.rt; if(r.venta || r.escondido) return null;
    const k = mejorProd(p); if(!k) return null;
    const n = Math.min(porVenta(p), p.almacen[k]); p.almacen[k] -= n; r.venta = { prod: k, n, t: 0, dur: tVenta(p) }; return r.venta;
  }
  function devuelve(p){ const v = p.rt.venta; if(v){ p.almacen[v.prod] += v.n; p.rt.venta = null; } }
  function esconde(p, si){ const r = p.rt; if(si === r.escondido) return; r.escondido = si; r.escT = r.reloj; if(si) devuelve(p); }
  function variedad(p, v){
    const d = P[v]; if(!d || !d.crece || d.etapa > p.etapa) return null;
    if(!p.variedades[v]){ if(p.dinero < d.desbloqueo) return null; p.dinero -= d.desbloqueo; p.variedades[v] = 1; p.semilla = v; return { nueva: true }; }
    p.semilla = v; return {};
  }
  function planta(p, i){
    const x = p.plantas[i]; if(!x || x.variedad) return null;
    let v = p.semilla; if(p.dinero < P[v].semilla) v = 'parque';
    const gratis = p.dinero < P[v].semilla && !ocupado(p) && p.plantas.every(q => !q.variedad);   // nunca te quedas atascado
    if(p.dinero < P[v].semilla && !gratis) return null;
    if(!gratis) p.dinero -= P[v].semilla;
    x.variedad = v; x.t = 0; x.agua = 0; return { v };
  }
  function recoge(p, i, azar){
    const x = p.plantas[i]; if(!x || !lista(p, x)) return null;
    const v = x.variedad, l = Math.floor(libre(p)); if(l < 1) return { lleno: true };
    const doble = (azar || Math.random)() < P[v].suerte + M.abono.suerte * p.niveles.abono, n = Math.min(l, cosecha(p, v) * (doble ? 2 : 1));
    p.almacen[v] += n; p.plantas[i] = vacia(); p.cuenta.cosechas++; return { v, n, doble };
  }
  function riega(p, i){
    const x = p.plantas[i]; if(!x || !x.variedad || lista(p, x) || x.agua > 0) return null;
    x.t += tCrece(p, x.variedad) * C.riego.adelanta; x.agua = C.riego.espera; return {};
  }
  function toca(p, i, azar){   // tocar una maceta hace lo que toque
    const x = p.plantas[i]; if(!x) return null;
    if(!x.variedad){ const r = planta(p, i); return r && { que: 'planta', ...r }; }
    if(lista(p, x)){ const r = recoge(p, i, azar); return r && { que: 'cosecha', ...r }; }
    const r = riega(p, i); return r && { que: 'riego' };
  }
  function sube(p){
    const e = C.etapas[p.etapa + 1]; if(!e || e.pronto || p.dinero < e.coste) return null;
    p.dinero -= e.coste; p.etapa++; while(p.plantas.length < huecos(p)) p.plantas.push(vacia()); return { etapa: p.etapa };
  }

  /* ---- tiempo ---- ops: { patrulla: hay alguien mirando la pantalla, azar } */
  function avanza(p, seg, ops){
    const ev = [], o = ops || {}; let q = Math.min(seg, 120);
    while(q > 1e-6){ const d = Math.min(q, .25); paso(p, d, o, ev); q -= d; }
    return ev;
  }
  function paso(p, d, o, ev){
    const r = p.rt, azar = o.azar || Math.random; r.reloj += d;
    // venta a mano
    if(r.venta){ r.venta.t += d; if(r.venta.t >= r.venta.dur){ const v = r.venta, e = v.n * precio(p, v.prod); r.venta = null; ingresa(p, e); p.cuenta.ventas++; ev.push({ q: 'venta', e, prod: v.prod }); } }
    // Nico compra y vende (escondidos no vende nadie)
    if(p.niveles.nico && !r.escondido){
      r.nico += nicoSeg(p) * d; const n = Math.floor(r.nico);
      if(n >= 1){ r.nico -= n; let quedan = n, e = 0, pr = 'colega';
        while(quedan > 0){ const k = mejorProd(p); if(!k) break; const m = Math.min(quedan, p.almacen[k]); p.almacen[k] -= m; quedan -= m; e += m * precio(p, k); pr = k; }
        const c = Math.min(quedan, Math.floor(p.dinero / P.colega.compra)); if(c > 0){ p.dinero -= c * P.colega.compra; e += c * precio(p, 'colega'); }
        if(e){ ingresa(p, e); ev.push({ q: 'nico', e, prod: pr }); } }
    }
    // plantas y La Yaya
    for(const x of p.plantas) if(x.variedad){ x.t = Math.min(x.t + d, tCrece(p, x.variedad)); x.agua = Math.max(0, x.agua - d); }
    if(p.niveles.yaya && p.plantas.length){
      r.yaya += d;
      if(r.yaya >= yayaEspera(p)){
        let i = p.plantas.findIndex(x => lista(p, x)), hecho = null;
        if(i >= 0 && libre(p) >= 1){ hecho = recoge(p, i, azar); if(hecho) ev.push({ q: 'yaya', i, ...hecho }); planta(p, i); }
        else if((i = p.plantas.findIndex(x => !x.variedad)) >= 0) hecho = planta(p, i);
        else if((i = p.plantas.findIndex(x => !lista(p, x) && x.agua <= 0)) >= 0){ hecho = riega(p, i); ev.push({ q: 'riego', i }); }
        r.yaya = hecho ? 0 : yayaEspera(p);
      }
    }
    if(o.patrulla) patrulla(p, d, azar, ev);
  }
  function patrulla(p, d, azar, ev){
    const r = p.rt, g = r.guardia;
    if(!g){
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
      p.dinero -= e; p.cuenta.multas++; devuelve(p); termina(p, azar); ev.push({ q: 'multa', e, aviso }); return;
    }
    if(g.t >= g.dur){
      const cuela = !r.escondido, pelos = !!g.pelos && !cuela; let e = 0;
      if(pelos){ e = G.bonusVentas * precio(p, 'colega') * porVenta(p); ingresa(p, e); }
      if(r.escondido) esconde(p, false);
      p.cuenta.esquivas++; termina(p, azar); ev.push({ q: 'esquiva', e, pelos, cuela });
    }
  }
  function termina(p, azar){ p.rt.guardia = null; p.rt.prox = (G.cada[0] + azar() * (G.cada[1] - G.cada[0])) * (1 + M.ventilacion.por * p.niveles.ventilacion); }

  // vuelta tras estar fuera: ganancias al 50 %, máx. 8 h; las plantas siguen creciendo
  function vuelve(p, seg){
    if(!(seg > 0)) return { e: 0, seg: 0 };
    const s = Math.min(seg, C.offline.maxHoras * 3600), e = Math.floor(ritmo(p) * s * C.offline.factor);
    for(const x of p.plantas) if(x.variedad) x.t = Math.min(x.t + seg, tCrece(p, x.variedad));
    devuelve(p); ingresa(p, e); p.rt = tiempoReal(); return { e, seg: s, tope: seg > s };
  }

  const SUF = ['', ' K', ' M', ' B', ' T', ' aa', ' ab', ' ac', ' ad', ' ae', ' af', ' ag'];
  function abrevia(n){
    n = fin(n, 0); if(n < 1000){ const x = n < 100 && Math.abs(n - Math.round(n)) > .05 ? Math.floor(n * 10 + 1e-6) / 10 : Math.floor(n + 1e-6); return String(x).replace('.', ','); }
    const i = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / Math.pow(1000, i);
    return (v < 100 ? Math.floor(v * 10 + 1e-6) / 10 : Math.floor(v + 1e-6)).toString().replace('.', ',') + SUF[i];
  }

  window.TrapiLogica = { nueva, guarda, carga, avanza, vuelve, mejora, compra, pilla, vende, esconde, variedad, toca, sube, maximo, precio, tVenta, porVenta, capacidad, ocupado, libre,
    tCrece, cosecha, fase, lista, ritmo, avisoSeg, abrevia, mejorProd, yayaEspera, nicoSeg, multPrecio, hito, VAR };
})();
