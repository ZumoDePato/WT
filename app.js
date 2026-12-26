'use strict';
/* =========================================================
   WT · Simple Weed Tracker
   Local-first: todo se guarda en el móvil y, si hay cuenta,
   se sincroniza cifrado (AES-GCM con clave de tu contraseña).
   ========================================================= */

/* ---------- config ---------- */
const FB = { key: 'AIzaSyDNSDug6muhlciNGkKuAeg3vOePqYj-sEo', project: 'wt-app-fc57c' };
const LS = 'simple-weed-tracker-v1';      // mismo nombre de siempre: no se pierden datos
const LS_BAK = LS + '-backup';
const LS_SEC = 'wt-sec';                  // PIN / Face ID (solo este móvil)
const LS_SES = 'wt-session';              // sesión de la cuenta (solo este móvil)
const LS_JUEGO = 'wt-juego';              // partida del juego en este móvil
const TYPES = [
  {id:'polen', name:'Polen', color:'#C9A15B'},
  {id:'choco', name:'Choco', color:'#6B4226'},
  {id:'dry',   name:'Dry',   color:'#8FA84E'},
  {id:'maria', name:'Maria', color:'#3F9A3A'}
];
const TYPE_IDS = TYPES.map(t => t.id);

/* ---------- utilidades ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const ID_RE = /^[a-z0-9]{4,40}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const pad2 = n => String(n).padStart(2,'0');
const key = d => `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const today = () => { const t = new Date(); t.setHours(0,0,0,0); return t; };
const todayKey = () => key(today());
const monday = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return addDays(x, -((x.getDay()+6)%7)); };
const fmt = (d,o) => d.toLocaleDateString('es-ES', o);
const daysBetween = (a,b) => Math.round((b - a) / 864e5);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.').replace(/[^\d.\-]/g,'')); return isFinite(n) ? n : NaN; };
const clamp = (n,a,b) => Math.min(b, Math.max(a, n));
const r1 = n => (Math.round(n*10)/10).toLocaleString('es-ES');
const b64 = buf => { let s=''; const u = new Uint8Array(buf); for (let i=0;i<u.length;i++) s += String.fromCharCode(u[i]); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rand = n => crypto.getRandomValues(new Uint8Array(n));

/* ---------- datos ---------- */
function defSettings(){
  return { dayCap:3, weekCap:12, dayCapP:10, weekCapP:60, moneyCap:60, useNick:true, hideMoney:false, discreet:false, theme:'light', themeChosen:false,
           gPerJoint:0.33, stockFrom:'', reduce:{on:false, from:3, target:1, start:''},
           mode:'', slab:'', stockCut:null, coins:0, cw:{}, owned:[], pal:'mint', fx:'ceniza', plants:true, ash:true, bonusDay:'' };
}
function def(){ return { v:2, counts:{}, countsU:{}, pitis:{}, log:[], buys:[], dealers:[], del:{}, game:null, settings:defSettings(), settingsU:0, updatedAt:0 }; }

/* partida del juego: {r,l,u,s} (reinicios, total ganado, fecha y texto opaco del propio juego) */
function juegoLimpio(g){ const n = v => typeof v === 'number' && v >= 0 && v <= 1e300; return g && typeof g === 'object' && n(g.r) && n(g.l) && n(g.u) && typeof g.s === 'string' && g.s.length <= 60000 && g.s[0] === '{' ? { r:g.r, l:g.l, u:g.u, s:g.s } : null; }
// > 0 si a es mejor que b
const juegoCmp = (a, b) => !a || !b ? !!a - !!b : (a.r - b.r) || (a.l - b.l) || (a.u - b.u);
const juegoMejor = (a, b) => juegoCmp(b, a) > 0 ? b : a;
const juegoLocal = () => juegoLimpio(readJSON(LS_JUEGO));
function juegoAlDia(){ const j = juegoLocal(); if(juegoCmp(j, S.game) > 0){ S.game = j; save(); } }

const str = (v, max) => String(v ?? '').slice(0, max);
function sanitize(d){
  const o = def();
  if(!d || typeof d !== 'object') return o;
  if(d.counts && typeof d.counts === 'object') for(const [k,v] of Object.entries(d.counts)){ const n = Math.round(num(v)); if(DAY_RE.test(k) && n > 0) o.counts[k] = clamp(n,0,99); }
  if(d.countsU && typeof d.countsU === 'object') for(const [k,v] of Object.entries(d.countsU)){ const n = num(v); if(DAY_RE.test(k) && n > 0) o.countsU[k] = n; }
  if(d.pitis && typeof d.pitis === 'object') for(const [k,v] of Object.entries(d.pitis)){ const n = Math.round(num(v)); if(DAY_RE.test(k) && n > 0 && o.counts[k]) o.pitis[k] = clamp(n,0,o.counts[k]); }
  if(Array.isArray(d.log)) o.log = d.log.map(Number).filter(t => isFinite(t) && t > 1e12 && t < 4e12).slice(-20000);
  const ids = new Set();
  const cleanId = v => { let id = String(v ?? ''); if(!ID_RE.test(id) || ids.has(id)) id = uid(); ids.add(id); return id; };
  if(Array.isArray(d.dealers)) o.dealers = d.dealers.filter(x => x && typeof x === 'object').slice(0,500).map(x => ({
    id: cleanId(x.id), nick: str(x.nick,40), name: str(x.name,60), zone: str(x.zone,60),
    types: Array.isArray(x.types) ? x.types.filter(t => TYPE_IDS.includes(t)) : [],
    rating: clamp(Math.round(num(x.rating))||0,0,5), note: str(x.note,500), u: num(x.u)||0
  }));
  const dealerIds = new Set(o.dealers.map(x => x.id));
  if(Array.isArray(d.buys)) o.buys = d.buys.filter(x => x && typeof x === 'object').slice(0,5000).map(x => {
    const g = num(x.grams);
    return { id: cleanId(x.id), date: DAY_RE.test(x.date) ? x.date : todayKey(),
      kind: x.kind === 'piti' ? 'piti' : '', amount: clamp(num(x.amount)||0, 0, 100000), grams: isFinite(g) && g > 0 ? clamp(g,0,10000) : '',
      type: TYPE_IDS.includes(x.type) ? x.type : 'maria', dealer: dealerIds.has(x.dealer) ? x.dealer : '',
      rating: clamp(Math.round(num(x.rating))||0,0,5), paid: x.paid !== false, u: num(x.u)||0 };
  });
  if(d.del && typeof d.del === 'object') for(const [k,v] of Object.entries(d.del)) if(ID_RE.test(k) && num(v) > 0) o.del[k] = num(v);
  const s = d.settings || {}, ds = defSettings(), cw = {};
  if(s.cw && typeof s.cw === 'object') for(const k of Object.keys(s.cw).slice(0,8)){ const v = s.cw[k]; if(/^[a-z0-9]{6,16}$/.test(k) && Array.isArray(v)) cw[k] = [clamp(Math.round(num(v[0])),0,1e7), clamp(Math.round(num(v[1])),0,1e7)]; }
  const cwBal = Object.values(cw).reduce((t, v) => t + v[0] - v[1], 0);
  o.settings = {
    dayCapP: clamp(Math.round(num(s.dayCapP))||ds.dayCapP,1,100), weekCapP: clamp(Math.round(num(s.weekCapP))||ds.weekCapP,1,700),
    dayCap: clamp(Math.round(num(s.dayCap))||ds.dayCap,1,50), weekCap: clamp(Math.round(num(s.weekCap))||ds.weekCap,1,300),
    moneyCap: clamp(num(s.moneyCap)||ds.moneyCap,1,100000), useNick: s.useNick !== false, hideMoney: !!s.hideMoney,
    discreet: !!s.discreet, themeChosen: !!s.themeChosen,
    theme: !s.themeChosen ? 'light' : ['auto','light','dark'].includes(s.theme) ? s.theme : 'light',
    gPerJoint: clamp(num(s.gPerJoint)||ds.gPerJoint,0.05,5), stockFrom: DAY_RE.test(s.stockFrom) ? s.stockFrom : '',
    mode: ['weed','tabaco','mixto'].includes(s.mode) ? s.mode : '', slab: ['hash','dry','choco','polen','maria'].includes(s.slab) ? s.slab : '', stockCut: s.stockCut && typeof s.stockCut === 'object' ? { g: clamp(num(s.stockCut.g),0,100000), j: clamp(Math.round(num(s.stockCut.j)),0,1e6) } : null, cw, coins: Object.keys(cw).length ? clamp(cwBal,0,99999) : clamp(Math.round(num(s.coins)),0,99999), owned: Array.isArray(s.owned) ? [...new Set(s.owned.map(x => String(x)).filter(x => /^[a-z]{2,12}$/.test(x)))].slice(0,40) : [],
    pal: /^[a-z]{2,12}$/.test(s.pal) ? s.pal : 'mint', fx: /^[a-z]{2,12}$/.test(s.fx) ? s.fx : 'ceniza', plants: s.plants !== false, ash: s.ash !== false,
    bonusDay: DAY_RE.test(s.bonusDay) ? s.bonusDay : '',
    reduce: { on: !!(s.reduce && s.reduce.on), from: clamp(Math.round(num(s.reduce?.from))||3,1,50),
              target: clamp(Math.round(num(s.reduce?.target))||1,0,50), start: DAY_RE.test(s.reduce?.start) ? s.reduce.start : '' }
  };
  o.game = juegoLimpio(d.game);
  o.settingsU = num(d.settingsU)||0;
  o.updatedAt = num(d.updatedAt)||0;
  return o;
}

function readJSON(k){ try{ const r = localStorage.getItem(k); return r ? JSON.parse(r) : null; }catch(e){ return null; } }
function writeJSON(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
function load(){ const d = readJSON(LS) || readJSON(LS_BAK); return d ? sanitize(d) : def(); }

let S = load();
const DEV = (() => { try{ let d = localStorage.getItem('wt-dev'); if(!/^[a-z0-9]{6,16}$/.test(d || '')){ d = (Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-5)).replace(/[^a-z0-9]/g, 'x'); localStorage.setItem('wt-dev', d); } return d; }catch(e){ return 'nodev' + Math.floor(Math.random() * 9e5); } })();
let SEC = readJSON(LS_SEC) || {};
let SES = readJSON(LS_SES) || null;

function persist(){ const j = JSON.stringify(S); try{ localStorage.setItem(LS, j); localStorage.setItem(LS_BAK, j); }catch(e){ toast('No se ha podido guardar en el móvil'); } }
function save(){ S.updatedAt = Date.now(); persist(); scheduleSync(); }
function touchSettings(){ S.settingsU = Date.now(); save(); }
try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}

/* ---------- textos (modo discreto) ---------- */
const WORDS = {
  normal:  { app:'Simple Weed Tracker', sub:'Lleva la cuenta, sin rayarte', one:'porro', many:'porros', tTracker:'Tracker', tBuys:'Pillado', tDealers:'Dealers',
             addBuy:'+ He pillado', addDealer:'+ Nuevo dealer', dealer:'dealer', dealers:'dealers', buyTitle:'He pillado', who:'A quién', what:'Qué', noDealer:'Sin dealer' },
  discreet:{ app:'WT', sub:'Registro diario', one:'vez', many:'veces', tTracker:'Registro', tBuys:'Gastos', tDealers:'Contactos',
             addBuy:'+ Nuevo gasto', addDealer:'+ Nuevo contacto', dealer:'contacto', dealers:'contactos', buyTitle:'Nuevo gasto', who:'Contacto', what:'Tipo', noDealer:'Sin contacto' }
};
WORDS.tabaco = { ...WORDS.normal, app:'Simple Tabaco Tracker', sub:'Lleva la cuenta, sin agobios', one:'cigarro', many:'cigarros', tBuys:'Gastos',
             addBuy:'+ He comprado', buyTitle:'He comprado' };
WORDS.mixto = { ...WORDS.normal, app:'Simple Mixto Tracker', one:'fumada', many:'fumadas', addBuy:'+ He pillado' };
WORDS.normal.jn = 'porro'; WORDS.tabaco.jn = 'cigarro'; WORDS.mixto.jn = 'porro'; WORDS.discreet.jn = 'vez';
const plJ = n => n === 1 ? W().jn : (W().jn === 'vez' ? 'veces' : W().jn + 's');
const isMix = () => MODE() === 'mixto' && !S.settings.discreet;
const kindOf = b => b && b.kind === 'piti' ? 'piti' : 'porro';
const MODE = () => ['tabaco','mixto'].includes(S.settings.mode) ? S.settings.mode : 'weed';
const isTab = () => MODE() === 'tabaco' && !S.settings.discreet;
const W = () => S.settings.discreet ? WORDS.discreet : WORDS[MODE() === 'weed' ? 'normal' : MODE()];
const TYPES_TAB = ['Paquete','Liar','Puros','Otro'];
const plural = n => n === 1 ? W().one : W().many;
const typeOf = id => TYPES.find(t => t.id === id) || TYPES[3];
const typeName = (id, kd) => S.settings.discreet ? 'Tipo ' + 'ABCD'[Math.max(0, TYPE_IDS.indexOf(id))] : (isTab() || kd === 'piti') ? TYPES_TAB[Math.max(0, TYPE_IDS.indexOf(id))] : typeOf(id).name;
const money = n => S.settings.hideMoney ? '•• €' : (Math.round(n*100)/100).toLocaleString('es-ES') + ' €';
const dealerLabel = d => { if(!d) return W().noDealer; const s = S.settings; return (s.useNick && d.nick) ? d.nick : (d.name || d.nick || '—'); };
const dealerById = id => S.dealers.find(d => d.id === id);

/* ---------- topes (con reducción gradual opcional) ---------- */
function capFor(dk){
  const s = S.settings, r = s.reduce;
  if(!r.on || !r.start) return s.dayCap;
  const weeks = Math.max(0, Math.floor(daysBetween(parse(r.start), parse(dk)) / 7));
  return Math.max(r.target, r.from - weeks);
}
function weekCapFor(dk){
  const s = S.settings, r = s.reduce;
  if(!r.on || !r.start) return s.weekCap;
  return Math.max(r.target * 7, Math.round(s.weekCap * capFor(dk) / Math.max(1, r.from)));
}
const cnt = k => S.counts[k] || 0;
const cntP = k => Math.min(cnt(k), (S.pitis || {})[k] || 0), cntJ = k => cnt(k) - cntP(k);
const worse = (a, b) => { const o = ['', 'ok', 'warn', 'over']; return o.indexOf(a) >= o.indexOf(b) ? a : b; };
const lvl = (n, cap) => n <= 0 ? '' : n < cap ? 'ok' : n === cap ? 'warn' : 'over';
const dayLvl = dk => isMix() ? worse(lvl(cntJ(dk), capFor(dk)), lvl(cntP(dk), S.settings.dayCapP)) : lvl(cnt(dk), capFor(dk));
const mxPills = dk => { const j = cntJ(dk), p = cntP(dk); return (j ? `<i class="mxj">${j}</i>` : '') + (p ? `<i class="mxp">${p}</i>` : ''); };
function sumRangeK(from, days, f){ let t = 0; for(let i=0;i<days;i++) t += f(key(addDays(from,i))); return t; }

/* ---------- imágenes ---------- */
function jointImg(kind, style, force){
  if(S.settings.discreet) return `<span class="dot ${kind==='ghost'?'ghost':''}"></span>`;
  const c = force ? force === 'cig' : isTab(), src = kind === 'lit' ? (c ? 'img/cig-lit-v2.webp' : 'img/joint-lit-v2.webp') : kind === 'off' ? (c ? 'img/cig-off-v2.webp' : 'img/joint-off-v2.webp') : kind === 'stub' ? (c ? 'img/cig-stub-v2.webp' : 'img/joint-stub.webp') : (c ? 'img/cig-v2.webp' : 'img/joint-v2.webp');
  return `<img class="joint ${kind==='lit'?'jl':''}" src="${src}" alt="" draggable="false" style="${style||''}">`;
}
function pileHtml(n, isToday){
  if(n === 0) return S.settings.discreet ? '<span class="dot ghost"></span>' : jointImg('ghost', 'width:100px;opacity:.25');
  if(S.settings.discreet){ let h=''; for(let i=0;i<Math.min(n,8);i++) h += '<span class="dot"></span>'; if(n>8) h += `<span class="more">+${n-8}</span>`; return h; }
  const shown = Math.min(n, 6), extra = n - shown, lit = isToday ? 1 : 0, rest = shown - lit;
  const p = isMix() ? Math.min(n, (S.pitis || {})[key(sel)] || 0) : 0, ks = [];
  (lastKind === 'piti' ? [['porro', n - p], ['piti', p]] : [['piti', p], ['porro', n - p]]).forEach(([kd, c]) => { for(let i = 0; i < c; i++) ks.push(kd); });
  const vis = ks.slice(-shown), fk = i => isMix() ? (vis[i] === 'piti' ? 'cig' : 'joint') : undefined;
  const avail = ($('pile').clientWidth || 320) - (extra ? 34 : 0);
  const L = lit ? Math.min(isTab() || isMix() ? 128 : 112, avail * (isTab() || isMix() ? .42 : .38)) : 0;
  // las anteriores ya fumadas: chustas, a la misma escala que el porro entero
  const w = rest ? Math.min(44, (avail - L - 8) / (rest * 1.08)) : 0;
  let h = '';
  for(let i=0;i<rest;i++) h += jointImg('stub', `width:${w}px;margin:0 ${w*.04}px 4px`, fk(i));
  if(lit) h += jointImg('lit', `width:${L}px;margin-left:${rest ? 6 : 0}px`, fk(vis.length - 1));
  if(extra) h += `<span class="more">+${extra}</span>`;
  return h;
}
const leafSvg = on => `<img class="lf ${on?'':'off'}" src="img/leaf-rate.webp" alt="" draggable="false">`;
function popLeaves(el){ if(!el) return; el.querySelectorAll('.lf:not(.off)').forEach((x,i) => { x.style.animationDelay = (i*45)+'ms'; x.classList.add('pop'); }); }
function leaves(n, attr, small){
  let h = `<div class="leaves ${small?'sm':''}" ${attr?'role="radiogroup" aria-label="Nota"':''}>`;
  for(let i=1;i<=5;i++) h += attr ? `<button type="button" ${attr}="${i}" aria-label="${i} de 5">${leafSvg(i<=n)}</button>` : leafSvg(i<=n);
  return h + '</div>';
}

/* ---------- toast / diálogos ---------- */
let toastT;
function toast(msg, btn, fn){
  $('toastTxt').textContent = msg; const b = $('toastBtn'); b.textContent = btn || '';
  b.onclick = () => { $('toast').classList.remove('show'); fn && fn(); };
  $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), 4000);
}
function ask(text, sub, okLabel, danger){
  return new Promise(res => {
    $('dlg').innerHTML = `<p>${esc(text)}</p>${sub?`<small>${esc(sub)}</small>`:''}<div class="btns"><button class="no-b" id="dNo">Cancelar</button><button class="${danger?'del-b':'ok-b'}" id="dYes">${esc(okLabel||'Vale')}</button></div>`;
    $('dlgVeil').classList.add('show');
    const done = v => { $('dlgVeil').classList.remove('show'); res(v); };
    $('dNo').onclick = () => done(false); $('dYes').onclick = () => done(true);
    $('dYes').focus();
  });
}
function choose(text, sub, yes, no){
  return new Promise(res => {
    $('dlg').innerHTML = `<p>${esc(text)}</p><small>${esc(sub)}</small><div class="btns"><button class="no-b" id="dNo">${esc(no)}</button><button class="ok-b" id="dYes">${esc(yes)}</button></div>`;
    $('dlgVeil').classList.add('show');
    const done = v => { $('dlgVeil').classList.remove('show'); res(v); };
    $('dNo').onclick = () => done(false); $('dYes').onclick = () => done(true);
  });
}
const hasLocalData = () => Object.values(S.counts||{}).some(n => n > 0) || (S.buys||[]).length > 0 || (S.dealers||[]).length > 0 || !!(S.game && (S.game.r > 0 || S.game.l > 0));
function openSheet(html){ $('sheet').innerHTML = html; $('veil').classList.add('show'); }
function closeSheet(){ $('veil').classList.remove('show'); }
$('veil').addEventListener('click', e => { if(e.target.id === 'veil' || e.target.closest('[data-close]')) closeSheet(); });

/* ---------- estado de vista ---------- */
let sel = today(), weekStart = monday(sel), monthView = new Date(sel.getFullYear(), sel.getMonth(), 1), tab = 'tracker';

/* ---------- TRACKER ---------- */
function renderTracker(){
  const k = key(sel), n = cnt(k), cap = capFor(k), isToday = k === todayKey();
  $('dayName').textContent = (isToday ? 'Hoy · ' : '') + fmt(sel, {weekday:'long', day:'numeric', month:'short'});
  $('dNext').disabled = isToday;
  $('pile').innerHTML = pileHtml(n, isToday);
  const big = $('bigNum'); big.textContent = n; big.className = 'big ' + (dayLvl(k) || 'ok');
  let sub = n === 0 ? `${W().many} · tope ${cap} al día` : n > cap ? `te has pasado ${n-cap} del tope (${cap})` : n === cap ? `justo en el tope (${cap})` : `${plural(n)} · te quedan ${cap-n}`;
  if(isMix()){
    const j = cntJ(k), p = cntP(k), cj = cap, cp = S.settings.dayCapP, st = x => x.n > x.c ? 'over' : x.n === x.c ? 'warn' : 'ok';
    sub = `<span class="mxs ${st({n:j,c:cj})}">${j}/${cj} porros</span> · <span class="mxs ${st({n:p,c:cp})}">${p}/${cp} pitis</span>`;
  }
  const r = S.settings.reduce;
  if(r.on && isToday && cap > r.target && !isMix()) sub += ` · el lunes baja a ${Math.max(r.target, cap-1)}`;
  if(isMix()) $('bigSub').innerHTML = sub; else $('bigSub').textContent = sub;
  if(window.WTfx) WTfx.update(n);

  const ws = weekStart, wck = weekCapFor(key(ws));
  let wt = 0, wh = '', wtP = 0;
  const names = ['L','M','X','J','V','S','D'], tk = todayKey();
  for(let i=0;i<7;i++){
    const d = addDays(ws,i), dk = key(d), c = cnt(dk); wt += c; wtP += cntP(dk);
    const fut = dk > tk;
    wh += `<div><div class="wd">${names[i]}</div><button class="wcell ${dayLvl(dk)} ${dk===k?'sel':''} ${dk===tk?'today':''} ${fut?'future':''}" data-day="${dk}" ${fut?'disabled':''} aria-label="${fmt(d,{weekday:'long',day:'numeric'})}: ${c}">${c||''}</button>${c ? (S.settings.discreet ? '<span class="wdot"></span>' : isMix() ? `<span class="mxrow">${mxPills(dk)}</span>` : '<img class="wj" src="img/joint-v2.webp" alt="">') : ''}</div>`;
  }
  $('week').innerHTML = wh;
  const thisWeek = key(ws) === key(monday(today()));
  $('weekTitle').textContent = thisWeek ? 'Esta semana' : `${fmt(ws,{day:'numeric',month:'short'})} – ${fmt(addDays(ws,6),{day:'numeric',month:'short'})}`;
  $('wNext').disabled = thisWeek;
  const wb = $('weekBar');
  if(isMix()){
    const wj = wt - wtP, wcp = S.settings.weekCapP, bl = (n, c) => n > c ? 'over' : n >= c*.8 ? 'warn' : '';
    $('weekCount').innerHTML = `<span class="mxs ${bl(wj,wck)}">${wj} porros</span> · <span class="mxs ${bl(wtP,wcp)}">${wtP} pitis</span>`;
    $('weekCap').textContent = `tope ${wck} · ${wcp}`;
    wb.style.width = Math.min(100, Math.max(wj/wck, wtP/wcp)*100) + '%'; wb.className = worse(bl(wj,wck), bl(wtP,wcp));
  } else {
    $('weekCount').textContent = `${wt} ${plural(wt)}`;
    $('weekCap').textContent = `tope ${wck}`;
    wb.style.width = Math.min(100, wt/wck*100) + '%';
    wb.className = wt > wck ? 'over' : wt >= wck*.8 ? 'warn' : '';
  }
  $('mixLeg').classList.toggle('hidden', !isMix());
  $('weekCount').classList.toggle('mxc', isMix());

  const y = monthView.getFullYear(), m = monthView.getMonth();
  $('monthTitle').textContent = fmt(monthView, {month:'long', year:'numeric'});
  $('mNext').disabled = y === today().getFullYear() && m === today().getMonth();
  let mh = names.map(x => `<div class="wd">${x}</div>`).join('');
  const first = (new Date(y,m,1).getDay()+6)%7, dim = new Date(y,m+1,0).getDate();
  for(let i=0;i<first;i++) mh += '<div class="mcell out"></div>';
  let mt = 0, overDays = 0, free = 0;
  for(let d=1; d<=dim; d++){
    const dk = `${y}-${pad2(m+1)}-${pad2(d)}`, c = cnt(dk), fut = dk > tk, cp = capFor(dk);
    mt += c; if(dayLvl(dk) === 'over') overDays++; if(!fut && c === 0) free++;
    mh += `<button class="mcell ${dayLvl(dk)} ${dk===k?'sel':''} ${fut?'future':''}" data-day="${dk}" ${fut?'disabled':''} aria-label="${d}: ${c}">${d}${c ? (isMix() ? `<b class="mx">${mxPills(dk)}</b>` : `<b>${c}</b>`) : ''}</button>`;
  }
  $('month').innerHTML = mh;
  const isCur = y === today().getFullYear() && m === today().getMonth();
  const elapsed = isCur ? today().getDate() : dim;
  $('mStats').innerHTML =
    `<div class="stat"><b>${mt}</b><span>en el mes</span></div>
     <div class="stat"><b>${r1(mt/elapsed)}</b><span>media/día</span></div>
     <div class="stat"><b style="color:${overDays?'var(--over)':'var(--g1)'}">${overDays}</b><span>días pasado</span></div>`;
}

let lastBump = null, lastKind = 'porro';
function bump(delta, silent, kind){
  const k = key(sel); if(k > todayKey()) return;
  const before = cnt(k), n = Math.max(0, before + delta);
  if(n === before) return;
  const mix = isMix(), p = (S.pitis || {})[k] || 0; let kd = kind || (delta > 0 ? 'porro' : lastKind);
  if(delta < 0 && mix){ if(kd === 'piti' && p <= 0) kd = 'porro'; else if(kd === 'porro' && before - p <= 0) kd = 'piti'; }
  if(n) S.counts[k] = n; else delete S.counts[k];
  S.countsU[k] = Date.now();
  S.pitis = S.pitis || {}; { const np = mix ? Math.max(0, Math.min(n, p + (kd === 'piti' ? delta : 0))) : Math.min(n, p); if(np) S.pitis[k] = np; else delete S.pitis[k]; }
  if(mix && delta > 0) lastKind = kd;
  if(delta > 0){
    const isToday = k === todayKey();
    S.log.push(isToday ? Date.now() : parse(k).getTime() + 12*3600e3);
  } else {
    for(let i = S.log.length-1; i >= 0; i--) if(key(new Date(S.log[i])) === k){ S.log.splice(i,1); break; }
  }
  save(); renderTracker();
  if(delta > 0 && window.WTfx) WTfx.burst();
  if(delta > 0 && !silent && window.plusFx) plusFx();
  const b = $('bigNum'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  if(navigator.vibrate) navigator.vibrate(delta>0 ? 15 : 8);
  if(!silent) toast((delta > 0 ? '+1' : '−1') + (mix ? ` ${kd} · ${n} ${plural(n)}` : ` · ${n} ${plural(n)}`), 'Deshacer', () => { sel = parse(k); bump(-delta, true, kd); });
}
function selectDay(dk){
  if(dk > todayKey()) dk = todayKey();
  sel = parse(dk); weekStart = monday(sel); monthView = new Date(sel.getFullYear(), sel.getMonth(), 1);
  renderTracker(); window.scrollTo({top:0, behavior:'smooth'});
}
$('plus').onclick = () => bump(1, false, 'porro');
$('plus2').onclick = () => bump(1, false, 'piti');
$('minus').onclick = () => bump(-1);
$('dPrev').onclick = () => selectDay(key(addDays(sel,-1)));
$('dNext').onclick = () => selectDay(key(addDays(sel,1)));
$('wPrev').onclick = () => { weekStart = addDays(weekStart,-7); renderTracker(); };
$('wNext').onclick = () => { if(key(weekStart) < key(monday(today()))){ weekStart = addDays(weekStart,7); renderTracker(); } };
$('mPrev').onclick = () => { monthView = new Date(monthView.getFullYear(), monthView.getMonth()-1, 1); renderTracker(); };
$('mNext').onclick = () => { const n = new Date(monthView.getFullYear(), monthView.getMonth()+1, 1); if(n <= today()){ monthView = n; renderTracker(); } };
$('week').onclick = e => { const b = e.target.closest('[data-day]'); if(b && !b.disabled){ sel = parse(b.dataset.day); renderTracker(); } };
$('month').onclick = e => { const b = e.target.closest('[data-day]'); if(b && !b.disabled) selectDay(b.dataset.day); };

/* ---------- PILLADO ---------- */
function renderBuys(){
  const t = today(), ym = todayKey().slice(0,7);
  const spent = S.buys.filter(b => b.date.startsWith(ym)).reduce((a,b) => a + b.amount, 0);
  const owed = S.buys.filter(b => !b.paid).reduce((a,b) => a + b.amount, 0);
  const cap = S.settings.moneyCap;
  $('monthSpend').textContent = money(spent);
  $('monthSpend').style.color = spent > cap ? 'var(--over)' : '';
  $('monthSpendCap').textContent = 'gastado en ' + fmt(t,{month:'long'});
  $('owed').textContent = money(owed);
  $('capTxt').textContent = `${money(spent)} / ${money(cap)}`;
  const mb = $('moneyBar'); mb.style.width = Math.min(100, spent/cap*100) + '%';
  mb.className = spent > cap ? 'over' : spent >= cap*.8 ? 'warn' : '';
  $('addBuy').textContent = W().addBuy;

  const sorted = [...S.buys].sort((a,b) => b.date.localeCompare(a.date) || (b.u||0)-(a.u||0));
  const pend = sorted.filter(b => !b.paid), done = sorted.filter(b => b.paid);
  const card = b => {
    const ty = typeOf(b.type), ago = daysBetween(parse(b.date), today()), kd = kindOf(b), pt = kd === 'piti' || isTab();
    const meta = [isMix() ? (pt ? 'Piti' : 'Porro') : '', pt ? '' : dealerLabel(dealerById(b.dealer)), fmt(parse(b.date),{day:'numeric',month:'short'}), b.grams && !pt ? r1(b.grams)+' g' : ''].filter(Boolean).join(' · ');
    return `<div class="item">
      <button class="row" style="flex:1;min-width:0;gap:12px;text-align:left" data-buy="${esc(b.id)}" aria-label="Editar">
        <span class="tdot" style="background:${ty.color}">${S.settings.discreet ? 'ABCD'[TYPE_IDS.indexOf(b.type)] : esc(typeName(b.type, kd).slice(0,2))}</span>
        <span class="t"><b>${money(b.amount)} · ${esc(typeName(b.type, kd))}</b><span>${esc(meta)}</span>${b.rating?leaves(b.rating,null,true):''}</span>
      </button>
      ${b.paid ? '<span class="paid" aria-label="Pagado"><svg><use href="#i-check"/></svg></span>' : `<button class="pay ${ago>=7?'late':''}" data-pay="${esc(b.id)}">Pagar${ago>=7?' !':''}</button>`}
    </div>`;
  };
  let h = '';
  if(!S.buys.length) h = `<div class="empty">${S.settings.discreet?'':`<img src="${isTab() ? 'img/cig-v2.webp' : 'img/joint-v2.webp'}" alt="">`}Aún no has apuntado nada</div>`;
  if(pend.length) h += '<div class="sec">Pendiente de pagar</div>' + pend.map(card).join('');
  if(done.length) h += '<div class="sec">Pagado</div>' + done.map(card).join('');
  $('buyList').innerHTML = h;
}
$('buyList').onclick = e => {
  const p = e.target.closest('[data-pay]');
  if(p){ const b = S.buys.find(x => x.id === p.dataset.pay); if(b){ b.paid = true; b.u = Date.now(); save(); renderBuys(); toast('Marcado como pagado', 'Deshacer', () => { b.paid = false; b.u = Date.now(); save(); renderBuys(); }); } return; }
  const it = e.target.closest('[data-buy]');
  if(it) buyForm(S.buys.find(x => x.id === it.dataset.buy));
};
$('addBuy').onclick = () => buyForm();

function buyForm(b){
  const isNew = !b;
  const f = b ? {...b} : {id:uid(), date:todayKey(), kind:'', amount:'', grams:'', type:'maria', dealer:'', rating:0, paid:true};
  const opts = `<option value="">— ${esc(W().noDealer)} —</option>` + S.dealers.map(d => `<option value="${esc(d.id)}" ${d.id===f.dealer?'selected':''}>${esc(dealerLabel(d))}</option>`).join('');
  openSheet(`
    <h2>${isNew ? esc(W().buyTitle) : 'Editar compra'}</h2>
    ${isMix() ? `<div class="f"><div class="chips" id="fKind"><button type="button" class="chip ${f.kind!=='piti'?'on':''}" data-k="porro">Porro</button><button type="button" class="chip ${f.kind==='piti'?'on':''}" data-k="piti">Piti</button></div></div>` : ''}
    <div class="two">
      <div class="f"><label for="fAmount">Cuánto (€)</label><input id="fAmount" type="text" inputmode="decimal" autocomplete="off" value="${esc(f.amount === '' ? '' : String(f.amount).replace('.',','))}" placeholder="20"></div>
      <div class="f ${isTab()||(isMix()&&f.kind==='piti')?'hidden':''}" id="fGramsBox"><label for="fGrams">Gramos</label><input id="fGrams" type="text" inputmode="decimal" autocomplete="off" value="${esc(f.grams === '' ? '' : String(f.grams).replace('.',','))}" placeholder="2,5"></div>
    </div>
    <div class="f"><label>${esc(W().what)}</label><div class="chips" id="fType">${TYPES.map(t => `<button type="button" class="chip ${t.id===f.type?'on':''}" data-t="${t.id}">${esc(typeName(t.id, f.kind))}</button>`).join('')}</div></div>
    <div class="f ${isTab()||(isMix()&&f.kind==='piti')?'hidden':''}" id="fDealerBox"><label for="fDealer">${esc(W().who)}</label><select id="fDealer">${opts}</select></div>
    <div class="f"><label for="fDate">Fecha</label><input id="fDate" type="date" max="${todayKey()}" value="${esc(f.date)}"></div>
    <div class="f"><label>Qué tal era</label><div id="fRate">${leaves(f.rating,'data-r')}</div></div>
    <button class="toggle" id="fPaid" type="button">Pagado <span class="sw ${f.paid?'on':''}"></span></button>
    <div class="err hidden" id="fErr"></div>
    <div class="btns">${isNew ? '<button class="no-b" data-close>Cancelar</button>' : '<button class="del-b" id="fDel">Borrar</button>'}<button class="ok-b" id="fSave">Guardar</button></div>
  `);
  if(isMix()) $('fKind').onclick = e => { const c = e.target.closest('[data-k]'); if(!c) return; f.kind = c.dataset.k === 'piti' ? 'piti' : ''; [...$('fKind').children].forEach(x => x.classList.toggle('on', x === c));
    $('fGramsBox').classList.toggle('hidden', f.kind === 'piti'); $('fDealerBox').classList.toggle('hidden', f.kind === 'piti'); [...$('fType').children].forEach(x => x.textContent = typeName(x.dataset.t, f.kind)); };
  $('fType').onclick = e => { const c = e.target.closest('[data-t]'); if(!c) return; f.type = c.dataset.t; [...$('fType').children].forEach(x => x.classList.toggle('on', x===c)); };
  $('fRate').onclick = e => { const r = e.target.closest('[data-r]'); if(!r) return; f.rating = +r.dataset.r === f.rating ? 0 : +r.dataset.r; $('fRate').innerHTML = leaves(f.rating,'data-r'); popLeaves($('fRate')); };
  $('fPaid').onclick = () => { f.paid = !f.paid; $('fPaid').querySelector('.sw').classList.toggle('on', f.paid); };
  $('fSave').onclick = () => {
    const a = num($('fAmount').value), g = num($('fGrams').value), dt = $('fDate').value;
    if(!(a > 0)){ $('fErr').textContent = 'Pon cuánto te ha costado (por ejemplo 20 o 7,5)'; $('fErr').classList.remove('hidden'); $('fAmount').focus(); return; }
    f.amount = Math.round(a*100)/100; f.grams = g > 0 ? Math.round(g*100)/100 : '';
    f.dealer = $('fDealer').value; if(isMix() && f.kind === 'piti'){ f.grams = ''; f.dealer = ''; } if(!isMix()) f.kind = ''; f.date = DAY_RE.test(dt) && dt <= todayKey() ? dt : todayKey(); f.u = Date.now();
    if(isNew) S.buys.push(f); else Object.assign(b, f);
    save(); closeSheet(); renderAll();
  };
  if(!isNew) $('fDel').onclick = async () => { if(await ask('¿Borrar esta compra?', null, 'Borrar', true)){ S.buys = S.buys.filter(x => x.id !== b.id); S.del[b.id] = Date.now(); save(); closeSheet(); renderAll(); } };
}

/* ---------- DEALERS ---------- */
function renderDealers(){
  $('addDealer').textContent = W().addDealer;
  if(!S.dealers.length){ $('dealerList').innerHTML = `<div class="empty">${S.settings.discreet?'':`<img src="${isTab() ? 'img/cig-v2.webp' : 'img/joint-v2.webp'}" alt="">`}Añade tus ${esc(W().dealers)} para puntuarlos</div>`; return; }
  const list = [...S.dealers].sort((a,b) => (b.rating||0) - (a.rating||0) || dealerLabel(a).localeCompare(dealerLabel(b)));
  $('dealerList').innerHTML = list.map(d => {
    const buys = S.buys.filter(b => b.dealer === d.id);
    const total = buys.reduce((a,b) => a + b.amount, 0), debe = buys.filter(b => !b.paid).reduce((a,b) => a + b.amount, 0);
    const grams = buys.reduce((a,b) => a + (b.grams||0), 0), gTot = buys.filter(b => b.grams).reduce((a,b) => a + b.amount, 0);
    const label = dealerLabel(d);
    return `<div class="dealer">
      <div class="row">
        <div class="av" aria-hidden="true">${esc(label.trim().charAt(0).toUpperCase() || '?')}</div>
        <div style="min-width:0"><h3>${esc(label)}</h3><div class="zone">${d.zone ? esc(d.zone) : 'Sin zona'}</div></div>
        <button class="edit" data-edit="${esc(d.id)}" aria-label="Editar ${esc(label)}"><svg><use href="#i-pen"/></svg></button>
      </div>
      <div style="margin-top:10px" data-rate-d="${esc(d.id)}">${leaves(d.rating||0,'data-r')}</div>
      ${d.types.length ? `<div class="chips">${d.types.map(t => `<span class="chip" style="background:${typeOf(t).color};color:#fff">${esc(typeName(t))}</span>`).join('')}</div>` : ''}
      ${d.note ? `<div class="dnote">${esc(d.note)}</div>` : ''}
      <div class="dstat">${buys.length} ${buys.length===1?'compra':'compras'} · ${money(total)}${grams && !S.settings.hideMoney ? ` · ${r1(gTot/grams)} €/g` : ''}${debe ? ` · <b style="color:#B98A00">le debes ${money(debe)}</b>` : ''}</div>
    </div>`;
  }).join('');
}
$('dealerList').onclick = e => {
  const r = e.target.closest('[data-r]'), box = e.target.closest('[data-rate-d]');
  if(r && box){ const d = dealerById(box.dataset.rateD); if(d){ d.rating = +r.dataset.r === d.rating ? 0 : +r.dataset.r; d.u = Date.now(); save(); renderDealers(); popLeaves(document.querySelector(`[data-rate-d="${CSS.escape(d.id)}"]`)); } return; }
  const ed = e.target.closest('[data-edit]');
  if(ed) dealerForm(dealerById(ed.dataset.edit));
};
$('addDealer').onclick = () => dealerForm();

function dealerForm(d){
  const isNew = !d;
  const f = d ? {...d, types:[...d.types]} : {id:uid(), nick:'', name:'', zone:'', types:[], rating:0, note:''};
  openSheet(`
    <h2>${isNew ? (S.settings.discreet ? 'Nuevo contacto' : 'Nuevo dealer') : 'Editar'}</h2>
    <div class="f"><label for="dNick">Apodo (es lo que se ve)</label><input id="dNick" value="${esc(f.nick)}" placeholder="El del parque, Rubio…" autocomplete="off"></div>
    <div class="f"><label for="dName">Nombre real (opcional)</label><input id="dName" value="${esc(f.name)}" placeholder="Mejor déjalo vacío" autocomplete="off"><div class="hint">Por discreción, mejor apúntalo solo con apodo.</div></div>
    <div class="f"><label for="dZone">Zona por la que se mueve</label><input id="dZone" value="${esc(f.zone)}" placeholder="Barrio, plaza…" autocomplete="off"></div>
    <div class="f"><label>Qué lleva</label><div class="chips" id="dTypes">${TYPES.map(t => `<button type="button" class="chip ${f.types.includes(t.id)?'on':''}" data-t="${t.id}">${esc(typeName(t.id))}</button>`).join('')}</div></div>
    <div class="f"><label>Nota</label><div id="dRate">${leaves(f.rating,'data-r')}</div></div>
    <div class="f"><label for="dNote">Comentarios</label><textarea id="dNote" rows="3" placeholder="Puntual, precio, calidad…">${esc(f.note)}</textarea></div>
    <div class="err hidden" id="dErr"></div>
    <div class="btns">${isNew ? '<button class="no-b" data-close>Cancelar</button>' : '<button class="del-b" id="dDel">Borrar</button>'}<button class="ok-b" id="dSave">Guardar</button></div>
  `);
  $('dTypes').onclick = e => { const c = e.target.closest('[data-t]'); if(!c) return; const t = c.dataset.t; f.types = f.types.includes(t) ? f.types.filter(x => x!==t) : [...f.types, t]; c.classList.toggle('on'); };
  $('dRate').onclick = e => { const r = e.target.closest('[data-r]'); if(!r) return; f.rating = +r.dataset.r === f.rating ? 0 : +r.dataset.r; $('dRate').innerHTML = leaves(f.rating,'data-r'); popLeaves($('dRate')); };
  $('dSave').onclick = () => {
    f.nick = str($('dNick').value.trim(),40); f.name = str($('dName').value.trim(),60); f.zone = str($('dZone').value.trim(),60); f.note = str($('dNote').value.trim(),500);
    if(!f.nick && !f.name){ $('dErr').textContent = 'Ponle al menos un apodo'; $('dErr').classList.remove('hidden'); $('dNick').focus(); return; }
    f.u = Date.now();
    if(isNew) S.dealers.push(f); else Object.assign(d, f);
    save(); closeSheet(); renderAll();
  };
  if(!isNew) $('dDel').onclick = async () => {
    if(await ask(`¿Borrar a ${dealerLabel(d)}?`, 'Sus compras se quedan, sin nombre.', 'Borrar', true)){
      S.dealers = S.dealers.filter(x => x.id !== d.id); S.del[d.id] = Date.now();
      S.buys.forEach(b => { if(b.dealer === d.id){ b.dealer = ''; b.u = Date.now(); } });
      save(); closeSheet(); renderAll();
    }
  };
}

/* ---------- STATS ---------- */
function sumRange(from, days){ let t = 0; for(let i=0;i<days;i++) t += cnt(key(addDays(from,i))); return t; }
function firstDay(){
  const ks = Object.keys(S.counts).concat(S.buys.map(b => b.date)).filter(k => DAY_RE.test(k)).sort();
  return ks.length ? ks[0] : todayKey();
}
function streaks(){
  const start = parse(firstDay()), t = today();
  let best = 0, run = 0;
  for(let d = new Date(start); d <= t; d = addDays(d,1)){ if(cnt(key(d)) === 0){ run++; best = Math.max(best, run); } else run = 0; }
  let cur = 0;
  for(let d = cnt(todayKey()) ? addDays(t,-1) : t; d >= start; d = addDays(d,-1)){ if(cnt(key(d)) === 0) cur++; else break; }
  if(cnt(todayKey())) cur = 0;
  return {cur, best};
}
function mixCard(){
  const t = today(), since = key(addDays(t, -29)), ms = key(new Date(t.getFullYear(), t.getMonth(), 1));
  const sum = (from, src) => Object.entries(src).filter(([k]) => k >= from).reduce((x, [, v]) => x + v, 0);
  const row = (lab, from) => { const tot = sum(from, S.counts), pi = sum(from, S.pitis || {}); return `<div class="kv"><span>${lab}</span><b>${tot - pi} porros · ${pi} pitis</b></div>`; };
  const spend = (kd, from) => S.buys.filter(b => kindOf(b) === kd && b.date >= from).reduce((x, b) => x + b.amount, 0);
  return `<section class="card"><h2>Porros y pitis</h2><div style="margin-top:8px">
    ${row('Este mes', ms)}${row('Últimos 30 días', since)}${row('Desde el principio', '0000')}
    <div class="kv"><span>Gastado este mes en porros</span><b>${money(spend('porro', ms))}</b></div>
    <div class="kv"><span>Gastado este mes en pitis</span><b>${money(spend('piti', ms))}</b></div></div></section>`;
}
function stockInfo(){
  const s = S.settings, sf = s.stockFrom, gp = s.gPerJoint, t = today();
  const gIn = S.buys.filter(b => b.grams && kindOf(b) !== 'piti' && (!sf || b.date >= sf)).reduce((a, b) => a + b.grams, 0);
  let jOut = 0; for(const k of Object.keys(S.counts)) if(!sf || k >= sf) jOut += cntJ(k);
  let d14 = 0; for(let i = 0; i < 14; i++) d14 += cntJ(key(addDays(t, -i)));
  const sc = s.stockCut, used = sc ? sc.g + Math.max(0, jOut - sc.j) * gp : jOut * gp, left = gIn - used, perDay = d14 / 14, leftJ = Math.max(0, Math.floor(left / gp));
  return { manual: !!sc, gIn, jOut, used, left, perDay, leftJ, gp, daysLeft: perDay > 0 ? Math.floor(leftJ / perDay) : null };
}
function bindChartTips(){
  const box = $('statsBox'); if(!box) return;
  box.querySelectorAll('[data-tip]').forEach(el => el.addEventListener('click', () => {
    const old = box.querySelector('.ctip'); if(old) old.remove();
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    const tip = document.createElement('div'); tip.className = 'ctip'; tip.textContent = el.dataset.tip;
    document.body.appendChild(tip);
    const w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width/2 - w/2)) + 'px'; tip.style.top = (r.top - 40 + scrollY) + 'px';
    if(navigator.vibrate) navigator.vibrate(4);
    setTimeout(() => { tip.classList.add('out'); setTimeout(() => tip.remove(), 250); }, 1600);
  }));
}
function renderStats(){
  const t = today(), ws = monday(t), dow = (t.getDay()+6)%7 + 1;
  const thisW = sumRange(ws, dow), lastW = sumRange(addDays(ws,-7), dow), lastFull = sumRange(addDays(ws,-7), 7);
  const delta = lastW ? Math.round((thisW-lastW)/lastW*100) : null;
  const d30 = sumRange(addDays(t,-29), 30), d14 = sumRange(addDays(t,-13), 14);
  const st = streaks();

  // frase resumen
  const wkNow = weekCapFor(key(ws));
  const headline = (() => {
    if(!firstDay() || !Object.keys(S.counts).length) return 'Cuando apuntes algunos días, aquí verás cómo vas.';
    if(delta === null) return thisW ? `Llevas ${thisW} esta semana.` : 'Esta semana vas en blanco. Buen comienzo.';
    if(delta < -5) return `Vas un ${Math.abs(delta)}% por debajo de la semana pasada. Sigue así.`;
    if(delta > 5) return `Vas un ${delta}% por encima de la semana pasada.`;
    return 'Vas igual que la semana pasada.';
  })();
  const pct = Math.min(100, Math.round(thisW / Math.max(1, wkNow) * 100));

  // últimos 14 días
  const days14 = []; for(let i=13;i>=0;i--){ const d = addDays(t,-i), k = key(d); days14.push({d, n: cnt(k), lv: dayLvl(k), now: i===0}); }
  const max14 = Math.max(1, capFor(todayKey()), ...days14.map(x => x.n));
  const capPct = v => (v / max14).toFixed(3);
  const chart14 = days14.map(x => `<div class="c" data-tip="${fmt(x.d,{weekday:'short',day:'numeric',month:'short'})}: ${x.n}"><em>${x.n || ''}</em><i class="${x.lv==='over'?'over':''} ${x.now?'now':''}" style="height:max(3px,calc((100% - var(--b))*${x.n/max14}))"></i><span>${'DLMXJVS'[x.d.getDay()]}</span></div>`).join('');

  // 8 semanas
  const weeks = []; for(let i=7;i>=0;i--){ const s = addDays(ws,-7*i), dd = i===0?dow:7; const n = sumRange(s, dd), pj = sumRangeK(s, dd, cntP), cj = weekCapFor(key(s)); weeks.push({s, n, cap: cj, now: i===0, ov: isMix() ? (n - pj > cj || pj > S.settings.weekCapP) : n > cj}); }
  const maxW = Math.max(1, ...weeks.map(w => Math.max(w.n, w.cap)));
  const chart = weeks.map(w => `<div class="c" data-tip="Semana del ${w.s.getDate()}/${w.s.getMonth()+1}: ${w.n}"><em>${w.n}</em><i class="${w.ov?'over':''} ${w.now?'now':''}" style="height:max(3px,calc((100% - var(--b))*${w.n/maxW}))"></i><span>${w.s.getDate()}/${w.s.getMonth()+1}</span></div>`).join('');
  const capLineW = (wkNow / maxW).toFixed(3);

  // por día de la semana (últimas 8 semanas)
  const dowN = new Array(7).fill(0); for(let i=0;i<56;i++){ const d = addDays(t,-i); dowN[(d.getDay()+6)%7] += cnt(key(d)); }
  const dowAvg = dowN.map(v => v / 8), maxD = Math.max(0.01, ...dowAvg), topD = dowAvg.indexOf(Math.max(...dowAvg));
  const DN = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
  const dowChart = dowAvg.map((v,i) => `<div class="c" data-tip="${DN[i]}: ${r1(v)} de media"><em>${v ? r1(v) : ''}</em><i class="${i===topD && v ? 'now' : ''}" style="height:max(3px,calc((100% - var(--b))*${v/maxD}))"></i><span>${'LMXJVSD'[i]}</span></div>`).join('');
  const hasDow = dowN.some(Boolean);

  // horas (últimos 30 días)
  const since = addDays(t,-29).getTime(), hrs = new Array(24).fill(0);
  S.log.filter(x => x >= since).forEach(x => hrs[new Date(x).getHours()]++);
  const maxH = Math.max(1, ...hrs), topH = hrs.indexOf(Math.max(...hrs));
  const hasHours = hrs.some(Boolean);

  // gasto por mes (6)
  const months = []; for(let i=5;i>=0;i--){ const d = new Date(t.getFullYear(), t.getMonth()-i, 1); const ym = `${d.getFullYear()}-${pad2(d.getMonth()+1)}`; months.push({d, v: S.buys.filter(b => b.date.startsWith(ym)).reduce((a,b)=>a+b.amount,0)}); }
  const maxM = Math.max(1, S.settings.moneyCap, ...months.map(m => m.v));
  const mchart = months.map((m,i) => `<div class="c" ${S.settings.hideMoney?'':`data-tip="${fmt(m.d,{month:'long'})}: ${money(m.v)}"`}><em>${S.settings.hideMoney?'':Math.round(m.v)}</em><i class="${m.v>S.settings.moneyCap?'over':''} ${i===5?'now':''}" style="height:max(3px,calc((100% - var(--b))*${m.v/maxM}))"></i><span>${fmt(m.d,{month:'short'}).replace('.','')}</span></div>`).join('');
  const capLineM = (S.settings.moneyCap / maxM).toFixed(3);

  // stock
  const { gIn, left, leftJ, daysLeft } = stockInfo();

  // €/g por dealer
  const rows = S.dealers.map(d => {
    const bs = S.buys.filter(b => b.dealer === d.id && b.grams);
    const g = bs.reduce((a,b)=>a+b.grams,0), e = bs.reduce((a,b)=>a+b.amount,0);
    const rated = bs.filter(b => b.rating);
    const q = rated.length ? rated.reduce((a,b)=>a+b.rating,0)/rated.length : (d.rating||0);
    return g ? {d, ppg: e/g, q, score: q / (e/g)} : null;
  }).filter(Boolean).sort((a,b) => a.ppg - b.ppg);
  const bestVal = rows.length ? rows.reduce((a,b) => b.score > a.score ? b : a) : null;

  $('statsBox').innerHTML = `
    <section class="card sumhero">
      <p class="headline">${headline}</p>
      <div class="wprog" title="Tope semanal"><i style="width:${pct}%" class="${thisW > wkNow ? 'over' : ''}"></i></div>
      <div class="wlab"><span>${thisW} esta semana</span><span>tope ${wkNow}</span></div>
    </section>
    <section class="card">
      <h2>Resumen</h2>
      <div style="margin-top:8px">
        <div class="kv"><span>Esta semana (hasta hoy)</span><b>${thisW} ${delta===null?'':`<span class="delta ${delta>0?'up':'down'}">${delta>0?'+':''}${delta}%</span>`}</b></div>
        <div class="kv"><span>Semana pasada completa</span><b>${lastFull}</b></div>
        <div class="kv"><span>Media al día (30 días)</span><b>${r1(d30/30)}</b></div>
        <div class="kv"><span>Racha sin fumar ahora</span><b>${st.cur} ${st.cur===1?'día':'días'}</b></div>
        <div class="kv"><span>Mejor racha</span><b>${st.best} ${st.best===1?'día':'días'}</b></div>
      </div>
    </section>
    <section class="card"><h2>Últimos 14 días</h2><div class="chart xs gchart" style="--f:${capPct(capFor(todayKey()))}"><u class="capline"><b>tope</b></u>${chart14}</div></section>
    <section class="card"><h2>Últimas 8 semanas</h2><div class="chart gchart" style="--f:${capLineW}"><u class="capline"><b>tope</b></u>${chart}</div></section>
    <section class="card"><h2>Qué día fumas más</h2>
      ${hasDow ? `<div class="muted" style="margin-top:6px">Sobre todo los <b>${DN[topD]}</b> (media de las últimas 8 semanas)</div><div class="chart xs gchart">${dowChart}</div>` : '<p class="muted">Se irá llenando según apuntes.</p>'}
    </section>
    <section class="card"><h2>A qué hora</h2>
      ${hasHours ? `<div class="muted" style="margin-top:6px">Sobre todo hacia las <b>${topH}:00</b></div><div class="hours">${hrs.map((h,i) => `<i class="${i===topH && h ? 'top' : ''}" style="height:${Math.max(3,h/maxH*100)}%" data-tip="${i}:00 · ${h}"></i>`).join('')}</div><div class="hlab"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>`
        : '<p class="muted">Se irá llenando con la hora de cada + que pulses desde hoy.</p>'}
    </section>
    ${isMix() ? mixCard() : ''}
    <section class="card ${isTab()?'hidden':''}"><h2>Stock</h2>
      ${gIn ? `<div style="margin-top:8px">
        <div class="kv"><span>Te queda aprox.</span><b>${r1(Math.max(0,left))} g · ${leftJ} ${plJ(leftJ)}</b></div>
        <div class="kv"><span>Se acaba en</span><b>${daysLeft===null?'—':daysLeft+' '+(daysLeft===1?'día':'días')}</b></div>
        <div class="kv"><span>Cuento ${r1(S.settings.gPerJoint)} g por ${W().jn}</span><b class="muted" style="font-size:14px">cámbialo en ajustes</b></div>
      </div><button class="wbtn" id="goStock">Ver mi plaquita</button><button class="wbtn no-b" id="stockReset">Empezar a contar desde hoy</button>`
      : '<p class="muted">Apunta los gramos cuando pilles y aquí verás cuánto te queda y cuándo se acaba.</p>'}
    </section>
    <section class="card ${isTab()?'hidden':''}"><h2>€/g por ${esc(W().dealer)}</h2>
      ${rows.length && !S.settings.hideMoney ? rows.map((r,i) => `<div class="rank"><span class="n">${i+1}</span><span class="t"><b>${esc(dealerLabel(r.d))}</b><span>${r.q?r1(r.q)+'/5 de nota':'sin nota'}</span>${i===0||(bestVal && r===bestVal)?`<span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${i===0?'<span class="best" style="margin:0">Más barato</span>':''}${bestVal && r===bestVal?'<span class="best" style="margin:0">Mejor calidad/precio</span>':''}</span>`:''}</span><b>${r1(r.ppg)} €/g</b></div>`).join('')
        : `<p class="muted">${S.settings.hideMoney ? 'Importes ocultos.' : 'Apunta gramos y precio en tus compras para comparar.'}</p>`}
    </section>
    <section class="card"><h2>Gasto por mes</h2><div class="chart gchart" style="--f:${capLineM}">${S.settings.hideMoney ? '' : '<u class="capline"><b>tope</b></u>'}${mchart}</div></section>`;
  bindChartTips();
  const gs = $('goStock'); if(gs) gs.onclick = () => switchTab('stock');
  const sr = $('stockReset');
  if(sr) sr.onclick = async () => { if(await ask('¿Empezar a contar el stock desde hoy?', 'Lo que pilles a partir de ahora será tu stock.', 'Empezar')){ S.settings.stockFrom = todayKey(); S.settings.stockCut = null; touchSettings(); renderStats(); } };
}

/* ---------- AJUSTES ---------- */
function tg(id, label, on, small){ return `<button class="toggle" id="${id}" type="button" aria-pressed="${!!on}"><span>${label}${small?`<small>${small}</small>`:''}</span><span class="sw ${on?'on':''}"></span></button>`; }
function bindTg(id, fn){ const el = $(id); if(el) el.onclick = () => { const on = !el.querySelector('.sw').classList.contains('on'); el.querySelector('.sw').classList.toggle('on', on); el.setAttribute('aria-pressed', on); fn(on); }; }

const MODES_UI = [
  { id:'weed',  n:'Weed',   d:'Porros y verde', img:'img/joint-v2.webp' },
  { id:'tabaco',n:'Tabaco', d:'Cigarros, sin dealers', img:'img/cig-v2.webp' },
  { id:'mixto', n:'Mixto',  d:'Porro con tabaco', img:'img/joint-v2.webp' }
];
function setMode(m){
  const s = S.settings; if(s.mode === m && s.mode) return;
  const g = s.gPerJoint;
  s.mode = m;
  if(m === 'tabaco' && Math.abs(g - 0.33) < .001) s.gPerJoint = 0.8;
  if(m !== 'tabaco' && Math.abs(g - 0.8) < .001) s.gPerJoint = 0.33;
  if(tab === 'dealers' && isTab()) switchTab('tracker');
  touchSettings(); applyLook(); renderAll();
}
function modePicker(){
  openSheet(`<h2>¿Qué cuentas?</h2><p class="muted" style="margin:0 0 12px">Elige tu perfil. Lo puedes cambiar luego en Ajustes.</p>
    <div class="modes">${MODES_UI.map(m => `<button class="modeb" data-pick="${m.id}"><img src="${m.img}" alt=""><b>${m.n}</b><small>${m.d}</small></button>`).join('')}</div>`);
  $('sheet').querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { setMode(b.dataset.pick); closeSheet(); toast('Perfil: ' + MODES_UI.find(x => x.id === b.dataset.pick).n); });
}
function openSettings(scrollTo){
  const s = S.settings, r = s.reduce;
  const logged = !!SES;
  openSheet(`
    <h2>Ajustes</h2>

    <h3>Perfil</h3>
    <div class="modes">${MODES_UI.map(m => `<button class="modeb ${MODE()===m.id?'on':''}" data-mode="${m.id}"><img src="${m.img}" alt=""><b>${m.n}</b><small>${m.d}</small></button>`).join('')}</div>

    <h3>Topes</h3>
    <div class="two">
      <div class="f"><label for="sDay">${isMix() ? 'Porros al día' : 'Al día'}</label><input id="sDay" type="text" inputmode="numeric" value="${s.dayCap}"></div>
      <div class="f"><label for="sWeek">${isMix() ? 'Porros a la semana' : 'A la semana'}</label><input id="sWeek" type="text" inputmode="numeric" value="${s.weekCap}"></div>
    </div>
    <div class="two">
      <div class="f"><label for="sMoney">Gasto al mes (€)</label><input id="sMoney" type="text" inputmode="decimal" value="${String(s.moneyCap).replace('.',',')}"></div>
      <div class="f ${isTab()?'hidden':''}"><label for="sGpj">Gramos por ${W().jn}</label><input id="sGpj" type="text" inputmode="decimal" value="${String(s.gPerJoint).replace('.',',')}"></div>
    </div>
    ${isMix() ? `<div class="two"><div class="f"><label for="sDayP">Pitis al día</label><input id="sDayP" type="text" inputmode="numeric" value="${s.dayCapP}"></div><div class="f"><label for="sWeekP">Pitis a la semana</label><input id="sWeekP" type="text" inputmode="numeric" value="${s.weekCapP}"></div></div>` : ''}
    ${tg('tReduce','Bajar el tope poco a poco', r.on, 'Cada lunes el tope diario baja 1 hasta tu objetivo')}
    <div class="two ${r.on?'':'hidden'}" id="reduceBox">
      <div class="f"><label for="sFrom">Empiezo en</label><input id="sFrom" type="text" inputmode="numeric" value="${r.from}"></div>
      <div class="f"><label for="sTarget">Objetivo al día</label><input id="sTarget" type="text" inputmode="numeric" value="${r.target}"></div>
    </div>
    <button class="wbtn ok-b" id="sSave">Guardar topes</button>

    <h3>Privacidad</h3>
    ${isTab() ? '' : tg('tNick','Mostrar apodos de los dealers', s.useNick, 'Si tienen apodo, se ve el apodo en toda la app')}
    ${S.dealers.length && !isTab() ? `<div class="f" id="nickList">${S.dealers.map(d => `<label for="nk-${esc(d.id)}" style="margin-top:8px">${esc(d.name || d.nick || '—')}</label><input id="nk-${esc(d.id)}" data-nick="${esc(d.id)}" value="${esc(d.nick)}" placeholder="Apodo" autocomplete="off">`).join('')}<button class="wbtn no-b" id="saveNicks">Guardar apodos</button></div>` : ''}
    ${tg('tDisc','Modo discreto', s.discreet, 'Nombre neutro “WT”, sin porros ni hojas, palabras neutras')}
    ${tg('tHide','Ocultar importes', s.hideMoney, 'Los euros salen como •• €')}

    <h3>Bloqueo</h3>
    ${SEC.pinHash ? `<div class="acct">PIN activado${SEC.waId?' · Face ID / huella activado':''}</div>
      <div class="two" style="margin-top:8px"><button class="wbtn no-b" id="pinChange">Cambiar PIN</button><button class="wbtn del-b" id="pinOff">Quitar PIN</button></div>
      ${SEC.waId ? '<button class="wbtn no-b" id="waOff">Quitar Face ID / huella</button>' : '<button class="wbtn no-b hidden" id="waOn">Activar Face ID / huella</button>'}
      <div class="f" style="margin-top:10px"><label for="sLockAfter">Bloquear al salir después de</label><select id="sLockAfter">${[[0,'Al momento'],[60,'1 minuto'],[300,'5 minutos'],[900,'15 minutos']].map(([v,l]) => `<option value="${v}" ${ (SEC.lockAfter??60)==v?'selected':''}>${l}</option>`).join('')}</select></div>`
      : `<button class="wbtn ok-b" id="pinOn">Poner PIN</button>`}

    <h3>Cuenta y copia en la nube</h3>
    ${logged ? `<div class="acct">Conectado como<br><b>${esc(SES.email)}</b><br><span class="muted" id="syncInfo">${syncInfo()}</span></div>
      <div class="two" style="margin-top:8px"><button class="wbtn ok-b" id="syncNow">Sincronizar</button><button class="wbtn no-b" id="logout">Cerrar sesión</button></div>`
      : `<p class="muted" style="margin:0 6px 10px">Crea una cuenta para no perder nada si cambias de móvil o borras la app. La copia va cifrada y solo tu cuenta puede abrirla.</p>
      <div class="two"><button class="wbtn ok-b" id="signupBtn">Crear cuenta</button><button class="wbtn no-b" id="loginBtn">Entrar</button></div>`}

    <h3>Apariencia</h3>
    <div class="seg" id="themeSeg">${[['auto','Auto'],['light','Claro'],['dark','Oscuro']].map(([v,l]) => `<button type="button" data-th="${v}" class="${s.theme===v?'on':''}">${l}</button>`).join('')}</div>

    <h3>Copia en archivo</h3>
    <div class="two"><button class="wbtn no-b" id="sExp">Exportar</button><button class="wbtn no-b" id="sImp">Importar</button></div>
    <input type="file" id="sFile" accept="application/json,.json" class="hidden">

    <h3>Botón de pánico</h3>
    <p class="muted" style="margin:0 6px 10px">Mantén pulsado 2 segundos (aquí o en el logo de arriba) y se borra todo de este móvil al instante. Si tienes cuenta, tus datos siguen a salvo en la nube.</p>
    <button class="wbtn del-b hold" id="panicBtn"><span class="fill"></span><span>Mantener para borrar todo</span></button>

    <button class="recover" id="recoverBtn">Recuperar datos</button>
  `);
  if(scrollTo) setTimeout(() => { const el = $(scrollTo); el && el.scrollIntoView({block:'center'}); }, 50);

  bindTg('tReduce', on => { $('reduceBox').classList.toggle('hidden', !on); });
  $('sSave').onclick = () => {
    const d = Math.round(num($('sDay').value)), w = Math.round(num($('sWeek').value)), m = num($('sMoney').value), g = num($('sGpj').value);
    if($('sDayP')){ s.dayCapP = clamp(Math.round(num($('sDayP').value))||10,1,100); s.weekCapP = clamp(Math.round(num($('sWeekP').value))||60,1,700); }
    s.dayCap = clamp(d||3,1,50); s.weekCap = clamp(w||12,1,300); s.moneyCap = clamp(m||60,1,100000); s.gPerJoint = clamp(g||0.33,0.05,5);
    const on = $('tReduce').querySelector('.sw').classList.contains('on');
    const from = clamp(Math.round(num($('sFrom').value))||s.dayCap,1,50), target = clamp(Math.round(num($('sTarget').value))||0,0,50);
    s.reduce = { on, from, target: Math.min(target, from), start: on ? (r.on && r.start && r.from === from ? r.start : key(monday(today()))) : '' };
    touchSettings(); closeSheet(); renderAll(); toast('Topes guardados');
  };
  $('sheet').querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setMode(b.dataset.mode); openSettings(); });
  bindTg('tNick', on => { s.useNick = on; touchSettings(); renderAll(); });
  const sn = $('saveNicks');
  if(sn) sn.onclick = () => { document.querySelectorAll('[data-nick]').forEach(inp => { const d = dealerById(inp.dataset.nick); if(d){ const v = str(inp.value.trim(),40); if(v !== d.nick){ d.nick = v; d.u = Date.now(); } } }); save(); renderAll(); toast('Apodos guardados'); };
  bindTg('tDisc', on => { s.discreet = on; touchSettings(); applyLook(); renderAll(); });
  bindTg('tHide', on => { s.hideMoney = on; touchSettings(); renderAll(); });
  $('themeSeg').onclick = e => { const b = e.target.closest('[data-th]'); if(!b) return; s.theme = b.dataset.th; s.themeChosen = true; touchSettings(); applyLook(); [...$('themeSeg').children].forEach(x => x.classList.toggle('on', x===b)); };

  if($('pinOn')) $('pinOn').onclick = () => { closeSheet(); startPinSetup(); };
  if($('pinChange')) $('pinChange').onclick = () => { closeSheet(); startPinSetup(); };
  if($('pinOff')) $('pinOff').onclick = async () => { if(await ask('¿Quitar el PIN?', 'Cualquiera que coja el móvil podrá abrir la app.', 'Quitar', true)){ SEC = {}; writeJSON(LS_SEC, SEC); openSettings(); applyLook(); } };
  if($('waOff')) $('waOff').onclick = () => { delete SEC.waId; writeJSON(LS_SEC, SEC); openSettings(); };
  if($('waOn')) waAvailable().then(ok => { if(ok){ $('waOn').classList.remove('hidden'); $('waOn').onclick = waRegister; } });
  if($('sLockAfter')) $('sLockAfter').onchange = e => { SEC.lockAfter = +e.target.value; writeJSON(LS_SEC, SEC); };

  if($('signupBtn')) $('signupBtn').onclick = () => accountForm('signup');
  if($('loginBtn')) $('loginBtn').onclick = () => accountForm('login');
  if($('syncNow')) $('syncNow').onclick = async () => { $('syncInfo').textContent = 'Sincronizando…'; await syncNow(true); if($('syncInfo')) $('syncInfo').textContent = syncInfo(); };
  if($('logout')) $('logout').onclick = async () => {
    if(await ask('¿Cerrar sesión en este móvil?', 'Tus datos se quedan aquí y en la nube.', 'Cerrar sesión')){ juegoAlDia(); await syncNow(); SES = null; localStorage.removeItem(LS_SES); openSettings(); }
  };

  $('sExp').onclick = () => {
    juegoAlDia();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], {type:'application/json'}));
    a.download = `wt-copia-${todayKey()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('sImp').onclick = () => $('sFile').click();
  $('sFile').onchange = e => {
    const file = e.target.files[0]; if(!file) return;
    if(file.size > 5e6){ toast('Ese archivo es demasiado grande'); return; }
    file.text().then(async t => {
      let d; try{ d = JSON.parse(t); }catch(err){ toast('Ese archivo no es una copia válida'); return; }
      const clean = sanitize(d);
      const looks = d && typeof d === 'object' && ('counts' in d || 'buys' in d || 'dealers' in d);
      if(!looks){ toast('Ese archivo no es una copia de la app'); return; }
      const n = Object.keys(clean.counts).length, b = clean.buys.length, dl = clean.dealers.length;
      if(await ask('¿Importar esta copia?', `${n} días, ${b} compras, ${dl} ${W().dealers}. Se juntará con lo que ya tienes.`, 'Importar')){
        S = merge(S, clean); S.updatedAt = Date.now(); persist(); scheduleSync(); closeSheet(); applyLook(); renderAll(); if(window.WTGames) WTGames.remoto(); toast('Copia importada');
      }
    });
  };

  holdButton($('panicBtn'), 2000, () => panic());
  $('recoverBtn').onclick = () => accountForm('login', true);
}
$('gear').onclick = () => openSettings();

/* ---------- botón de pánico ---------- */
function holdButton(el, ms, done){
  let t0 = 0, raf = 0;
  const fill = el.querySelector('.fill');
  const stop = () => { cancelAnimationFrame(raf); t0 = 0; if(fill) fill.style.width = '0'; };
  const tick = () => { const p = Math.min(1, (performance.now() - t0) / ms); if(fill) fill.style.width = (p*100) + '%'; if(p >= 1){ stop(); done(); } else raf = requestAnimationFrame(tick); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(tick); });
  ['pointerup','pointerleave','pointercancel'].forEach(ev => el.addEventListener(ev, stop));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
function panic(){
  gen++; clearTimeout(syncTimer);
  if(window.WTGames) WTGames.panic(); // antes de borrar: tira el juego sin que guarde
  [LS, LS_BAK, LS_SEC, LS_SES, LS_JUEGO].forEach(k => { try{ localStorage.removeItem(k); }catch(e){} });
  try{ sessionStorage.clear(); }catch(e){}
  S = def(); SEC = {}; SES = null;
  if(navigator.vibrate) navigator.vibrate([30,40,30]);
  closeSheet(); $('dlgVeil').classList.remove('show'); $('toast').classList.remove('show');
  sel = today(); weekStart = monday(sel); monthView = new Date(sel.getFullYear(), sel.getMonth(), 1);
  applyLook(); switchTab('tracker'); renderAll(); window.scrollTo(0,0);
}
// logo: toque corto = gira; mantener 2 s = pánico
(() => {
  const el = $('logo'), ring = $('panicRing'); let t0 = 0, raf = 0, fired = false;
  const stop = () => { cancelAnimationFrame(raf); ring.style.opacity = 0; ring.style.setProperty('--p', 0); };
  const tick = () => {
    const p = Math.min(1, (performance.now() - t0) / 2000);
    if(p > .15){ ring.style.opacity = 1; ring.style.setProperty('--p', Math.round(p*100)); }
    if(p >= 1){ fired = true; stop(); panic(); } else raf = requestAnimationFrame(tick);
  };
  el.addEventListener('pointerdown', e => { e.preventDefault(); fired = false; t0 = performance.now(); raf = requestAnimationFrame(tick); });
  el.addEventListener('pointerup', () => {
    const short = performance.now() - t0 < 350; stop();
    if(short && !fired && !S.settings.discreet){ const l = $('leaf3d'); l.classList.remove('spin'); void l.offsetWidth; l.classList.add('spin'); l.addEventListener('animationend', () => l.classList.remove('spin'), {once:true}); }
  });
  ['pointerleave','pointercancel'].forEach(ev => el.addEventListener(ev, stop));
  el.addEventListener('contextmenu', e => e.preventDefault());
})();

/* ---------- PIN / Face ID ---------- */
async function hashPin(pin, saltB64){
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt: unb64(saltB64), iterations: 150000}, k, 256);
  return b64(bits);
}
let lockMode = null, pinBuf = '', pinFirst = '', pinFails = 0, lockedUntil = 0;
function buildPad(){
  const keys = ['1','2','3','4','5','6','7','8','9', SEC.waId && lockMode==='unlock' ? 'face' : '', '0', 'del'];
  $('pad').innerHTML = keys.map(k => k === '' ? '<span></span>' : k === 'del' ? '<button class="ghost" data-k="del" aria-label="Borrar"><svg><use href="#i-back"/></svg></button>' : k === 'face' ? '<button class="ghost" data-k="face" aria-label="Face ID"><svg><use href="#i-face"/></svg></button>' : `<button data-k="${k}">${k}</button>`).join('');
}
function showLock(mode){
  lockMode = mode; pinBuf = '';
  $('lockTitle').textContent = mode === 'unlock' ? 'Introduce tu PIN' : mode === 'set1' ? 'Elige un PIN de 4 cifras' : 'Repite el PIN';
  buildPad(); drawDots(); $('lock').classList.remove('hidden');
  if(mode === 'set1' || mode === 'set2'){ if(!$('pinCancel')){ const c = document.createElement('button'); c.id = 'pinCancel'; c.className = 'wbtn no-b'; c.style.maxWidth = '260px'; c.textContent = 'Cancelar'; c.onclick = hideLock; $('lock').appendChild(c); } }
  else { const c = $('pinCancel'); c && c.remove(); }
  if(mode === 'unlock' && !$('pinForgot')){ const f = document.createElement('button'); f.id = 'pinForgot'; f.className = 'recover'; f.style.margin = '6px auto 0'; f.textContent = '¿Has olvidado el PIN?'; f.onclick = forgotPin; $('lock').appendChild(f); }
  if(mode !== 'unlock'){ const f = $('pinForgot'); f && f.remove(); }
  if(mode === 'unlock' && SEC.waId) setTimeout(waUnlock, 300);
}
function forgotPin(){
  const logged = !!(SES && SES.email), box = document.createElement('div'); box.id = 'forgotBox';
  box.style.cssText = 'position:fixed;inset:0;z-index:40;background:var(--bg);display:flex;flex-direction:column;justify-content:center;gap:12px;padding:28px;max-width:480px;margin:0 auto';
  box.innerHTML = `<h2 style="margin:0">PIN olvidado</h2>` + (logged
    ? `<p class="muted" style="margin:0">Pon la contraseña de tu cuenta (${esc(SES.email)}) y te quito el PIN sin borrar nada. Luego pones uno nuevo en ajustes.</p>
       <div class="f"><label for="fpPass">Contraseña</label><input id="fpPass" type="password" autocomplete="current-password"></div>
       <div class="err hidden" id="fpErr"></div>
       <div class="btns"><button class="no-b" id="fpBack">Volver</button><button class="ok-b" id="fpGo">Quitar PIN</button></div>`
    : `<p class="muted" style="margin:0">No tienes cuenta, así que no hay forma de comprobar que eres tú. Lo único que se puede hacer es borrar los datos de este móvil y empezar de cero.</p>
       <div class="btns"><button class="no-b" id="fpBack">Volver</button><button class="del-b" id="fpWipe">Borrar todo</button></div>`)
    + `<p class="muted" style="margin:6px 0 0;font-size:14px">Consejo: crea una cuenta en ajustes para poder recuperar el acceso y los datos siempre.</p>`;
  document.body.appendChild(box);
  const close = () => box.remove(); $('fpBack').onclick = close;
  if(logged){
    const err = m => { $('fpErr').textContent = m; $('fpErr').classList.remove('hidden'); };
    $('fpGo').onclick = async () => {
      const pw = $('fpPass').value; if(!pw) return err('Pon la contraseña');
      if(!navigator.onLine) return err('Necesitas conexión para comprobarla');
      const go = $('fpGo'); go.disabled = true;
      try{ await authCall('signInWithPassword', { email: SES.email, password: pw, returnSecureToken: true }); }
      catch(e){ go.disabled = false; return err(e.message || 'No se ha podido comprobar'); }
      SEC = { ...SEC }; delete SEC.pinHash; delete SEC.pinSalt; delete SEC.waId; writeJSON(LS_SEC, SEC);
      close(); hideLock(); applyLook(); toast('PIN quitado · pon uno nuevo en ajustes');
    };
  } else {
    let t = 0; const w = $('fpWipe'); let armed = false;
    w.onclick = () => { if(!armed){ armed = true; w.textContent = 'Seguro, borrar todo'; setTimeout(() => { armed = false; w.textContent = 'Borrar todo'; }, 4000); return; } close(); panic(); hideLock(); };
  }
}
function hideLock(){ $('lock').classList.add('hidden'); lockMode = null; const c = $('pinCancel'); c && c.remove(); }
function drawDots(){ [...$('pinDots').children].forEach((d,i) => d.classList.toggle('on', i < pinBuf.length)); }
function shake(){ const d = $('pinDots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); if(navigator.vibrate) navigator.vibrate(60); }
$('pad').addEventListener('click', async e => {
  const b = e.target.closest('[data-k]'); if(!b) return;
  const k = b.dataset.k;
  if(k === 'face'){ waUnlock(); return; }
  if(k === 'del'){ pinBuf = pinBuf.slice(0,-1); drawDots(); return; }
  if(pinBuf.length >= 4) return;
  if(Date.now() < lockedUntil){ $('lockTitle').textContent = `Espera ${Math.ceil((lockedUntil-Date.now())/1000)} s`; return; }
  pinBuf += k; drawDots();
  if(pinBuf.length < 4) return;
  const pin = pinBuf;
  if(lockMode === 'unlock'){
    const h = await hashPin(pin, SEC.pinSalt);
    if(h === SEC.pinHash){ pinFails = 0; hideLock(); }
    else { pinFails++; shake(); pinBuf=''; drawDots(); if(pinFails >= 5){ lockedUntil = Date.now() + 30000 * (pinFails-4); $('lockTitle').textContent = 'Demasiados intentos, espera'; } else $('lockTitle').textContent = 'PIN incorrecto'; }
  } else if(lockMode === 'set1'){ pinFirst = pin; showLock('set2'); }
  else if(lockMode === 'set2'){
    if(pin !== pinFirst){ shake(); $('lockTitle').textContent = 'No coincide, vuelve a elegir'; pinBuf=''; drawDots(); setTimeout(() => showLock('set1'), 800); return; }
    const salt = b64(rand(16));
    SEC = { ...SEC, pinSalt: salt, pinHash: await hashPin(pin, salt), lockAfter: SEC.lockAfter ?? 60 };
    writeJSON(LS_SEC, SEC); hideLock(); applyLook();
    if(await waAvailable() && !SEC.waId){ if(await ask('¿Usar también Face ID o huella?', 'Para abrir sin teclear el PIN.', 'Activar')) await waRegister(); }
    toast('PIN activado');
  }
});
function startPinSetup(){ pinFirst = ''; showLock('set1'); }

async function waAvailable(){ try{ return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); }catch(e){ return false; } }
async function waRegister(){
  try{
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: rand(32), rp: { name: 'WT' }, user: { id: rand(16), name: 'wt', displayName: 'WT' },
      pubKeyCredParams: [{type:'public-key', alg:-7}, {type:'public-key', alg:-257}],
      authenticatorSelection: { authenticatorAttachment:'platform', userVerification:'required', residentKey:'discouraged' }, timeout: 60000 } });
    SEC.waId = b64(cred.rawId); writeJSON(LS_SEC, SEC); toast('Face ID / huella activado');
    if($('veil').classList.contains('show')) openSettings();
  }catch(e){ toast('No se ha podido activar'); }
}
async function waUnlock(){
  if(!SEC.waId || lockMode !== 'unlock') return;
  try{
    await navigator.credentials.get({ publicKey: { challenge: rand(32), allowCredentials:[{type:'public-key', id: unb64(SEC.waId)}], userVerification:'required', timeout: 60000 } });
    pinFails = 0; hideLock();
  }catch(e){ /* sigue con PIN */ }
}
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if(document.hidden){ hiddenAt = Date.now(); syncNow(); }
  else {
    if(SEC.pinHash && !lockMode && Date.now() - hiddenAt >= (SEC.lockAfter ?? 60) * 1000) showLock('unlock');
    syncNow();
    if(todayKey() !== key(sel) && sel < today() && Date.now() - hiddenAt > 3600e3) selectDay(todayKey());
  }
});
$('lockNow').onclick = () => { if(SEC.pinHash) showLock('unlock'); };

/* ---------- CUENTA + SINCRONIZACIÓN CIFRADA ---------- */
function syncInfo(){
  if(!SES) return '';
  if(!navigator.onLine) return 'Sin conexión · se sincroniza al volver';
  return SES.lastSync ? 'Última copia: ' + new Date(SES.lastSync).toLocaleString('es-ES', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : 'Aún sin copia';
}
const AUTH_ERR = {
  EMAIL_EXISTS:'Ya hay una cuenta con ese email. Dale a Entrar.', EMAIL_NOT_FOUND:'Email o contraseña incorrectos', INVALID_PASSWORD:'Email o contraseña incorrectos',
  INVALID_LOGIN_CREDENTIALS:'Email o contraseña incorrectos', INVALID_EMAIL:'Ese email no es válido', WEAK_PASSWORD:'La contraseña debe tener al menos 8 caracteres',
  TOO_MANY_ATTEMPTS_TRY_LATER:'Demasiados intentos. Prueba en un rato.', USER_DISABLED:'Cuenta desactivada'
};
async function authCall(path, body){
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${FB.key}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if(!r.ok){ const code = String(j.error?.message || 'ERROR').split(' ')[0].split(':')[0]; throw new Error(AUTH_ERR[code] || 'No se ha podido conectar (' + code + ')'); }
  return j;
}
async function idToken(){
  if(!SES) throw new Error('sin sesión');
  if(SES.exp && Date.now() < SES.exp - 60000) return SES.idToken;
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB.key}`, { method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(SES.refreshToken) });
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error('Sesión caducada, vuelve a entrar');
  SES.idToken = j.id_token; SES.refreshToken = j.refresh_token; SES.exp = Date.now() + (+j.expires_in || 3600) * 1000; writeJSON(LS_SES, SES);
  return SES.idToken;
}
const docUrl = u => `https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/users/${encodeURIComponent(u)}`;
async function getRemote(token, u){
  const r = await fetch(docUrl(u), { headers:{ Authorization: 'Bearer ' + token } });
  if(r.status === 404) return null;
  if(!r.ok) throw new Error('No se ha podido leer la copia (' + r.status + ')');
  const f = (await r.json()).fields || {};
  return { blob: f.blob?.stringValue, iv: f.iv?.stringValue, salt: f.salt?.stringValue, dk: f.dk?.stringValue, updatedAt: +(f.updatedAt?.integerValue || 0) };
}
async function putRemote(token, u, doc){
  // dk = clave de cifrado de tus datos, guardada en tu cuenta (solo tú puedes leerla) para poder restablecer la contraseña por correo
  const body = { fields: { blob:{stringValue:doc.blob}, iv:{stringValue:doc.iv}, salt:{stringValue:doc.salt || ''}, dk:{stringValue:SES.key}, updatedAt:{integerValue:String(doc.updatedAt)}, v:{integerValue:'3'} } };
  const r = await fetch(docUrl(u), { method:'PATCH', headers:{ Authorization:'Bearer ' + token, 'Content-Type':'application/json' }, body: JSON.stringify(body) });
  if(!r.ok) throw new Error('No se ha podido guardar la copia (' + r.status + ')');
}
async function deriveKey(password, saltB64){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', salt: unb64(saltB64), iterations: 250000}, base, {name:'AES-GCM', length:256}, true, ['encrypt','decrypt']);
  return b64(await crypto.subtle.exportKey('raw', k));
}
const aesKey = raw => crypto.subtle.importKey('raw', unb64(raw), {name:'AES-GCM'}, false, ['encrypt','decrypt']);
async function encrypt(obj, raw){
  const iv = rand(12);
  const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, await aesKey(raw), new TextEncoder().encode(JSON.stringify(obj)));
  return { blob: b64(ct), iv: b64(iv) };
}
async function decrypt(doc, raw){
  const pt = await crypto.subtle.decrypt({name:'AES-GCM', iv: unb64(doc.iv)}, await aesKey(raw), unb64(doc.blob));
  return JSON.parse(new TextDecoder().decode(pt));
}

// une dos versiones sin perder nada (gana el cambio más reciente de cada cosa)
function merge(a, b){
  const o = def();
  const days = new Set([...Object.keys(a.counts), ...Object.keys(b.counts), ...Object.keys(a.countsU), ...Object.keys(b.countsU)]);
  days.forEach(d => { const ua = a.countsU[d]||0, ub = b.countsU[d]||0; const v = (ub > ua ? b : a).counts[d] || 0; if(v > 0) o.counts[d] = v; const u = Math.max(ua,ub); if(u) o.countsU[d] = u; const pv = Math.min(v, ((ub > ua ? b : a).pitis || {})[d] || 0); if(pv > 0) o.pitis[d] = pv; });
  o.del = {...a.del}; for(const [k,v] of Object.entries(b.del)) o.del[k] = Math.max(o.del[k]||0, v);
  const pick = (la, lb) => { const m = new Map(); [...la, ...lb].forEach(x => { const c = m.get(x.id); if(!c || (x.u||0) > (c.u||0)) m.set(x.id, x); }); return [...m.values()].filter(x => !(o.del[x.id] && o.del[x.id] >= (x.u||0))); };
  o.game = juegoMejor(a.game, b.game);
  o.dealers = pick(a.dealers, b.dealers);
  o.buys = pick(a.buys, b.buys);
  const logs = [...new Set([...a.log, ...b.log])].sort((x,y) => x-y), per = {};
  o.log = [];
  for(let i = logs.length-1; i >= 0; i--){ const d = key(new Date(logs[i])); per[d] = (per[d]||0) + 1; if(per[d] <= (o.counts[d]||0)) o.log.push(logs[i]); }
  o.log.reverse();
  const sa = a.settingsU||0, sb = b.settingsU||0;
  o.settings = JSON.parse(JSON.stringify(sb > sa ? b.settings : a.settings)); o.settingsU = Math.max(sa, sb);
  // papelas: contador por dispositivo (solo crece) y compras unidas, así nada se pierde al sincronizar
  const cwm = {}; for(const src of [a.settings, b.settings]) for(const [k, v] of Object.entries(src.cw || {})) if(Array.isArray(v)) cwm[k] = [Math.max(cwm[k]?.[0] || 0, +v[0] || 0), Math.max(cwm[k]?.[1] || 0, +v[1] || 0)];
  o.settings.cw = cwm; o.settings.owned = [...new Set([...(a.settings.owned || []), ...(b.settings.owned || [])])];
  o.updatedAt = Math.max(a.updatedAt||0, b.updatedAt||0);
  return sanitize(o);
}
const stable = v => Array.isArray(v) ? '[' + v.map(stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}' : JSON.stringify(v);
const sameData = (x, y) => stable({...x, updatedAt:0}) === stable({...y, updatedAt:0});

let syncing = null, syncTimer = 0, gen = 0;
function scheduleSync(){ if(!SES) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(), 2500); }
async function syncNow(verbose){
  if(!SES || !SES.key || !navigator.onLine) return;
  if(syncing) return syncing;
  const g = gen, ses = SES;
  syncing = (async () => {
    try{
      const tok = await idToken();
      const remote = await getRemote(tok, ses.uid);
      if(g !== gen) return; // se ha pulsado pánico mientras tanto
      let next = S;
      if(remote && remote.blob){
        const rd = sanitize(await decrypt(remote, ses.key));
        if(g !== gen) return;
        next = merge(S, rd);
        if(!sameData(next, S)){ S = next; persist(); renderAll(); applyLook(); }
        if(!sameData(next, rd) || (S.updatedAt||0) > remote.updatedAt){ const enc = await encrypt(S, SES.key); await putRemote(tok, SES.uid, {...enc, salt: SES.salt, updatedAt: Math.max(Date.now(), remote.updatedAt+1)}); }
      } else {
        const enc = await encrypt(S, SES.key); await putRemote(tok, SES.uid, {...enc, salt: SES.salt, updatedAt: Date.now()});
      }
      if(g !== gen || SES !== ses) return;
      if(window.WTGames) WTGames.remoto();
      SES.lastSync = Date.now(); writeJSON(LS_SES, SES);
      if(verbose) toast('Copia en la nube al día');
    }catch(e){ if(verbose) toast(e.message || 'Error al sincronizar'); }
    finally{ syncing = null; }
  })();
  return syncing;
}

function accountForm(mode, recover){
  const signup = mode === 'signup';
  openSheet(`
    <h2>${recover ? 'Recuperar datos' : signup ? 'Crear cuenta' : 'Entrar'}</h2>
    ${recover ? '<p class="muted" style="margin:0 6px 14px">Entra con tu cuenta para traer de vuelta todo lo que tenías guardado en la nube.</p>' : ''}
    <div class="f"><label for="aEmail">Email</label><input id="aEmail" type="email" autocomplete="username" inputmode="email" autocapitalize="off"></div>
    <div class="f"><label for="aPass">Contraseña</label><input id="aPass" type="password" autocomplete="${signup?'new-password':'current-password'}"></div>
    ${signup ? `<div class="f"><label for="aPass2">Repite la contraseña</label><input id="aPass2" type="password" autocomplete="new-password"></div>
      <p class="muted" style="margin:0 6px;font-size:14px">Si algún día la olvidas, la restableces por correo y no pierdes nada.</p>` : ''}
    <div class="err hidden" id="aErr"></div>
    <div class="btns"><button class="no-b" data-close>Cancelar</button><button class="ok-b" id="aGo">${signup ? 'Crear cuenta' : 'Entrar'}</button></div>
    ${signup ? '' : '<button class="recover" id="aForgot" style="margin-top:18px;opacity:.9;font-size:15px">¿Has olvidado la contraseña?</button><button class="recover" id="aSwap" style="margin-top:4px;opacity:.8;font-size:14px">¿No tienes cuenta? Crear una</button>'}
  `);
  if($('aForgot')) $('aForgot').onclick = () => resetForm($('aEmail').value.trim());
  if($('aSwap')) $('aSwap').onclick = () => accountForm('signup');
  const err = m => { $('aErr').textContent = m; $('aErr').classList.remove('hidden'); };
  $('aGo').onclick = async () => {
    const email = $('aEmail').value.trim(), pw = $('aPass').value;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err('Pon un email válido');
    if(pw.length < 8) return err('La contraseña debe tener al menos 8 caracteres');
    if(signup && pw !== $('aPass2').value) return err('Las contraseñas no coinciden');
    if(!navigator.onLine) return err('Necesitas conexión para entrar');
    const go = $('aGo'); go.disabled = true; go.textContent = 'Un momento…';
    try{
      const res = await authCall(signup ? 'signUp' : 'signInWithPassword', { email, password: pw, returnSecureToken: true });
      const tok = res.idToken, u = res.localId;
      let salt = null, remote = null;
      if(!signup){ remote = await getRemote(tok, u); if(remote && remote.salt) salt = remote.salt; }
      if(!salt) salt = b64(rand(16));
      // la clave ya no depende de la contraseña: así se puede restablecer por correo sin perder nada
      const keyRaw = remote && remote.dk ? remote.dk : remote && remote.blob ? await deriveKey(pw, salt) : b64(rand(32));
      juegoAlDia();
      if(remote && remote.blob){
        let rd;
        try{ rd = sanitize(await decrypt(remote, keyRaw)); }catch(e){ throw new Error('No se han podido abrir tus datos de la nube'); }
        if(hasLocalData()){
          const imp = await choose('¿Importar los datos de este móvil a tu cuenta?', 'Si importas, se juntan con los que ya tiene la cuenta y no se borra nada. Si no, este móvil se queda solo con lo de la cuenta.', 'Importar', 'No importar');
          S = imp ? merge(S, rd) : rd;
          if(!imp && window.WTGames) WTGames.panic(); // la partida de este móvil no se cuela en la cuenta
        } else S = merge(S, rd);
        S.updatedAt = Date.now(); persist();
      } else if(hasLocalData()){
        const imp = await choose('¿Importar los datos de este móvil a tu cuenta?', 'Se guardarán en la nube para que no se pierdan. Si no, la cuenta empieza vacía y este móvil también.', 'Importar', 'Empezar de cero');
        if(!imp){ S = def(); S.updatedAt = Date.now(); persist(); if(window.WTGames) WTGames.panic(); }
      }
      SES = { email, uid: u, idToken: tok, refreshToken: res.refreshToken, exp: Date.now() + (+res.expiresIn || 3600) * 1000, key: keyRaw, salt, lastSync: 0 };
      writeJSON(LS_SES, SES);
      await syncNow();
      closeSheet(); applyLook(); renderAll();
      toast(recover ? 'Datos recuperados' : signup ? 'Cuenta creada · copia activada' : 'Sesión iniciada · todo sincronizado');
    }catch(e){ err(e.message || 'Algo ha fallado'); go.disabled = false; go.textContent = signup ? 'Crear cuenta' : 'Entrar'; }
  };
}

function resetForm(prefill){
  openSheet(`
    <h2>Restablecer contraseña</h2>
    <p class="muted" style="margin:0 6px 14px">Te mandamos un correo con un enlace para poner una contraseña nueva. Después entras con ella y tienes todo como estaba.</p>
    <div class="f"><label for="rEmail">Email de tu cuenta</label><input id="rEmail" type="email" autocomplete="username" inputmode="email" autocapitalize="off" value="${esc(prefill||'')}"></div>
    <div class="err hidden" id="rErr"></div>
    <div class="btns"><button class="no-b" id="rBack">Volver</button><button class="ok-b" id="rGo">Enviar correo</button></div>
  `);
  $('rBack').onclick = () => accountForm('login');
  $('rGo').onclick = async () => {
    const email = $('rEmail').value.trim(), err = m => { $('rErr').textContent = m; $('rErr').classList.remove('hidden'); };
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err('Pon un email válido');
    if(!navigator.onLine) return err('Necesitas conexión');
    const go = $('rGo'); go.disabled = true; go.textContent = 'Enviando…';
    try{ await authCall('sendOobCode', { requestType: 'PASSWORD_RESET', email }); }
    catch(e){ if(!/incorrectos/.test(e.message)){ go.disabled = false; go.textContent = 'Enviar correo'; return err(e.message); } }
    closeSheet(); toast('Si hay una cuenta con ese email, te ha llegado el correo (mira también en spam)');
  };
}

/* ---------- apariencia / pestañas ---------- */
function applyLook(){
  const s = S.settings;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const tcol = { weed:['#0F1A10','#E9F4DF'], tabaco:['#1C140D','#F1E6D8'], mixto:['#16190C','#EDE6CC'] }[MODE()];
  document.documentElement.dataset.mode = s.discreet ? 'weed' : MODE();
  $('themeColor').setAttribute('content', dark ? tcol[0] : tcol[1]);
  document.querySelectorAll('.gate-j').forEach(i => i.src = isTab() ? 'img/cig-v2.webp' : 'img/joint-v2.webp');
  $('gateSub').textContent = 'Tu cuenta guarda todo por ti. Cuenta tus ' + W().many + ' sin perder nada.';
  $('plus2').classList.toggle('hidden', !isMix()); document.querySelectorAll('.plbl').forEach(e => e.classList.toggle('hidden', !isMix())); $('ctrl').classList.toggle('mix', isMix());
  document.querySelector('#tabs [data-tab="dealers"]').classList.toggle('hidden', isTab());
  document.querySelector('#tabs [data-tab="stock"]').classList.toggle('hidden', isTab());
  $('logoFull').classList.toggle('hidden', s.discreet || isTab());
  $('logoCig').classList.toggle('hidden', s.discreet || !isTab());
  $('logoNeutral').classList.toggle('hidden', !s.discreet);
  $('appName').textContent = W().app;
  $('hdrSub').textContent = tabSub();
  document.title = s.discreet ? 'WT' : 'WT · ' + W().app;
  document.querySelectorAll('[data-w]').forEach(el => el.textContent = W()[el.dataset.w]);
  $('lockNow').classList.toggle('hidden', !SEC.pinHash);
  if(window.WTfx) WTfx.look();
  if(window.WTGames) WTGames.look();
}
const tabSub = () => ({ tracker: W().sub, buys: 'Lo que te gastas', stats: 'Cómo vas', dealers: S.settings.discreet ? 'Tus contactos' : 'Tus dealers, puntuados', shop: 'Papelas, temas y ceniza', games: S.settings.discreet ? 'Minijuegos' : 'Minijuegos y papelas', stock: 'Lo que te queda' })[tab];
function switchTab(t){
  if((t === 'dealers' || t === 'stock') && isTab()) t = 'tracker';
  const prev = tab; tab = t;
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === t));
  ['tracker','buys','stats','stock','dealers','games','shop'].forEach(x => $('tab-'+x).classList.toggle('hidden', x !== t));
  $('hdrSub').textContent = tabSub();
  renderAll(); window.scrollTo({top:0});
  if(prev !== t){ const el = $('tab-'+t), o = ['tracker','buys','stats','stock','dealers','games','shop'];
    el.style.setProperty('--dx', (o.indexOf(t) > o.indexOf(prev) ? 22 : -22) + 'px'); el.classList.remove('tin'); void el.offsetWidth; el.classList.add('tin'); }
  if(window.WTfx) WTfx.kick();
}
$('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if(b) switchTab(b.dataset.tab); };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button, .tabs button'); if(!b || b.closest('.round, #board, .pad, .gate-j') || b.disabled) return;
  try{ navigator.vibrate && navigator.vibrate(4); }catch(_){}
}, {passive:true});
/* escritorio: atajos de teclado y sync en vivo */
document.addEventListener('keydown', e => {
  if(e.ctrlKey || e.metaKey || e.altKey || !matchMedia('(min-width:1000px)').matches) return;
  const t = e.target; if(t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  if(['veil','dlgVeil'].some(i => $(i).classList.contains('show')) || !$('lock').classList.contains('hidden') || !$('gate').classList.contains('hidden')) return;
  const k = e.key, click = id => { const b = $(id); if(b && !b.disabled && !b.classList.contains('hidden')){ e.preventDefault(); b.click(); } };
  if(tab === 'tracker'){
    if(k === '+' || k === '='){ click('plus'); return; }
    if(k === 'p' || k === 'P'){ click('plus2'); return; }
    if(k === '-' || k === '_'){ click('minus'); return; }
    if(k === 'ArrowLeft'){ click('dPrev'); return; }
    if(k === 'ArrowRight'){ click('dNext'); return; }
  }
  if(/^[1-9]$/.test(k)){ const bs = [...document.querySelectorAll('#tabs button')].filter(b => b.offsetParent); const b = bs[+k - 1]; if(b){ e.preventDefault(); switchTab(b.dataset.tab); } }
});
setInterval(() => { if(!document.hidden && matchMedia('(min-width:1000px)').matches) syncNow(); }, 45000);
window.addEventListener('focus', () => { if(matchMedia('(min-width:1000px)').matches) syncNow(); });
if(window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyLook);

function netState(){ $('offlineTag').classList.toggle('hidden', navigator.onLine); if(navigator.onLine) syncNow(); }
window.addEventListener('online', netState); window.addEventListener('offline', netState);

/* sin zoom en iOS (Safari ignora user-scalable=no) */
['gesturestart','gesturechange','gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), {passive:false}));
document.addEventListener('touchmove', e => { if(e.touches.length > 1) e.preventDefault(); }, {passive:false});
document.addEventListener('touchstart', () => {}, {passive:true}); // activa :active en iPhone

function renderAll(){
  renderTracker();
  if(tab === 'buys') renderBuys();
  if(tab === 'stats') renderStats();
  if(tab === 'stock' && window.renderStock) renderStock();
  if(tab === 'dealers') renderDealers();
  if(tab === 'shop' && window.renderShop) renderShop();
  if(tab === 'games' && window.renderGames) renderGames();
}

/* ---------- pantalla de inicio ---------- */
const LS_GATE = 'wt-gate';
function gateOn(){ $('gate').classList.remove('hidden'); $('themeColor').setAttribute('content', '#0F1A10'); }
function gateOff(){ $('gate').classList.add('hidden'); applyLook(); try{ localStorage.setItem(LS_GATE, '1'); }catch(e){} if(!S.settings.mode) setTimeout(modePicker, 350); }
$('gLogin').onclick = () => accountForm('login');
$('gSignup').onclick = () => accountForm('signup');
$('gSkip').onclick = gateOff;
const _closeSheet = closeSheet;
closeSheet = function(){ _closeSheet(); if(SES) gateOff(); };

/* ---------- arranque ---------- */
try{ if(!SES && !localStorage.getItem(LS_GATE)) gateOn(); }catch(e){}
applyLook(); netState(); renderAll();
if(SEC.pinHash) showLock('unlock');
if(!S.settings.mode && $('gate').classList.contains('hidden')) setTimeout(modePicker, 600);
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { const had = !!navigator.serviceWorker.controller; let rl = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if(had && !rl){ rl = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(r => r.update && r.update()).catch(() => {}); }
syncNow();
