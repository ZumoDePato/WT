/* Ceniza, papelas (monedas) y CBD shop */
'use strict';
const PALS = [
  { id:'mint',   name:'Menta',        price:0,  sw:['#2F7D32','#7CC24A','#E9F4DF'] },
  { id:'purple', name:'Purple Haze',  price:15, sw:['#6B3FA0','#A678D8','#F0E9F7'] },
  { id:'sunset', name:'Sunset Kush',  price:15, sw:['#D2601F','#F59A4D','#FBEBDD'] },
  { id:'ocean',  name:'Blue Dream',   price:15, sw:['#1F6FA8','#5BB0E0','#E1EFF8'] },
  { id:'gold',   name:'Gold Leaf',    price:25, sw:['#B07D0C','#E2B33A','#F8F0D8'] }
];
const FXS = [
  { id:'ceniza',    name:'Ceniza',     price:0,  desc:'Gris, suave y tranquila',  sw:['#9a9a94','#b9b9b3','#8a8a84'] },
  { id:'brasas',    name:'Brasas',     price:12, desc:'Chispas naranjas que caen', sw:['#ff8a28','#ffb347','#5a4f4a'] },
  { id:'hojas',     name:'Hojitas',    price:12, desc:'Caen hojas verdes',        sw:['#4fa83a','#86cf52','#2e7d2c'] },
  { id:'nieve',     name:'Nieve',      price:10, desc:'Copos de nieve',           sw:['#d6e8f8','#ffffff','#a9c8e6'] },
  { id:'purpurina', name:'Purpurina',  price:20, desc:'Brillos de colores',       sw:['#e86ad8','#6ad8e8','#e8d86a'] }
];
const isOwned = (list, id) => list[0].id === id || (S.settings.owned || []).includes(id);

window.WTfx = (() => {
  const cv = $('ash'), cx = cv.getContext('2d');
  const COL = 4, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let moundX = 0, trickleUntil = 0, tipP = null;
  let W = 0, HH = 0, dpr = 1, cols = 0, H = new Float32Array(0), T = new Float32Array(0), parts = [], raf = 0, last = 0, nowCount = 0, spawnAcc = 0;
  const enabled = () => S.settings.ash !== false && !S.settings.discreet;
  const dark = () => document.documentElement.dataset.theme === 'dark';
  const tgtH = n => n < 2 ? 0 : Math.min(34, 6 + (n - 2) * 4.5);

  function setTarget(){
    const th = tgtH(nowCount);
    for(let i = 0; i < cols; i++){
      const u = (i * COL - (moundX || W / 2)) / (W * .5), base = Math.exp(-u * u * 2.6), jag = .88 + .12 * Math.sin(i * 1.9) * Math.cos(i * .7);
      T[i] = th ? th * (.1 + .9 * base) * jag : 0;
    }
  }
  function size(){
    const r = cv.parentElement.getBoundingClientRect(); if(!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; HH = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(HH * dpr);
    const c = Math.ceil(W / COL) + 1;
    if(c !== cols){ cols = c; H = new Float32Array(c); T = new Float32Array(c); }
    setTarget(); if(reduce) H.set(T); kick();
  }
  const fxId = () => S.settings.fx || 'ceniza';
  function tip(){
    const im = document.querySelector('#pile img.jl'); if(!im) return null;
    const r = im.getBoundingClientRect(), hr = cv.parentElement.getBoundingClientRect(); if(!r.width) return null;
    const h = r.width * 260 / 244;
    return { x: r.left - hr.left + r.width * .83, y: r.bottom - hr.top - h * (1 - .575) };
  }
  function spawn(n, pileTop, chunky){
    const f = fxId(), tp = tipP;
    for(let i = 0; i < n; i++){
      let tx = W * (.3 + Math.random() * .4);
      for(let k = 0; k < 8; k++){ const c = Math.floor(Math.random() * cols); if(T[c] > H[c] + .5){ tx = c * COL; break; } }
      const x0 = tp ? tp.x + (Math.random() - .5) * 5 : tx, y0 = tp ? tp.y + Math.random() * 4 : pileTop + Math.random() * 24;
      const fall = Math.max(.5, (HH - y0 - 10) / 105), chunk = Math.random() < (chunky ? .3 : .1);
      const p = { x: x0, y: y0, vx: Math.max(-60, Math.min(60, (tx - x0) / fall)) + (Math.random() - .5) * 8, vy: 6 + Math.random() * 22,
        s: chunk ? 2.6 + Math.random() : .9 + Math.random() * 1.7, a: chunk ? .55 : .3 + Math.random() * .3, chunk, ph: Math.random() * 6.28, r: Math.random() * 6.28, vr: (Math.random() - .5) * 6, sw: tp ? 4 : 9, at: 0 };
      if(f === 'purpurina') p.hue = Math.random() * 360;
      if(f === 'brasas') p.heat = Math.random();
      parts.push(p);
    }
    if(parts.length > 260) parts.splice(0, parts.length - 260);
  }
  function pileTop(){
    const p = $('pile'), r = p.getBoundingClientRect(), hr = cv.parentElement.getBoundingClientRect();
    return Math.max(10, r.top - hr.top + r.height * .45);
  }
  function deficit(){ let d = 0; for(let i = 0; i < cols; i++) if(T[i] > H[i]) d += T[i] - H[i]; return d; }
  function kick(){ if(!raf && enabled()){ last = 0; raf = requestAnimationFrame(loop); } }

  function loop(t){
    raf = 0;
    if(!enabled() || !W){ cx.clearRect(0, 0, cv.width, cv.height); return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    const def = deficit();
    tipP = tip();
    const trickle = Date.now() < trickleUntil;
    if(def > .5 || trickle){ spawnAcc += dt * (def > .5 ? 80 : 4); const k = Math.floor(spawnAcc); if(k){ spawnAcc -= k; spawn(k, pileTop()); } }
    let eroding = false;
    for(let i = 0; i < cols; i++) if(H[i] > T[i] + .05){ H[i] = Math.max(T[i], H[i] - 16 * dt); eroding = true; }
    for(let i = parts.length - 1; i >= 0; i--){
      const p = parts[i];
      p.vy += 120 * dt; if(p.vy > 135) p.vy = 135;
      p.x += (p.vx + Math.sin(t / 380 + p.ph) * p.sw) * dt; p.at += dt;
      if(p.chunk && p.at > .45 + (p.ph % 1) * .3){ p.chunk = false; p.s *= .5; p.a *= .7; for(let q = 0; q < 3; q++) parts.push({ ...p, s: .9 + Math.random(), vx: p.vx + (Math.random() - .5) * 26, vy: p.vy * .6, ph: Math.random() * 6.28, chunk: false }); } p.y += p.vy * dt; p.r += p.vr * dt;
      const ci = Math.max(0, Math.min(cols - 1, Math.round(p.x / COL)));
      if(p.y >= HH - H[ci] - 1){
        if(T[ci] > H[ci]) for(let j = ci - 3; j <= ci + 3; j++){
          if(j < 0 || j >= cols || T[j] <= H[j]) continue;
          H[j] = Math.min(T[j] + .4, H[j] + (1 - Math.abs(j - ci) / 4) * (2.6 + (T[j] - H[j]) * .25));
        }
        parts.splice(i, 1);
      } else if(p.y > HH + 10 || p.x < -10 || p.x > W + 10) parts.splice(i, 1);
    }
    draw(t);
    if(parts.length || def > .5 || eroding || trickle) raf = requestAnimationFrame(loop);
  }

  function draw(t){
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, HH);
    const f = fxId(), dk = dark();
    const base = { ceniza: dk ? [175,175,168] : [128,128,122], brasas: dk ? [120,108,100] : [72,66,62], hojas: [78,160,60], nieve: dk ? [236,246,255] : [188,214,240], purpurina: dk ? [205,175,240] : [190,150,225] }[f] || [128,128,122];
    let any = false; for(let i = 0; i < cols; i++) if(H[i] > .3){ any = true; break; }
    if(any){
      const mx = Math.max(...H); const g = cx.createLinearGradient(0, HH - mx - 2, 0, HH);
      g.addColorStop(0, `rgba(${base},.34)`); g.addColorStop(1, `rgba(${base},.62)`);
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, HH);
      for(let i = 0; i < cols; i++) cx.lineTo(i * COL, HH - H[i]);
      cx.lineTo(W, HH); cx.closePath(); cx.fill();
      // motitas en la superficie
      for(let i = 2; i < cols; i += 3){
        const h = H[i]; if(h < 2) continue;
        const y = HH - h + 1 + ((i * 7) % 5);
        if(f === 'brasas'){ const fl = .5 + .5 * Math.sin(t / 300 + i); if(fl > .55){ cx.fillStyle = `rgba(255,${120 + fl * 60|0},40,${fl * .75})`; cx.fillRect(i * COL, y - 1, 2, 2); } }
        else if(f === 'purpurina'){ const fl = Math.sin(t / 260 + i * 2); if(fl > .6){ cx.fillStyle = `hsla(${(i * 37 + t / 20) % 360},90%,70%,${fl})`; cx.fillRect(i * COL, y - 1, 2, 2); } }
        else { cx.fillStyle = `rgba(${dk ? '255,255,255' : '60,60,55'},.14)`; cx.fillRect(i * COL, y, 2, 1.4); }
      }
    }
    for(const p of parts){
      if(f === 'brasas'){ cx.fillStyle = `rgba(255,${110 + p.heat * 90|0},40,${p.a})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * .8, 0, 6.3); cx.fill();
        cx.fillStyle = `rgba(255,160,60,${p.a * .18})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * 2.4, 0, 6.3); cx.fill(); }
      else if(f === 'hojas'){ cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = `rgba(${70 + (p.s * 25|0)},${150 + (p.s * 20|0)},60,${p.a})`; cx.beginPath(); cx.ellipse(0, 0, p.s * 2, p.s * .9, 0, 0, 6.3); cx.fill(); cx.restore(); }
      else if(f === 'nieve'){ cx.fillStyle = `rgba(${dk ? '240,248,255' : '170,200,235'},${p.a})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * .85, 0, 6.3); cx.fill(); }
      else if(f === 'purpurina'){ cx.fillStyle = `hsla(${p.hue},90%,68%,${p.a})`; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); cx.restore(); }
      else { cx.fillStyle = `rgba(${dk ? '190,190,184' : '120,120,115'},${p.a})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * .8, 0, 6.3); cx.fill(); }
    }
  }
  if(window.ResizeObserver) new ResizeObserver(size).observe(cv.parentElement);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) kick(); });
  return {
    update(n){ nowCount = n; if(!cols) size(); cv.classList.toggle('hidden', !enabled()); if(!enabled()) return;
      const tp = tip(); moundX = tp ? W * .5 + (tp.x - W * .5) * .5 : 0; if(n >= 2 && !reduce) trickleUntil = Date.now() + 5000;
      setTarget(); if(reduce) H.set(T); kick(); },
    burst(){ if(enabled() && !reduce && nowCount >= 2){ tipP = tip(); spawn(18, pileTop(), true); trickleUntil = Date.now() + 5000; kick(); } },
    look(){ cv.classList.toggle('hidden', !enabled()); kick(); updateCoinUi(); },
    size
  };
})();

/* ---------- papelas (monedas) ---------- */
function updateCoinUi(){
  const on = !S.settings.discreet;
  $('coinBtn').classList.toggle('hidden', !on); $('shopTabBtn').classList.toggle('hidden', !on);
  if(!on && tab === 'shop') switchTab('tracker');
  if(tab === 'shop' && $('tab-shop').querySelector('.shopbal b')) $('tab-shop').querySelector('.shopbal b').textContent = S.settings.coins || 0;
  $('coinN').textContent = S.settings.coins || 0;
  document.documentElement.dataset.pal = (S.settings.discreet ? 'mint' : (PALS.find(p => p.id === S.settings.pal) ? S.settings.pal : 'mint'));
}
function addCoins(n){
  S.settings.coins = Math.min(99999, (S.settings.coins || 0) + n); touchSettings(); updateCoinUi();
  const b = $('coinBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
const LS_CD = 'wt-coinday';
function coinsToday(){ try{ const c = JSON.parse(localStorage.getItem(LS_CD) || '{}'); return c.d === todayKey() ? c.n : 0; }catch(e){ return 0; } }
function coinsTodayAdd(){ try{ localStorage.setItem(LS_CD, JSON.stringify({ d: todayKey(), n: coinsToday() + 1 })); }catch(e){} }
const blocked = () => ['veil','dlgVeil'].some(i => $(i).classList.contains('show')) || !$('gate').classList.contains('hidden') || !$('lock').classList.contains('hidden');

function popCoin(){
  if(document.hidden || blocked() || S.settings.discreet || S.settings.plants === false || coinsToday() >= 8 || document.querySelector('.coinpop')) return;
  const left = Math.random() < .5, vh = innerHeight;
  const el = document.createElement('button'); el.className = 'coinpop ' + (left ? 'l' : 'r');
  el.style.top = Math.round(vh * (.28 + Math.random() * .42)) + 'px'; el.setAttribute('aria-label', 'Recoger papela');
  el.innerHTML = '<span class="coin"><img src="img/papela.webp" alt="" draggable="false"></span>';
  document.body.appendChild(el);
  const kill = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 9000);
  el.onclick = () => {
    clearTimeout(kill); el.onclick = null; coinsTodayAdd();
    const a = el.getBoundingClientRect(), b = $('coinBtn').getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = el.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 30}px) scale(1.25)`, opacity: 1, offset: .4 }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: .2 }], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' });
    if(navigator.vibrate) navigator.vibrate(15);
    anim.onfinish = () => { el.remove(); addCoins(1); };
  };
}
(function loopPop(){ setTimeout(() => { popCoin(); loopPop(); }, 30000 + Math.random() * 40000); })();
setTimeout(popCoin, 12000);

function dailyBonus(){
  const s = S.settings, y = key(addDays(today(), -1));
  if(!s.bonusDay){ s.bonusDay = y; touchSettings(); return; }
  if(s.bonusDay >= y) return;
  const c = cnt(y), cap = capFor(y); s.bonusDay = y;
  if(c === 0){ addCoins(5); toast('+5 papelas · ayer sin porros'); }
  else if(c <= cap){ addCoins(2); toast('+2 papelas · ayer dentro del tope'); }
  else touchSettings();
}

/* ---------- CBD shop ---------- */
const sw3 = a => `<span class="swatch">${a.map(c => `<i style="background:${c}"></i>`).join('')}</span>`;
function shopRow(kind, it, list){
  const own = isOwned(list, it.id), cur = (kind === 'pal' ? S.settings.pal : S.settings.fx) === it.id;
  const btn = cur ? '<button class="shopb on" disabled>Puesto</button>'
    : own ? `<button class="shopb" data-eq="${kind}:${it.id}">Poner</button>`
    : `<button class="shopb buy" data-buy="${kind}:${it.id}" ${(S.settings.coins||0) < it.price ? 'disabled' : ''}><span class="coin sm"><img src="img/papela.webp" alt=""></span>${it.price}</button>`;
  return `<div class="shoprow">${sw3(it.sw)}<div class="st"><b>${it.name}</b>${it.desc ? `<small>${it.desc}</small>` : ''}</div>${btn}</div>`;
}
function renderShop(){
  const s = S.settings, box = $('tab-shop');
  box.innerHTML = `
    <section class="card shophead">
      <div class="shopbal"><span class="coin big"><img src="img/papela.webp" alt=""></span><div><b>${s.coins || 0}</b><small class="muted">papelas</small></div></div>
      <p class="muted" style="margin:10px 0 0;font-size:14px">Las papelas salen de vez en cuando por los lados: tócalas para recogerlas. Además, +2 cada día que cierres dentro de tu tope y +5 si no te has fumado ninguno.</p>
    </section>
    <section class="card"><h2>Temas de color</h2>${PALS.map(p => shopRow('pal', p, PALS)).join('')}</section>
    <section class="card"><h2>Animación de la ceniza</h2>${FXS.map(p => shopRow('fx', p, FXS)).join('')}</section>
    <section class="card"><h2>Ajustes</h2>
      ${tg('tPlants','Papelas que aparecen', s.plants !== false, 'Salen por los lados de vez en cuando')}
      ${tg('tAsh','Ceniza en el panel', s.ash !== false, 'La montañita que se acumula con cada porro')}
    </section>`;
  bindTg('tPlants', on => { S.settings.plants = on; touchSettings(); });
  bindTg('tAsh', on => { S.settings.ash = on; touchSettings(); WTfx.update(cnt(key(sel))); });
}
$('tab-shop').addEventListener('click', e => {
  const b = e.target.closest('[data-buy],[data-eq]'); if(!b) return;
  const buy = b.dataset.buy, [kind, id] = (buy || b.dataset.eq).split(':'), list = kind === 'pal' ? PALS : FXS, it = list.find(x => x.id === id); if(!it) return;
  const s = S.settings;
  if(buy){ if((s.coins || 0) < it.price) return; s.coins -= it.price; s.owned = [...new Set([...(s.owned || []), id])]; }
  if(kind === 'pal') s.pal = id; else s.fx = id;
  touchSettings(); applyLook(); updateCoinUi(); WTfx.update(cnt(key(sel))); renderShop();
  $('tab-shop').querySelector('.shopbal b').animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 300 });
  toast(buy ? `${it.name} desbloqueado` : `${it.name} puesto`);
});
$('coinBtn').onclick = () => switchTab('shop');
updateCoinUi(); dailyBonus(); WTfx.update(cnt(key(sel)));
