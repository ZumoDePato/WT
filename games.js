/* Juegos: registro de módulos. Cada juego se añade con WTGames.register({...}) desde su propio archivo.
   def = { id, name, nameDiscreto?, desc, descDiscreto?, icon?, mount(el, api), unmount?(), look?(), remoto?(texto), tirar?() }
   api = { coins: { balance(), gain(n), spend(n) → bool }, mode(), toast(msg), exit(),
           discreto(), bloqueado(), guardado: { leer(), local(meta, texto), nube(meta, texto) } }
   meta = { r, l, u }. El juego no recibe datos del tracker. */
(function(){
  const reg = []; let current = null, vivo = null;
  const $g = id => document.getElementById(id);
  const nom = g => (S.settings.discreet && g.nameDiscreto) || g.name;
  const des = g => (S.settings.discreet && g.descDiscreto) || g.desc || '';
  const call = (g, f, x) => { if(g && g[f]){ try{ g[f](x); }catch(e){} } };
  // un api por partida montada: después de cerrar o tirar, las llamadas tardías ya no guardan
  function newApi(){
    const api = {
      coins: {
        balance: () => (S.settings.coins || 0),
        gain: n => { n = Math.max(0, Math.floor(n)); if(n) addCoins(n); },
        spend: n => { n = Math.max(0, Math.floor(n)); if(n > (S.settings.coins || 0)) return false; coinsSpend(n); touchSettings(); updateCoinUi(); return true; }
      },
      mode: () => MODE(), toast: m => toast(m), exit: () => close(),
      discreto: () => !!S.settings.discreet,
      bloqueado: () => ['lock','gate'].some(i => !$g(i).classList.contains('hidden')) || ['veil','dlgVeil'].some(i => $g(i).classList.contains('show')),
      guardado: {
        leer: () => { const m = juegoMejor(juegoLocal(), S.game); return m ? m.s : null; },
        local: (meta, s) => { const n = juegoLimpio({ ...meta, s }); if(n && vivo === api) writeJSON(LS_JUEGO, n); },
        nube: (meta, s) => {
          const n = juegoLimpio({ ...meta, s }), o = S.game;
          // no pisa una partida mejor ni escribe si no ha cambiado nada
          if(!n || vivo !== api || juegoCmp(o, n) > 0 || (o && o.r === n.r && o.l === n.l && o.s === n.s)) return;
          if(juegoCmp(n, juegoLocal()) > 0) writeJSON(LS_JUEGO, n); // para no tomarla luego por una remota
          S.game = n; save();
        }
      }
    };
    return api;
  }
  function close(){ call(current, 'unmount'); current = vivo = null; render(); }
  function open(id){
    const g = reg.find(x => x.id === id); if(!g) return;
    current = g; vivo = newApi(); const root = $g('tab-games');
    root.innerHTML = `<div class="card"><div class="gbar"><button class="nav" id="gBack" aria-label="Volver"><svg><use href="#i-left"/></svg></button><h2 id="gName" style="margin:0;flex:1">${nom(g)}</h2></div><div id="gStage" style="margin-top:14px"></div></div>`;
    $g('gBack').onclick = close; g.mount($g('gStage'), vivo);
  }
  function render(){
    const root = $g('tab-games'); if(!root || current) return;
    if(!reg.length){
      root.innerHTML = `<div class="card gsoon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="16" cy="11.6" r=".8" fill="currentColor"/><circle cx="18.3" cy="13.6" r=".8" fill="currentColor"/></svg><h2>Juegos, próximamente</h2><p>Aquí irán los minijuegos. Podrán ganar o gastar tus papelas, que se sincronizan con el móvil.</p></div>`;
      return;
    }
    root.innerHTML = `<h2 style="margin:0 0 4px">Juegos</h2><div class="gamegrid">${reg.map(g => `<button class="gcard" data-g="${g.id}"><h3>${nom(g)}</h3><p>${des(g)}</p></button>`).join('')}</div>`;
    root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => open(b.dataset.g));
  }
  window.WTGames = { register(def){ if(def && def.id && def.mount && !reg.some(x => x.id === def.id)){ reg.push(def); if(typeof tab !== 'undefined' && tab === 'games') render(); } }, list: () => reg.map(g => ({ id: g.id, name: nom(g) })),
    look(){ if(!current) return render(); const h = $g('gName'); if(h) h.textContent = nom(current); call(current, 'look'); },
    // pánico (y cambio de cuenta sin importar): tira el juego sin guardar y borra la partida local
    panic(){ const g = current; current = vivo = null; call(g, 'tirar'); try{ localStorage.removeItem(LS_JUEGO); }catch(e){} const root = $g('tab-games'); if(root) root.innerHTML = ''; render(); },
    // ha llegado de la cuenta una partida mejor que la de este móvil mientras se jugaba
    remoto(){ const n = S.game; if(!current || juegoCmp(n, juegoLocal()) <= 0) return; call(current, 'remoto', n.s); writeJSON(LS_JUEGO, n); } };
  window.renderGames = render;
})();
