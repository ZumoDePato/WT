/* Cartas coleccionables: datos + ilustración (la usa la app y el lienzo de diseño) */
'use strict';
const RAR = { c:'Común', r:'Rara', e:'Épica', l:'Legendaria' };
const RSTAR = { c:'★', r:'★★', e:'★★★', l:'★★★★' };
const RODDS = { c:60, r:26, e:11, l:3 };        // % de salir en un sobre
const RFUND = { c:2, r:3, e:4, l:5 };            // papelas que devuelve una repetida
const STRAINS = [
  { id:'skunk',    n:'Skunk #1',        r:'c', h:105, t:'La clásica de toda la vida',      s:[4,3,3] },
  { id:'cheese',   n:'Cheese',          r:'c', h:50,  t:'Se huele desde el portal',        s:[5,3,3] },
  { id:'jack',     n:'Jack Herer',      r:'c', h:130, t:'Despierta y con ideas',           s:[3,4,3] },
  { id:'sour',     n:'Sour Diesel',     r:'c', h:78,  t:'Cítrica y con pegada',            s:[4,4,4] },
  { id:'widow',    n:'White Widow',     r:'c', h:160, t:'Cubierta de cristales blancos',   s:[3,3,4] },
  { id:'amnesia',  n:'Amnesia Haze',    r:'r', h:90,  t:'Haze limonera de las de siempre', s:[4,5,4] },
  { id:'gelato',   n:'Gelato',          r:'r', h:290, t:'Postre en forma de flor',         s:[4,5,3] },
  { id:'mimosa',   n:'Mimosa',          r:'r', h:28,  t:'Naranja y espumosa',              s:[5,4,3] },
  { id:'zkittlez', n:'Zkittlez',        r:'r', h:330, t:'Caramelo de colores',             s:[4,5,3] },
  { id:'gorilla',  n:'Gorilla Glue',    r:'e', h:150, t:'Pegajosa como pocas',             s:[4,4,5] },
  { id:'runtz',    n:'Runtz',           r:'e', h:310, t:'Dulce, afrutada y brillante',     s:[5,5,4] },
  { id:'northern', n:'Northern Lights', r:'e', h:215, t:'Clásica, fría y tranquila',       s:[4,4,5] },
  { id:'ogkush',   n:'OG Kush',         r:'l', h:140, t:'La reina de Los Ángeles',         s:[5,5,5] },
  { id:'wedding',  n:'Wedding Cake',    r:'l', h:280, t:'Tarta de boda, dulce y densa',    s:[5,5,5] },
  { id:'cookies',  n:'Girl Scout Cookies', r:'l', h:175, t:'Galleta de campeonato',        s:[5,5,5] }
];

/* Hoja de cannabis: 7 foliolos dentados, medio foliolo más claro (volumen) y nervios */
function cepaLeaf(h, r, sil){
  const dark = r === 'e' || r === 'l', uid = 'g' + Math.random().toString(36).slice(2, 7), T = 7;
  const LF = [[-78, 38], [78, 38], [-48, 54], [48, 54], [-22, 70], [22, 70], [0, 80]];
  const d = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  const parts = LF.map(([a, L]) => {
    const wM = L * .165, w = t => wM * Math.sin(Math.PI * Math.pow(t, .78)), R = [[0, 0]];
    for(let k = 0; k < T; k++) for(const [o, f] of [[.12, .72], [.78, 1.08]]){ const t = (k + o) / T; R.push([w(t) * f, -t * L]); }
    R.push([0, -L]);
    const Lf = R.map(([x, y]) => [-x, y]), full = R.concat(Lf.slice(0, -1).reverse());
    const g = `<g transform="translate(50 90) rotate(${a})">`;
    if(sil) return `${g}<path d="${d(full)}" fill="currentColor"/></g>`;
    let vein = `M0 -2L0 ${(-L * .9).toFixed(1)}`;
    for(const t of [.22, .42, .62]){ const y = -t * L, x = w(t + .1) * .78; vein += `M0 ${y.toFixed(1)}L${x.toFixed(1)} ${(y - L * .1).toFixed(1)}M0 ${y.toFixed(1)}L${(-x).toFixed(1)} ${(y - L * .1).toFixed(1)}`; }
    return `${g}<path d="${d(full)}" fill="url(#${uid})"/><path d="${d(Lf)}" fill="rgba(255,255,255,${dark ? .16 : .2})"/><path d="${vein}" stroke="hsl(${h} 55% 16%)" stroke-opacity=".5" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
  }).join('');
  if(sil) return `<svg viewBox="0 0 100 100" aria-hidden="true">${parts}</svg>`;
  const star = (x, y, s) => `<path class="tw" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="#fff" fill-opacity=".92"/>`;
  const glow = dark ? `<radialGradient id="${uid}b"><stop offset="0" stop-color="hsl(${h} 90% 70%)" stop-opacity=".55"/><stop offset="1" stop-color="hsl(${h} 90% 70%)" stop-opacity="0"/></radialGradient><circle cx="50" cy="50" r="49" fill="url(#${uid}b)"/>` : '';
  const ring = r === 'l' ? '<circle cx="50" cy="52" r="45" fill="none" stroke="#ffe58a" stroke-opacity=".6" stroke-width=".7" stroke-dasharray="1.4 2.6"/>' : '';
  const spk = dark ? star(13, 24, 5) + star(88, 30, 4) + star(82, 80, 5) + star(18, 72, 3.5) + (r === 'l' ? star(50, 6, 4) : '') : '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${uid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="hsl(${h} 55% ${dark ? 34 : 24}%)"/><stop offset="1" stop-color="hsl(${h} 68% ${dark ? 64 : 52}%)"/></linearGradient></defs>${glow}${ring}<ellipse cx="50" cy="97" rx="22" ry="2.6" fill="#000" fill-opacity=".16"/><path d="M50 90Q49 95 52 99" stroke="hsl(${h} 40% 22%)" stroke-width="3" fill="none" stroke-linecap="round"/>${parts}${spk}</svg>`;
}
const cardNum = it => '#' + String(STRAINS.indexOf(it) + 1).padStart(2, '0');
function cardHtml(it, big){
  const st = big ? `<em class="ctag">${it.t}</em><div class="cst">${['Aroma', 'Sabor', 'Pegada'].map((l, i) => `<span>${l}<u>${[1, 2, 3, 4, 5].map(k => `<i${k <= it.s[i] ? ' class="on"' : ''}></i>`).join('')}</u></span>`).join('')}</div>` : '';
  return `<div class="ccard r-${it.r}${big ? ' big' : ''}" style="--h:${it.h}"><span class="cn">${cardNum(it)}</span><span class="cs">${RSTAR[it.r]}</span><div class="cart">${cepaLeaf(it.h, it.r)}</div><b>${it.n}</b><small>${RAR[it.r]}</small>${st}</div>`;
}
const lockHtml = it => `<div class="ccard lock r-${it.r}" style="--h:${it.h}"><span class="cn">${cardNum(it)}</span><div class="cart">${cepaLeaf(it.h, it.r, true)}</div><small>${RAR[it.r]}</small></div>`;
function rollRarity(){ let x = Math.random() * 100; for(const k of ['c', 'r', 'e', 'l']){ if(x < RODDS[k]) return k; x -= RODDS[k]; } return 'c'; }
if(typeof module !== 'undefined') module.exports = { STRAINS, RAR, RSTAR, RODDS, cepaLeaf, cardHtml, lockHtml };
