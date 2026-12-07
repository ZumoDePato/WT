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
  const smokeOn = () => !S.settings.discreet && tab === 'tracker' && !document.hidden;
  let smoke = [], smokeAcc = 0;
  const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })();
  const puffDark = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(puff, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#aaa7a2'; g.fillRect(0, 0, 64, 64); return c; })();
  let smokeT = 0, smokeIn = 0;
  function stepSmoke(t, dt){ smokeT += dt; const on = smokeOn() && tipP; smokeIn = Math.max(0, Math.min(1, smokeIn + (on ? dt / 1.2 : -dt / .6))); if(on) smoke.length = 1; else if(!smokeIn) smoke.length = 0; }
  // humo ilustrado: cintas en S, de borde definido, que ondulan despacio
  const STR = [ { L: 100, amp: 15, f: .042, sp: .28, ph: 0,   w: 15, dx: 2 },
                { L: 72,  amp: 11, f: .05,  sp: .34, ph: 2.3, w: 10, dx: 9 },
                { L: 44,  amp: 7,  f: .07,  sp: .4,  ph: 4.2, w: 6,  dx: -4 } ];
  function drawSmoke(){
    const tp = tipP; if(!tp || !smokeIn) return;
    const dk = dark(), t = smokeT, A = smokeIn;
    const fill = dk ? [205,205,198] : [214,211,206], edge = dk ? [170,170,164] : [186,182,177], hi = dk ? [235,235,230] : [246,244,241];
    for(const st of STR){
      const N = 26, L = st.L * (.92 + .08 * Math.sin(t * .4 + st.ph)), pts = [];
      for(let i = 0; i <= N; i++){
        const k = i / N, y = tp.y - 3 - k * L;
        const x = tp.x + st.dx * k + Math.sin(k * L * st.f - t * st.sp * 2 + st.ph) * st.amp * Math.pow(k, .8) + Math.sin(t * .3 + st.ph) * 3 * k;
        const w = st.w * Math.sin(Math.PI * Math.min(1, k * 1.08)) * (k < .15 ? .45 + k * 3.6 : 1) * (1 - k * .35);
        pts.push([x, y, Math.max(.3, w)]);
      }
      const L1 = [], R1 = [];
      for(let i = 0; i <= N; i++){ const p = pts[i], q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)];
        let nx = -(q[1] - o[1]), ny = q[0] - o[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
        L1.push([p[0] + nx * p[2] / 2, p[1] + ny * p[2] / 2]); R1.push([p[0] - nx * p[2] / 2, p[1] - ny * p[2] / 2]); }
      const g = cx.createLinearGradient(0, tp.y, 0, tp.y - L);
      const al = (dk ? .55 : .95) * A;
      g.addColorStop(0, `rgba(${fill},${al * .55})`); g.addColorStop(.18, `rgba(${fill},${al})`); g.addColorStop(.7, `rgba(${fill},${al * .8})`); g.addColorStop(1, `rgba(${fill},0)`);
      cx.beginPath(); cx.moveTo(L1[0][0], L1[0][1]);
      for(const p of L1) cx.lineTo(p[0], p[1]); for(let i = R1.length - 1; i >= 0; i--) cx.lineTo(R1[i][0], R1[i][1]);
      cx.closePath(); cx.fillStyle = g; cx.fill();
      const ge = cx.createLinearGradient(0, tp.y, 0, tp.y - L); ge.addColorStop(0, `rgba(${edge},${.5 * A})`); ge.addColorStop(1, `rgba(${edge},0)`);
      cx.strokeStyle = ge; cx.lineWidth = 1; cx.lineJoin = 'round'; cx.stroke();
      // brillo interior
      const gh = cx.createLinearGradient(0, tp.y, 0, tp.y - L); gh.addColorStop(0, `rgba(${hi},0)`); gh.addColorStop(.3, `rgba(${hi},${.8 * A})`); gh.addColorStop(1, `rgba(${hi},0)`);
      cx.beginPath(); for(let i = 3; i < N - 2; i++){ const p = pts[i], q = L1[i]; const x = p[0] + (q[0] - p[0]) * .35, y = p[1] + (q[1] - p[1]) * .35; i === 3 ? cx.moveTo(x, y) : cx.lineTo(x, y); }
      cx.strokeStyle = gh; cx.lineWidth = Math.max(1, st.w * .18); cx.lineCap = 'round'; cx.stroke();
    }
  }

  const dark = () => document.documentElement.dataset.theme === 'dark';
  const tgtH = n => n < 2 ? 0 : Math.min(36, 3.5 * (n - 1));

  function setTarget(){
    const th = tgtH(nowCount);
    for(let i = 0; i < cols; i++){
      const u = (i * COL - (moundX || W / 2)) / (W * .5), base = Math.exp(-u * u * 7), jag = .88 + .12 * Math.sin(i * 1.9) * Math.cos(i * .7);
      T[i] = th ? th * (.03 + .97 * base) * jag : 0;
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
      const mxc = moundX || W / 2, g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      let tx = mxc + g() * 22;
      for(let k = 0; k < 6; k++){ const x = mxc + g() * 40, c = Math.max(0, Math.min(cols - 1, Math.round(x / COL))); if(T[c] > H[c] + .5){ tx = x; break; } }
      const x0 = tp ? tp.x + (Math.random() - .5) * 3 : tx, y0 = tp ? tp.y + Math.random() * 4 : pileTop + Math.random() * 24;
      const fall = Math.max(.8, (HH - y0 - 10) / 36), chunk = Math.random() < (chunky ? .3 : .1);
      const p = { x: x0, y: y0, vx: Math.max(-25, Math.min(25, (tx - x0) / fall)) + (Math.random() - .5) * 2, vy: 3 + Math.random() * 9,
        s: chunk ? 2.1 + Math.random() * .8 : .8 + Math.random() * 1.5, a: chunk ? .85 : .45 + Math.random() * .4, chunk, tone: Math.pow(Math.random(), 1.4), ember: f === 'brasas' && Math.random() < .35,
        v: [0,1,2,3,4].map(() => .55 + Math.random() * .75), flip: Math.random() * 6.28, vf: (Math.random() < .5 ? -1 : 1) * (1.6 + Math.random() * 3.4), ph: Math.random() * 6.28, r: Math.random() * 6.28, vr: (Math.random() - .5) * 6, sw: tp ? 1.6 : 3, at: 0 };
      if(!chunk && Math.random() < .3){ p.s = .45 + Math.random() * .4; p.a *= .6; p.dust = true; }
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
  function kick(){ if(!raf && !S.settings.discreet){ last = 0; raf = requestAnimationFrame(loop); } }

  function loop(t){
    raf = 0;
    if(!W || S.settings.discreet){ cx.clearRect(0, 0, cv.width, cv.height); return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    if(!enabled()){ tipP = tip(); stepSmoke(t, dt); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, HH); drawSmoke(); if(tipP && smokeOn() || smoke.length) raf = requestAnimationFrame(loop); return; }
    const def = deficit();
    tipP = tip(); stepSmoke(t, dt);
    const trickle = Date.now() < trickleUntil;
    if(def > .5 || trickle){ spawnAcc -= dt; if(spawnAcc <= 0){ const fill = def > .5; spawn(fill ? 2 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2), pileTop()); spawnAcc = fill ? 1.1 + Math.random() * 2.2 : 2.5 + Math.random() * 3.5; } }
    let eroding = false;
    for(let i = 0; i < cols; i++) if(T[i] > H[i]) H[i] = Math.min(T[i], H[i] + Math.max(.04, (T[i] - H[i]) * .09) * dt * 6 * .25);
    for(let i = 0; i < cols; i++) if(H[i] > T[i] + .05){ H[i] = Math.max(T[i], H[i] - 16 * dt); eroding = true; }
    if(H.length > 2){ const k = Math.min(1, 7 * dt); let prev = H[0]; for(let i = 1; i < cols - 1; i++){ const cur = H[i]; if(cur > .2 || prev > .2) H[i] = cur + ((prev + H[i + 1]) / 2 - cur) * k * .22; prev = cur; } }
    for(let i = parts.length - 1; i >= 0; i--){
      const p = parts[i];
      p.flip += p.vf * dt; const face = Math.abs(Math.cos(p.flip)), vmax = (p.dust ? 12 : 16 + p.s * 10) * (1.25 - face * .45); p.vy += 38 * dt; if(p.vy > vmax) p.vy = vmax;
      p.x += (p.vx + Math.sin(t / 380 + p.ph) * p.sw + Math.sin(p.flip) * (p.dust ? 1.2 : 2.6) * face) * dt; p.at += dt;
      if(p.chunk && p.at > 1.3 + (p.ph % 1) * 1.1){ p.chunk = false; p.s *= .5; p.a *= .7; for(let q = 0; q < 3; q++) parts.push({ ...p, s: .9 + Math.random(), vx: p.vx + (Math.random() - .5) * 4, vy: p.vy * .6, ph: Math.random() * 6.28, chunk: false }); } p.y += p.vy * dt; p.r += p.vr * dt;
      const ci = Math.max(0, Math.min(cols - 1, Math.round(p.x / COL)));
      if(p.y >= HH - H[ci] - 1){
        if(T[ci] > H[ci]) for(let j = ci - 3; j <= ci + 3; j++){
          if(j < 0 || j >= cols || T[j] <= H[j]) continue;
          H[j] = Math.min(T[j], H[j] + (1 - Math.abs(j - ci) / 4) * .35);
        }
        parts.splice(i, 1);
      } else if(p.y > HH + 10 || p.x < -10 || p.x > W + 10) parts.splice(i, 1);
    }
    draw(t);
    if(parts.length || def > .5 || eroding || trickle || (tipP && smokeOn()) || smoke.length) raf = requestAnimationFrame(loop);
  }

  const TEX = {}, PAL = {
    ceniza:    [[14,13,13],[30,28,27],[52,50,48],[84,82,79],[122,120,115],[160,158,152],[198,196,190]],
    brasas:    [[10,8,8],[24,21,20],[40,36,34],[62,56,52],[92,84,78]],
    hojas:     [[28,88,30],[48,125,44],[78,160,58],[110,190,80],[36,104,38]],
    nieve:     [[255,255,255],[234,244,253],[210,229,247],[188,212,238]],
    purpurina: [[150,110,200],[185,150,230],[215,190,245],[120,90,170]]
  };
  const nz = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const lift = (c, dk) => dk && (fxId() === 'ceniza' || fxId() === 'brasas') ? c.map(v => Math.min(255, v * .8 + 48)) : c;
  function tone(f, tn, dk){ const P = PAL[f] || PAL.ceniza, x = tn * (P.length - 1), i = Math.floor(x), k = x - i, a = lift(P[i], dk), b = lift(P[Math.min(P.length - 1, i + 1)], dk); return a.map((v, j) => v + (b[j] - v) * k | 0); }
  function texture(f, dk){
    const key = f + dk; if(TEX[key]) return TEX[key];
    const c = document.createElement('canvas'); c.width = 160; c.height = 80; const g = c.getContext('2d'), P = PAL[f] || PAL.ceniza;
    const mid = lift(P[Math.floor(P.length / 2)], dk); g.fillStyle = `rgb(${mid})`; g.fillRect(0, 0, 160, 80);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for(let i = 0; i < 46; i++){ const t = rnd(), col = lift(P[Math.floor(t * P.length)], dk), x = rnd() * 160, y = rnd() * 80, r = 5 + rnd() * 10;   // manchas grandes: no uniforme
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for(let i = 0; i < 1100; i++){ const col = lift(P[Math.floor(Math.pow(rnd(), 1.3) * P.length)], dk), x = rnd() * 160, y = rnd() * 80, r = .5 + rnd() * 1.7; // granitos
      g.fillStyle = `rgba(${col},${.55 + rnd() * .45})`; g.beginPath(); g.moveTo(x + r, y); for(let k = 1; k < 5; k++){ const an = k * 1.257, rr = r * (.55 + rnd() * .8); g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); }
    if(f === 'brasas') for(let i = 0; i < 16; i++){ g.fillStyle = `rgba(255,${100 + rnd() * 80|0},30,${.5 + rnd() * .4})`; g.fillRect(rnd() * 160, rnd() * 80, 1.6, 1.6); }
    if(f === 'purpurina') for(let i = 0; i < 40; i++){ g.fillStyle = `hsla(${rnd() * 360},90%,72%,.9)`; g.fillRect(rnd() * 160, rnd() * 80, 1.5, 1.5); }
    return (TEX[key] = cx.createPattern(c, 'repeat'));
  }
  function flake(p, col, a){
    const c = Math.cos(p.flip), sh = c < 0 ? .72 : 1;
    cx.fillStyle = `rgba(${col.map(v => v * sh | 0)},${a})`;
    if(p.s < 1.1){ cx.beginPath(); cx.arc(p.x, p.y, p.s * .6, 0, 6.3); cx.fill(); return; }
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(Math.max(.18, Math.abs(c)), 1); cx.beginPath();
    for(let k = 0; k < 5; k++){ const an = k * 1.2566, r = p.s * p.v[k]; k ? cx.lineTo(Math.cos(an) * r * 1.1, Math.sin(an) * r * .8) : cx.moveTo(Math.cos(an) * r * 1.1, Math.sin(an) * r * .8); }
    cx.closePath(); cx.fill(); cx.restore();
  }
  function draw(t){
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, HH);
    const f = fxId(), dk = dark();
    let any = false; for(let i = 0; i < cols; i++) if(H[i] > .3){ any = true; break; }
    if(any){
      const mx = Math.max(...H), y = i => HH - H[i] - (H[i] > .3 ? nz(i) * 1.1 : 0);
      cx.save(); cx.beginPath(); cx.moveTo(0, HH);
      for(let i = 0; i < cols; i++) cx.lineTo(i * COL, y(i));
      cx.lineTo(W, HH); cx.closePath(); cx.clip();
      cx.globalAlpha = .88; cx.fillStyle = texture(f, dk); cx.fillRect(0, HH - mx - 3, W, mx + 3); cx.globalAlpha = 1;
      const sh = cx.createLinearGradient(0, HH - mx, 0, HH);            // profundidad: más oscuro abajo, algo de luz arriba
      sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.35, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.34)');
      cx.fillStyle = sh; cx.fillRect(0, HH - mx - 3, W, mx + 3);
      cx.restore();
      // granos sueltos en la cresta
      for(let i = 1; i < cols; i++){
        const h = H[i]; if(h < 1.5) continue; const r = nz(i + 3);
        if(r > .55){ const col = tone(f, nz(i + 9), dk); cx.fillStyle = `rgba(${col},${.5 + r * .4})`; cx.fillRect(i * COL + nz(i + 5) * 3, y(i) - nz(i + 1) * 2.2, .9 + nz(i + 7) * 1.4, .8 + nz(i + 2)); }
        if(f === 'brasas'){ const fl = .5 + .5 * Math.sin(t / 300 + i * 1.7); if(fl > .72 && nz(i) > .5){ cx.fillStyle = `rgba(255,${120 + fl * 60|0},40,${fl * .8})`; cx.fillRect(i * COL, y(i), 1.8, 1.8); } }
        else if(f === 'purpurina'){ const fl = Math.sin(t / 260 + i * 2); if(fl > .75 && nz(i) > .4){ cx.fillStyle = `hsla(${(i * 37 + t / 20) % 360},90%,70%,${fl})`; cx.fillRect(i * COL, y(i), 1.8, 1.8); } }
      }
    }
    drawSmoke();
    for(const p of parts){
      const fade = Math.min(1, p.at / .12), a = p.a * fade;
      if(f === 'brasas' && p.ember){ cx.fillStyle = `rgba(255,${110 + p.heat * 90|0},40,${a})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * .8, 0, 6.3); cx.fill();
        cx.fillStyle = `rgba(255,160,60,${a * .18})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * 2.4, 0, 6.3); cx.fill(); }
      else if(f === 'brasas' || f === 'ceniza') flake(p, tone(f, p.tone, dk), a);
      else if(f === 'hojas'){ cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = `rgba(${tone(f, p.tone, dk)},${a})`; cx.beginPath(); cx.ellipse(0, 0, p.s * 2, p.s * .9, 0, 0, 6.3); cx.fill(); cx.restore(); }
      else if(f === 'nieve'){ cx.fillStyle = `rgba(${dk ? '240,248,255' : '170,200,235'},${a})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * .85, 0, 6.3); cx.fill(); }
      else { cx.fillStyle = `hsla(${p.hue},90%,68%,${a})`; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); cx.restore(); }
    }
  }
  if(window.ResizeObserver) new ResizeObserver(size).observe(cv.parentElement);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) kick(); });
  return {
    update(n){ nowCount = n; if(!cols) size(); cv.classList.toggle('hidden', !!S.settings.discreet); if(!enabled()){ for(let i = 0; i < cols; i++){ H[i] = 0; T[i] = 0; } parts = []; kick(); return; }
      const tp = tip(); moundX = tp ? Math.max(W * .22, Math.min(W * .74, tp.x)) : 0; if(n >= 2 && !reduce) trickleUntil = Date.now() + 14000;
      setTarget(); if(reduce) H.set(T); kick(); },
    burst(){ if(enabled() && !reduce && nowCount >= 2){ tipP = tip(); spawn(5, pileTop(), true); trickleUntil = Date.now() + 14000; spawnAcc = 1.2; kick(); } },
    look(){ cv.classList.toggle('hidden', !!S.settings.discreet); kick(); updateCoinUi(); },
    kick,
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
  if(c <= cap){ addCoins(2); toast('+2 papelas · ayer dentro del tope'); }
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
      <p class="muted" style="margin:10px 0 0;font-size:14px">Las papelas salen de vez en cuando por los lados: tócalas para recogerlas. Además, +2 cada día que cierres dentro de tu tope.</p>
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
