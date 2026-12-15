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
  let smokeT = 0, smokeIn = 0, tipLast = null, tipSeen = 0;
  const trackTip = () => { const m = tip(), n = performance.now(); if(m){ tipLast = m; tipSeen = n; return m; } return tipLast && n - tipSeen < 450 ? tipLast : (tipLast = null); };
  function stepSmoke(t, dt){ smokeT += dt; const on = smokeOn() && tipP; smokeIn = Math.max(0, Math.min(1, smokeIn + (on ? dt / 1.2 : -dt / .6))); if(on) smoke.length = 1; else if(!smokeIn) smoke.length = 0; }
  // humo realista: hilo fino que sube recto, se vuelve turbulento, se abre y se desvanece
  const STR = [ { L: 110, amp: 6,   f: .045, sp: .22, ph: 0,   w: 1.7, a: 1,   dx: 0 },
                { L: 92,  amp: 5,   f: .055, sp: .26, ph: 2.4, w: 1.4, a: .8,  dx: 1.5 },
                { L: 78,  amp: 4.5, f: .065, sp: .3,  ph: 4.4, w: 1.2, a: .7,  dx: -1.5 },
                { L: 55,  amp: 3.5, f: .08,  sp: .34, ph: 1.2, w: 1,   a: .5,  dx: 1 } ];
  function drawSmoke(){
    const tp = tipP; if(!tp || !smokeIn) return;
    const dk = dark(), t = smokeT, A = smokeIn, col = dk ? '232,236,232' : '176,180,184';
    cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
    const hz = cx.createRadialGradient(tp.x, tp.y - 2, 0, tp.x, tp.y - 2, 13);
    hz.addColorStop(0, `rgba(${col},${(dk ? .16 : .22) * A})`); hz.addColorStop(1, `rgba(${col},0)`);
    cx.fillStyle = hz; cx.fillRect(tp.x - 14, tp.y - 16, 28, 28);
    // brasa viva: resplandor que parpadea, el humo nace de aquí
    const fl = .8 + .2 * Math.sin(t * 7.3 + Math.sin(t * 2.9) * 2) + .08 * Math.sin(t * 17);
    cx.globalCompositeOperation = 'lighter';
    const eg = cx.createRadialGradient(tp.x, tp.y, 0, tp.x, tp.y, 12);
    eg.addColorStop(0, `rgba(255,170,70,${.42 * A * fl})`); eg.addColorStop(.35, `rgba(255,110,30,${.2 * A * fl})`); eg.addColorStop(1, 'rgba(255,90,20,0)');
    cx.fillStyle = eg; cx.fillRect(tp.x - 13, tp.y - 13, 26, 26);
    cx.globalCompositeOperation = 'source-over';
    for(const st of STR){
      const N = 36, L = st.L * (.9 + .1 * Math.sin(t * .23 + st.ph)), P = [];
      for(let i = 0; i <= N; i++){
        const k = i / N, turb = Math.max(0, k - .1) / .9;      // abajo casi recto, arriba turbulento
        const x = tp.x + st.dx * k * k
          + Math.sin(k * L * st.f - t * st.sp * 2 + st.ph) * st.amp * turb
          + Math.sin(k * L * st.f * 2.7 - t * st.sp * 3.1 + st.ph * 1.7) * st.amp * .35 * turb * turb
          + Math.sin(t * .17 + st.ph) * 1.5 * k;
        P.push([x, tp.y + 1 - k * L, k]);
      }
      const path = () => { cx.beginPath(); cx.moveTo(P[0][0], P[0][1]); for(let i = 1; i < N; i++){ const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; cx.quadraticCurveTo(P[i][0], P[i][1], mx, my); } };
      const y0 = tp.y, y1 = tp.y - L, k = A * st.a * (dk ? .8 : 1.35);
      // capas: halo ancho difuso (más arriba), cuerpo medio, hilo fino (más abajo)
      for(const [w, al, a0, blur] of [[st.w * 14, .04, .35, 14], [st.w * 5, .085, .7, 5], [st.w, .26, .9, 1.2]]){
        const g = cx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, `rgba(${col},${al * k * a0 * .3})`); g.addColorStop(.12, `rgba(${col},${al * k})`); g.addColorStop(.55, `rgba(${col},${al * k * .75})`); g.addColorStop(1, `rgba(${col},0)`);
        cx.shadowColor = `rgba(${col},${al * k})`; cx.shadowBlur = blur; cx.strokeStyle = g; cx.lineWidth = w; path(); cx.stroke();
      }
    }
    // volutas pequeñas pegadas a la brasa: el humo nace de ahí
    for(let i = 0; i < 3; i++){
      const ph = (t * .35 + i / 3) % 1, px = tp.x + Math.sin(t * .9 + i * 2.1) * 2.5 * ph, py = tp.y - 3 - ph * 22, r = 5 + ph * 9, a = Math.sin(Math.PI * Math.min(1, ph * 1.15)) * (dk ? .28 : .34) * A;
      cx.globalAlpha = Math.max(0, a); cx.drawImage(dk ? puff : puffDark, px - r, py - r, r * 2, r * 2);
    }
    cx.globalAlpha = 1;
    cx.restore();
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
    const op = im.offsetParent, w = im.offsetWidth, h = im.offsetHeight; if(!op || !w || !h) return null;
    // medidas de layout (sin el balanceo), y luego se aplica a mano el giro del "sway" alrededor de su origen
    const o = op.getBoundingClientRect(), hr = cv.parentElement.getBoundingClientRect();
    const bl = o.left - op.scrollLeft + im.offsetLeft - hr.left, bt = o.top - op.scrollTop + im.offsetTop - hr.top;
    let th = 0; const m = getComputedStyle(im).transform; if(m && m !== 'none'){ const v = m.match(/matrix\(([^)]+)\)/); if(v){ const q = v[1].split(',').map(Number); th = Math.atan2(q[1], q[0]); } }
    const ct = /cig-/.test(im.getAttribute('src') || ''), ox = w * .2, oy = h * .8, dx = w * (ct ? .9006 : .83) - ox, dy = h * (ct ? .2032 : .575) - oy, c = Math.cos(th), sn = Math.sin(th);
    return { x: bl + ox + dx * c - dy * sn, y: bt + oy + dx * sn + dy * c };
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
    if(!enabled()){ tipP = trackTip(); stepSmoke(t, dt); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, HH); drawSmoke(); if(tipP && smokeOn() || smoke.length) raf = requestAnimationFrame(loop); return; }
    const def = deficit();
    tipP = trackTip(); stepSmoke(t, dt);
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
  if(document.documentElement.dataset.pal === 'mint') document.documentElement.dataset.pal = MODE() === 'weed' || S.settings.discreet ? 'mint' : MODE();
}
/* papelas: cada dispositivo apunta lo ganado y lo gastado; el saldo es la suma de todos (se sincroniza sin perder nada) */
function ensureCw(){
  const st = S.settings; if(st.cw && st.cw[DEV]) return;
  st.cw = { ...(st.cw || {}), [DEV]: [Object.keys(st.cw || {}).length ? 0 : (st.coins || 0), 0] }; calcCoins(); touchSettings();
}
function calcCoins(){ const st = S.settings; st.coins = Math.max(0, Math.min(99999, Object.values(st.cw || {}).reduce((t, v) => t + v[0] - v[1], 0))); }
function coinsMove(n, i){ ensureCw(); S.settings.cw[DEV][i] += n; calcCoins(); }
const coinsGain = n => coinsMove(n, 0), coinsSpend = n => coinsMove(n, 1);
function addCoins(n){
  coinsGain(n); touchSettings(); updateCoinUi();
  const b = $('coinBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
const LS_CD = 'wt-coinday';
function coinsToday(){ try{ const c = JSON.parse(localStorage.getItem(LS_CD) || '{}'); return c.d === todayKey() ? c.n : 0; }catch(e){ return 0; } }
function coinsTodayAdd(){ try{ localStorage.setItem(LS_CD, JSON.stringify({ d: todayKey(), n: coinsToday() + 1 })); }catch(e){} }
const blocked = () => ['veil','dlgVeil'].some(i => $(i).classList.contains('show')) || !$('gate').classList.contains('hidden') || !$('lock').classList.contains('hidden');

function popCoin(){
  if(document.hidden || blocked() || S.settings.discreet || S.settings.plants === false || coinsToday() >= 25 || document.querySelector('.coinpop')) return;
  const left = Math.random() < .5, vh = innerHeight;
  const el = document.createElement('button'); el.className = 'coinpop ' + (left ? 'l' : 'r');
  el.style.top = Math.round(vh * (.28 + Math.random() * .42)) + 'px'; el.setAttribute('aria-label', 'Recoger papela');
  el.innerHTML = '<span class="coin"><img src="img/papela-v2.webp" alt="" draggable="false"></span>';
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
(function loopPop(){ setTimeout(() => { popCoin(); loopPop(); }, 10000 + Math.random() * 15000); })();
setTimeout(popCoin, 5000);

function dailyBonus(){
  const s = S.settings, y = key(addDays(today(), -1));
  if(!s.bonusDay){ s.bonusDay = y; touchSettings(); return; }
  if(s.bonusDay >= y) return;
  const c = cnt(y), cap = capFor(y); s.bonusDay = y;
  if(dayLvl(y) !== 'over'){ addCoins(2); toast('+2 papelas · ayer dentro del tope'); }
  else touchSettings();
}

/* ---------- coleccionables y animaciones ---------- */
const PACK = 6;
const REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const _ml = {}, miniLeaf = h => _ml[h] || (_ml[h] = cepaLeaf(h, 'c', true).replace('<svg ', `<svg style="color:hsl(${h} 62% 46%)" `));
function rain(box, hues, n){
  if(REDUCE) return;
  for(let i = 0; i < Math.min(n || 16, 26); i++){
    const d = document.createElement('span'); d.className = 'lrain';
    d.style.cssText = `left:${Math.random() * 100}%;--s:${22 + Math.random() * 26}px;--d:${2.4 + Math.random() * 2.2}s;--dl:${Math.random() * 1.1}s;--dr:${(Math.random() - .5) * 160}px;--sp:${2 + Math.random() * 3}s`;
    d.innerHTML = miniLeaf(hues[i % hues.length]); box.appendChild(d);
  }
}
function fxOverlay(html, ms, onClose){
  const ov = document.createElement('div'); ov.className = 'fxov'; ov.innerHTML = html; document.body.appendChild(ov);
  let done = false; const close = () => { if(done) return; done = true; ov.classList.add('out'); setTimeout(() => { ov.remove(); onClose && onClose(); }, 300); };
  ov.addEventListener('click', () => { if(ov.dataset.ready !== '0') close(); }); if(ms) setTimeout(close, ms);
  return { ov, close };
}
function flyCoins(r, n){
  if(REDUCE) return; const t = $('coinBtn').getBoundingClientRect(); if(!t.width) return;
  for(let i = 0; i < n; i++){
    const c = document.createElement('div'); c.className = 'flycoin'; c.innerHTML = '<img src="img/papela-v2.webp" alt="">'; document.body.appendChild(c);
    const x0 = r.left + r.width / 2 - 17, y0 = r.top + r.height / 2 - 13, x1 = t.left + t.width / 2 - 17, y1 = t.top + t.height / 2 - 13;
    const mx = (x0 + x1) / 2 + (Math.random() - .5) * 120, my = Math.min(y0, y1) - 60 - Math.random() * 80;
    c.animate([{ transform:`translate(${x0}px,${y0}px) scale(.6) rotate(0deg)`, opacity:1 }, { transform:`translate(${mx}px,${my}px) scale(1.1) rotate(180deg)`, offset:.45 }, { transform:`translate(${x1}px,${y1}px) scale(.5) rotate(360deg)`, opacity:.9 }],
      { duration: 900 + Math.random() * 300, delay: i * 70, easing:'cubic-bezier(.4,.1,.5,1)', fill:'both' })
      .onfinish = () => { c.remove(); if(i === n - 1) $('coinBtn').animate([{ transform:'scale(1.25)' }, { transform:'scale(1)' }], { duration: 300 }); };
  }
}
function celebrate(it, rect){
  const sw = it.sw.map(c => `<i style="background:${c}"></i>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const { ov } = fxOverlay(`<div class="glow"></div><div class="unl">${sw}</div><h3>${it.name}</h3><p>¡Desbloqueado y puesto!</p><p class="tap">Toca para seguir</p>`, 3000);
    try{ navigator.vibrate && navigator.vibrate(30); }catch(e){}
    setTimeout(() => { rain(ov, [100, 130, 150, 80, 50], 14); flyCoins(rect, Math.min(6, 3 + Math.round(it.price / 8))); }, 220);
  }));
}
function openPack(rect){
  const s = S.settings; if((s.coins || 0) < PACK) return;
  coinsSpend(PACK);
  const r = rollRarity(), pool = STRAINS.filter(x => x.r === r), it = pool[Math.floor(Math.random() * pool.length)];
  const dup = (s.owned || []).includes(it.id), fund = RFUND[it.r];
  if(dup) coinsGain(fund); else s.owned = [...new Set([...(s.owned || []), it.id])];
  touchSettings(); updateCoinUi();
  const pg = { c:'transparent', r:'rgba(80,150,255,.8)', e:'rgba(170,110,255,.9)', l:'rgba(255,210,70,.95)' }[it.r], wait = REDUCE ? 0 : { c:1000, r:1100, e:1500, l:1900 }[it.r];
  const { ov } = fxOverlay(`<div class="pack" style="--pg:${pg}">${cepaLeaf(110, 'e')}<span>WT</span></div>`, 0, () => renderShop()); ov.dataset.ready = '0';
  const pk = ov.querySelector('.pack');
  setTimeout(() => { pk.classList.add('go'); setTimeout(() => {
    const title = dup ? '¡Repetida!' : { c:'¡Cepa nueva!', r:'¡Cepa rara!', e:'¡Cepa ÉPICA!', l:'¡LEGENDARIA!' }[it.r];
    ov.innerHTML = `${it.r === 'e' || it.r === 'l' ? '<div class="flash"></div>' : ''}<div class="glow gr-${it.r}"></div><div class="revc">${cardHtml(it, true)}</div><h3>${title}</h3><p>${dup ? `Ya la tenías: te devolvemos ${fund} papelas` : `${it.n} · ${RAR[it.r]}`}</p><p class="tap">Toca para seguir</p>`;
    ov.dataset.ready = '1'; const hues = { c:[it.h, it.h + 20, 50, 110], r:[210, 200, 190, it.h], e:[280, 300, 260, it.h], l:[45, 50, 40, 55, it.h] }[it.r];
    setTimeout(() => rain(ov, hues, { c:14, r:18, e:22, l:26 }[it.r]), 120);
    try{ navigator.vibrate && navigator.vibrate(it.r === 'l' ? [40, 40, 90] : it.r === 'e' ? [30, 30, 50] : 30); }catch(e){}
  }, REDUCE ? 0 : 330); }, wait);
}
window.plusFx = function(){
  if(REDUCE) return; const b = $('plus'); if(!b) return; const r = b.getBoundingClientRect(); if(!r.width) return;
  const ring = document.createElement('div'); ring.className = 'ringfx'; ring.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.appendChild(ring);
  ring.animate([{ transform:'scale(1)', opacity:.8 }, { transform:'scale(1.9)', opacity:0 }], { duration: 520, easing:'ease-out' }).onfinish = () => ring.remove();
  const t = document.createElement('div'); t.className = 'plusfx'; t.innerHTML = miniLeaf(105) + '+1'; t.style.left = (r.left + r.width / 2 - 34) + 'px'; t.style.top = (r.top - 8) + 'px'; document.body.appendChild(t);
  t.animate([{ transform:'translateY(0) scale(.6)', opacity:0 }, { transform:'translateY(-30px) scale(1.15)', opacity:1, offset:.25 }, { transform:'translateY(-96px) scale(1)', opacity:0 }], { duration: 850, easing:'ease-out' }).onfinish = () => t.remove();
  for(let i = 0; i < 5; i++){
    const l = document.createElement('div'); l.className = 'plusfx'; l.innerHTML = miniLeaf(90 + i * 14); l.firstChild.style.cssText = 'width:18px;height:18px'; l.style.left = (r.left + r.width / 2 - 9) + 'px'; l.style.top = (r.top + r.height / 2 - 9) + 'px'; document.body.appendChild(l);
    const a = -Math.PI / 2 + (i - 2) * .55, d = 70 + Math.random() * 40;
    l.animate([{ transform:'translate(0,0) rotate(0)', opacity:1 }, { transform:`translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${(i - 2) * 140}deg)`, opacity:0 }], { duration: 650 + i * 40, easing:'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => l.remove();
  }
};

/* ---------- CBD shop ---------- */
const sw3 = a => `<span class="swatch">${a.map(c => `<i style="background:${c}"></i>`).join('')}</span>`;
function shopRow(kind, it, list){
  const own = isOwned(list, it.id), cur = (kind === 'pal' ? S.settings.pal : S.settings.fx) === it.id;
  const btn = cur ? '<button class="shopb on" disabled>Puesto</button>'
    : own ? `<button class="shopb" data-eq="${kind}:${it.id}">Poner</button>`
    : `<button class="shopb buy" data-buy="${kind}:${it.id}" ${(S.settings.coins||0) < it.price ? 'disabled' : ''}><span class="coin sm"><img src="img/papela-v2.webp" alt=""></span>${it.price}</button>`;
  return `<div class="shoprow">${sw3(it.sw)}<div class="st"><b>${it.name}</b>${it.desc ? `<small>${it.desc}</small>` : ''}</div>${btn}</div>`;
}
function renderShop(){
  const s = S.settings, box = $('tab-shop');
  box.innerHTML = `
    <section class="card shophead">
      <div class="shopbal"><span class="coin big"><img src="img/papela-v2.webp" alt=""></span><div><b>${s.coins || 0}</b><small class="muted">papelas</small></div></div>
      <p class="muted" style="margin:10px 0 0;font-size:14px">Las papelas salen de vez en cuando por los lados: tócalas para recogerlas. Además, +2 cada día que cierres dentro de tu tope.</p>
    </section>
    <section class="card"><h2>Temas de color</h2>${PALS.map(p => shopRow('pal', p, PALS)).join('')}</section>
    <section class="card"><h2>Animación de la ceniza</h2>${FXS.map(p => shopRow('fx', p, FXS)).join('')}</section>
    <section class="card"><div class="colhead"><h2>Colección de cepas</h2><span>${STRAINS.filter(x => (s.owned || []).includes(x.id)).length}/${STRAINS.length}</span></div>
      <div class="cgrid">${STRAINS.map(x => (s.owned || []).includes(x.id) ? cardHtml(x) : lockHtml(x)).join('')}</div>
      <button class="packbtn" data-pack="1" ${(s.coins || 0) < PACK ? 'disabled' : ''}>Abrir sobre <span class="coin sm"><img src="img/papela-v2.webp" alt=""></span>${PACK}</button>
      <div class="odds">${['c', 'r', 'e', 'l'].map(k => `<span class="od od-${k}"><b>${RODDS[k]}%</b>${RAR[k]}<small>${STRAINS.filter(x => x.r === k && (s.owned || []).includes(x.id)).length}/${STRAINS.filter(x => x.r === k).length}</small></span>`).join('')}</div>
      <p class="muted" style="margin:8px 4px 0;font-size:13px">Cada sobre trae una cepa al azar. Cuanto más rara, menos probable. Si te sale repetida, te devolvemos papelas según su rareza.</p>
    </section>
    <section class="card"><h2>Ajustes</h2>
      ${tg('tPlants','Papelas que aparecen', s.plants !== false, 'Salen por los lados de vez en cuando')}
      ${tg('tAsh','Ceniza en el panel', s.ash !== false, 'La montañita que se acumula con cada porro')}
    </section>`;
  bindTg('tPlants', on => { S.settings.plants = on; touchSettings(); });
  bindTg('tAsh', on => { S.settings.ash = on; touchSettings(); WTfx.update(cnt(key(sel))); });
}
$('tab-shop').addEventListener('click', e => {
  const b = e.target.closest('[data-buy],[data-eq]'); if(!b) return;
  const rect = b.getBoundingClientRect(), buy = b.dataset.buy, [kind, id] = (buy || b.dataset.eq).split(':'), list = kind === 'pal' ? PALS : FXS, it = list.find(x => x.id === id); if(!it) return;
  const s = S.settings;
  if(buy){ if((s.coins || 0) < it.price) return; coinsSpend(it.price); s.owned = [...new Set([...(s.owned || []), id])]; }
  if(kind === 'pal') s.pal = id; else s.fx = id;
  touchSettings(); applyLook(); updateCoinUi(); WTfx.update(cnt(key(sel))); renderShop();
  $('tab-shop').querySelector('.shopbal b').animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 300 });
  if(buy) celebrate(it, rect); else toast(`${it.name} puesto`);
});
$('tab-shop').addEventListener('click', e => { const b = e.target.closest('[data-pack]'); if(b && !b.disabled) openPack(b.getBoundingClientRect()); });
$('coinBtn').onclick = () => switchTab('shop');
ensureCw(); updateCoinUi(); dailyBonus(); WTfx.update(cnt(key(sel)));

/* ---------- STOCK: plaquita con cortes ---------- */
const SLABS = {
  hash:  { n:'Hachís',    c1:'#7a5530', c2:'#35251a', edge:'#1d140b', gr:'#120c06', sh:'#ffe9bf', shape:'round', r:11, nf:.55 },
  dry:   { n:'Dry',       c1:'#cbb868', c2:'#8f8140', edge:'#695d2a', gr:'#4f4520', sh:'#fff8cf', shape:'lump',  r:0,  nf:1.1 },
  choco: { n:'Chocolate', c1:'#85512f', c2:'#4b2a17', edge:'#2e1a0e', gr:'#25140a', sh:'#ffd9b8', shape:'round', r:6,  nf:.22 },
  maria: { n:'Marihuana', c1:'#86b84c', c2:'#2d5a20', edge:'#173512', gr:'#0e2409', sh:'#e6ffc4', shape:'lump', r:0, nf:.75, no:.5, pist:1, img:'img/bud.webp', msk:'img/bud-a.png', ar:.2896 },
  polen: { n:'Polen',     c1:'#dcba5e', c2:'#a98a38', edge:'#7c6527', gr:'#5f4c1d', sh:'#fff6c4', shape:'round', r:17, nf:1.7, no:.28 }
};
function slabKind(){
  const k = S.settings.slab; if(SLABS[k]) return k;
  const lb = [...S.buys].filter(b => kindOf(b) !== 'piti').sort((a, b) => b.date.localeCompare(a.date))[0];
  return lb && SLABS[lb.type] ? lb.type : 'hash';
}
function slabPath(kd, x1, x2, y1, y2){
  const m = SLABS[kd];
  if(m.shape === 'round'){ const r = m.r; return `M${x1+r},${y1}H${x2-r}Q${x2},${y1} ${x2},${y1+r}V${y2-r}Q${x2},${y2} ${x2-r},${y2}H${x1+r}Q${x1},${y2} ${x1},${y2-r}V${y1+r}Q${x1},${y1} ${x1+r},${y1}Z`; }
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, P = [], N = 12;
  for(let i = 0; i <= N; i++) P.push([x1 + 6 + (x2 - x1 - 12) * i / N, y1 + 3 + rnd() * 11]);
  P.push([x2 + 3, (y1 + y2) / 2 + rnd() * 6 - 3]);
  for(let i = N; i >= 0; i--) P.push([x1 + 6 + (x2 - x1 - 12) * i / N, y2 - 3 - rnd() * 11]);
  P.push([x1 - 3, (y1 + y2) / 2 + rnd() * 6 - 3]);
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = P.length; let d = 'M' + mid(P[n - 1], P[0]).join(',');
  for(let i = 0; i < n; i++){ const q = mid(P[i], P[(i + 1) % n]); d += `Q${P[i].join(',')} ${q.join(',')}`; }
  return d + 'Z';
}
function budSvg(m, frac, unitFrac, still){
  const X1 = 20, W = 300, h = W * m.ar, y = 97 - h / 2, x0 = X1 + W * Math.min(1, Math.max(0, frac)), cut = frac > .0005, gone = frac >= .999;
  let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  let ticks = ''; const gp = unitFrac * W;
  for(let x = X1 + gp; x < X1 + W - 1; x += gp){ const on = x > x0 + 1; ticks += `<line x1="${x.toFixed(1)}" y1="${(y + h + 5).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + h + 13).toFixed(1)}" stroke="#fff2cf" stroke-opacity="${on ? .8 : .3}" stroke-width="${on ? 2 : 1.4}"/>`; }
  let crumbs = ''; if(cut && !gone && !still) for(let i = 0; i < 9; i++) crumbs += `<circle class="crumb" style="animation-delay:${(i * .09 + .5).toFixed(2)}s" cx="${(x0 + rnd() * 20 - 4).toFixed(1)}" cy="${(y + h + 16 + rnd() * 10).toFixed(1)}" r="${(1 + rnd() * 1.8).toFixed(1)}" fill="#7cae48"/>`;
  const knife = cut && !gone ? `<g class="${still ? '' : 'knife'}" style="transform-origin:${x0}px 52px"><polygon points="${x0-5},22 ${x0+4},22 ${x0+4},52 ${x0-1},60 ${x0-5},52" fill="#dfe3e6" stroke="#8b9399" stroke-width="1.2"/><rect x="${x0-6}" y="2" width="12" height="22" rx="4" fill="#3b2a1d" stroke="#1d140b" stroke-width="1.2"/><circle cx="${x0}" cy="8" r="1.6" fill="#c9a15b"/><circle cx="${x0}" cy="18" r="1.6" fill="#c9a15b"/></g>` : '';
  const im = (op, extra) => `<image href="${m.img}" x="${X1}" y="${y.toFixed(1)}" width="${W}" height="${h.toFixed(1)}" preserveAspectRatio="none" ${op ? 'opacity="' + op + '"' : ''} ${extra || ''}/>`;
  return `<svg class="slab" viewBox="0 0 340 186" role="img" aria-label="Cogollo de marihuana">
  <defs>
    <filter id="skGh"><feColorMatrix type="saturate" values="0"/></filter>
    <linearGradient id="skCf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e7f2a8" stop-opacity=".95"/><stop offset=".12" stop-color="#5d7a22" stop-opacity=".9"/><stop offset="1" stop-color="#1c2a0b" stop-opacity="0"/></linearGradient>
    <mask id="skMk" maskUnits="userSpaceOnUse" x="${X1}" y="${y.toFixed(1)}" width="${W}" height="${h.toFixed(1)}"><image href="${m.msk}" x="${X1}" y="${y.toFixed(1)}" width="${W}" height="${h.toFixed(1)}" preserveAspectRatio="none"/></mask>
    <clipPath id="skCr"><rect x="${x0.toFixed(1)}" y="0" width="${(345 - x0).toFixed(1)}" height="186"/></clipPath>
    <clipPath id="skCg"><rect x="0" y="0" width="${x0.toFixed(1)}" height="186"/></clipPath>
  </defs>
  <ellipse cx="170" cy="${(y + h + 16).toFixed(1)}" rx="150" ry="8" fill="#000" opacity=".28"/>
  ${cut ? `<g clip-path="url(#skCg)" filter="url(#skGh)">${im(.2)}</g>` : ''}
  ${gone ? '' : `<g clip-path="url(#skCr)">${im()}${cut ? `<g mask="url(#skMk)"><rect x="${x0.toFixed(1)}" y="${(y - 4).toFixed(1)}" width="14" height="${(h + 8).toFixed(1)}" fill="url(#skCf)"/></g>` : ''}</g>`}
  ${ticks}${crumbs}${knife}
</svg>`;
}
function slabSvg(kd, frac, unitFrac, still){
  if(SLABS[kd].img) return budSvg(SLABS[kd], frac, unitFrac, still);
  const m = SLABS[kd], X1 = 20, X2 = 320, Y1 = 48, Y2 = 146, W = X2 - X1, x0 = X1 + W * Math.min(1, Math.max(0, frac));
  const body = slabPath(kd, X1, X2, Y1, Y2), cut = frac > 0.0005, gone = frac >= 0.999;
  const jag = []; for(let j = 0; j <= 10; j++) jag.push([x0 + (j % 2 ? 2.6 : -2.6) * (j % 3 === 0 ? 1.4 : 1), 30 + j * 13]);
  const remClip = cut ? `<polygon points="${jag.map(p => p.join(',')).join(' ')} 345,160 345,30"/>` : '<rect x="0" y="0" width="340" height="190"/>';
  const ghClip = cut ? `<polygon points="0,30 ${jag.map(p => p.join(',')).join(' ')} 0,160"/>` : '';
  let grooves = ''; const gp = unitFrac * W;
  for(let x = X1 + gp; x < X2 - 1; x += gp){
    const on = x > x0 + 1;
    grooves += on ? `<line x1="${x.toFixed(1)}" y1="${Y1}" x2="${x.toFixed(1)}" y2="${Y2 + 6}" stroke="${m.gr}" stroke-opacity=".75" stroke-width="2"/><line x1="${(x + 1.7).toFixed(1)}" y1="${Y1}" x2="${(x + 1.7).toFixed(1)}" y2="${Y2 + 6}" stroke="${m.sh}" stroke-opacity=".22" stroke-width="1"/>`
               : `<line x1="${x.toFixed(1)}" y1="${Y1}" x2="${x.toFixed(1)}" y2="${Y2 + 6}" stroke="${m.sh}" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  }
  let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  let crumbs = ''; if(cut && !gone && !still) for(let i = 0; i < 9; i++) crumbs += `<circle class="crumb" style="animation-delay:${(i * .09 + .5).toFixed(2)}s" cx="${(x0 + rnd() * 18 - 4).toFixed(1)}" cy="${(Y2 + 10 + rnd() * 10).toFixed(1)}" r="${(1 + rnd() * 1.8).toFixed(1)}" fill="${m.c1}"/>`;
  const knife = cut && !gone ? `<g class="${still ? '' : 'knife'}" style="transform-origin:${x0}px 52px"><polygon points="${x0-5},22 ${x0+4},22 ${x0+4},52 ${x0-1},60 ${x0-5},52" fill="#dfe3e6" stroke="#8b9399" stroke-width="1.2"/><rect x="${x0-6}" y="2" width="12" height="22" rx="4" fill="#3b2a1d" stroke="#1d140b" stroke-width="1.2"/><circle cx="${x0}" cy="8" r="1.6" fill="#c9a15b"/><circle cx="${x0}" cy="18" r="1.6" fill="#c9a15b"/></g>` : '';
  const id = k => 'sk' + k;
  return `<svg class="slab" viewBox="0 0 340 186" role="img" aria-label="Plaquita de ${m.n}">
  <defs>
    <linearGradient id="${id('g')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m.c1}"/><stop offset="1" stop-color="${m.c2}"/></linearGradient>
    <linearGradient id="${id('s')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.sh}" stop-opacity=".5"/><stop offset=".4" stop-color="${m.sh}" stop-opacity="0"/></linearGradient>
    <filter id="${id('nd')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${m.nf}" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.6 -.62"/></filter>
    <filter id="${id('nl')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${m.nf * 1.3}" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .8  0 0 0 1.5 -.68"/></filter>
    ${m.pist ? `<filter id="${id('np')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4 .9" numOctaves="1" seed="21"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .52  0 0 0 0 .08  0 0 0 2.4 -1.3"/></filter>` : ''}
    <clipPath id="${id('b')}"><path d="${body}"/></clipPath>
    <clipPath id="${id('r')}">${remClip}</clipPath>
    ${cut ? `<clipPath id="${id('x')}">${ghClip}</clipPath>` : ''}
  </defs>
  <ellipse cx="170" cy="${Y2 + 24}" rx="150" ry="9" fill="#000" opacity=".28"/>
  ${cut ? `<g clip-path="url(#${id('x')})" opacity=".9"><path d="${body}" fill="${m.c1}" fill-opacity=".13" stroke="${m.sh}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="5 4"/></g>` : ''}
  ${gone ? '' : `<g clip-path="url(#${id('r')})">
    <path d="${body}" transform="translate(0 8)" fill="${m.edge}"/>
    <path d="${body}" fill="url(#${id('g')})"/>
    <g clip-path="url(#${id('b')})"><rect x="${X1-6}" y="${Y1-6}" width="${W+12}" height="${Y2-Y1+12}" filter="url(#${id('nd')})" opacity="${m.no || .55}"/><rect x="${X1-6}" y="${Y1-6}" width="${W+12}" height="${Y2-Y1+12}" filter="url(#${id('nl')})" opacity=".5"/>${m.pist ? `<rect x="${X1-6}" y="${Y1-6}" width="${W+12}" height="${Y2-Y1+12}" filter="url(#${id('np')})" opacity=".85"/>` : ''}<rect x="${X1-6}" y="${Y1-6}" width="${W+12}" height="${Y2-Y1+12}" fill="url(#${id('s')})"/></g>
    <path d="${body}" fill="none" stroke="${m.sh}" stroke-opacity=".28" stroke-width="1.2"/>
  </g>`}
  ${grooves}${crumbs}${knife}
</svg>`;
}
function renderStock(){
  const el = $('tab-stock'), I = stockInfo(), kd = slabKind(), M = SLABS[kd], gIn = I.gIn;
  const units = [.25, .5, 1, 2, 5, 10, 20, 50], u = units.find(x => gIn / x <= 24) || 100;
  const frac = gIn > 0 ? Math.min(1, I.used / gIn) : 0, pct = gIn > 0 ? Math.max(0, Math.round((1 - frac) * 100)) : 0;
  const nu = n => (Math.round(n * 100) / 100).toLocaleString('es-ES');
  const over = gIn > 0 && I.left < 0;
  el.innerHTML = `
  <section class="stkbox">
    <div class="stkhead"><div><span class="stkbig" id="stkBig">${gIn ? nu(Math.max(0, I.left)) + ' g' : '— g'}</span><small id="stkSub">${gIn ? (over ? 'te has quedado sin plaquita' : '≈ ' + I.leftJ + ' ' + plJ(I.leftJ) + ' por fumar') : 'sin plaquita todavía'}</small></div>
      ${gIn ? `<div class="stkpct ${pct <= 15 ? 'low' : ''}" id="stkPct">${pct}%</div>` : ''}</div>
    <div class="board ${gIn ? 'drag' : ''}" id="board">${slabSvg(kd, frac, gIn ? u / gIn : .1)}</div>
    ${gIn ? '<div class="stkhint">Desliza el dedo por la plaquita para cortar lo que llevas fumado</div>' : ''}
    <div class="stkscale"><span>0 g</span><span>${gIn ? 'cada raya = ' + nu(u) + ' g' : ''}</span><span>${gIn ? nu(gIn) + ' g' : ''}</span></div>
    <div class="chips stkchips" id="slabKind">${Object.entries(SLABS).map(([k, v]) => `<button type="button" class="chip ${k === kd ? 'on' : ''}" data-sk="${k}"><i style="background:${v.c1}"></i>${v.n}</button>`).join('')}</div>
  </section>
  ${gIn ? `<section class="card"><div class="stkgrid">
      <div><b>${nu(I.used)} g</b><span>fumado${I.manual ? ' (cortado a mano)' : ' (' + I.jOut + ' ' + plJ(I.jOut) + ')'}</span></div>
      <div><b>${nu(gIn)} g</b><span>plaquita total</span></div>
      <div><b>${I.daysLeft === null ? '—' : I.daysLeft + (I.daysLeft === 1 ? ' día' : ' días')}</b><span>te dura aprox.</span></div>
      <div><b>${nu(I.gp)} g</b><span>por ${W().jn} (en Ajustes)</span></div></div></section>`
  : `<section class="card"><p class="muted" style="margin:0">Apunta los gramos cuando pilles y aquí verás tu ${M.n.toLowerCase()} irse a cachitos.</p></section>`}
  <div class="stkbtns"><button class="wbtn" id="stkBuy">+ Apuntar compra</button>${I.manual ? '<button class="wbtn" id="stkAuto">Calcular solo con mis porros</button>' : ''}<button class="wbtn no-b" id="stkReset">Empezar plaquita nueva desde hoy</button></div>`;
  $('slabKind').onclick = e => { const c = e.target.closest('[data-sk]'); if(!c) return; S.settings.slab = c.dataset.sk; touchSettings(); renderStock(); };
  $('stkBuy').onclick = () => buyForm();
  const au = $('stkAuto'); if(au) au.onclick = () => { S.settings.stockCut = null; touchSettings(); renderStock(); };
  if(gIn > 0){
    const board = $('board'); let drag = false, last = -1;
    board.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    const paint = g => {
      const fr = g / gIn, left = gIn - g, lj = Math.max(0, Math.floor(left / I.gp)), pc = Math.max(0, Math.round((1 - fr) * 100));
      board.innerHTML = slabSvg(kd, fr, u / gIn, true);
      $('stkBig').textContent = nu(Math.max(0, left)) + ' g'; $('stkSub').textContent = left <= 0 ? 'te has quedado sin plaquita' : '≈ ' + lj + ' ' + plJ(lj) + ' por fumar';
      const pe = $('stkPct'); pe.textContent = pc + '%'; pe.classList.toggle('low', pc <= 15);
    };
    const at = e => { const r = board.querySelector('svg').getBoundingClientRect(); const fr = Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width * 340 - 20) / 300)); return Math.min(gIn, Math.round(fr * gIn / .05) * .05); };
    const move = (e, fin) => {
      const g = at(e); if(g !== last){ last = g; S.settings.stockCut = { g: Math.round(g * 100) / 100, j: I.jOut }; paint(g); if(navigator.vibrate && !fin) navigator.vibrate(3); }
      if(fin){ touchSettings(); renderStock(); }
    };
    board.onpointerdown = e => { drag = true; last = -1; try{ board.setPointerCapture(e.pointerId); }catch(_){} move(e); e.preventDefault(); };
    board.onpointermove = e => { if(drag){ move(e); e.preventDefault(); } };
    board.onpointerup = board.onpointercancel = e => { if(!drag) return; drag = false; move(e, true); };
  }
  $('stkReset').onclick = async () => { if(await ask('¿Empezar plaquita nueva?', 'Contaremos solo lo que pilles y fumes a partir de hoy.', 'Empezar')){ S.settings.stockFrom = todayKey(); S.settings.stockCut = null; touchSettings(); renderStock(); } };
}
window.renderStock = renderStock;
