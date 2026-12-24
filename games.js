/* Juegos: registro de módulos. Cada juego se añade con WTGames.register({...}) desde su propio archivo.
   def = { id, name, desc, icon?, mount(el, api), unmount?() }
   api = { coins: { balance(), gain(n), spend(n) → bool }, mode(), toast(msg), exit() } */
(function(){
  const reg = []; let current = null;
  const $g = id => document.getElementById(id);
  const api = {
    coins: {
      balance: () => (S.settings.coins || 0),
      gain: n => { n = Math.max(0, Math.floor(n)); if(n) addCoins(n); },
      spend: n => { n = Math.max(0, Math.floor(n)); if(n > (S.settings.coins || 0)) return false; coinsSpend(n); touchSettings(); updateCoinUi(); return true; }
    },
    mode: () => MODE(), toast: m => toast(m), exit: () => close()
  };
  function close(){ if(current && current.unmount){ try{ current.unmount(); }catch(e){} } current = null; render(); }
  function open(id){
    const g = reg.find(x => x.id === id); if(!g) return;
    current = g; const root = $g('tab-games');
    root.innerHTML = `<div class="card"><div class="gbar"><button class="nav" id="gBack" aria-label="Volver"><svg><use href="#i-left"/></svg></button><h2 style="margin:0;flex:1">${g.name}</h2></div><div id="gStage" style="margin-top:14px"></div></div>`;
    $g('gBack').onclick = close; g.mount($g('gStage'), api);
  }
  function render(){
    const root = $g('tab-games'); if(!root || current) return;
    if(!reg.length){
      root.innerHTML = `<div class="card gsoon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="16" cy="11.6" r=".8" fill="currentColor"/><circle cx="18.3" cy="13.6" r=".8" fill="currentColor"/></svg><h2>Juegos, próximamente</h2><p>Aquí irán los minijuegos. Podrán ganar o gastar tus papelas, que se sincronizan con el móvil.</p></div>`;
      return;
    }
    root.innerHTML = `<h2 style="margin:0 0 4px">Juegos</h2><div class="gamegrid">${reg.map(g => `<button class="gcard" data-g="${g.id}"><h3>${g.name}</h3><p>${g.desc || ''}</p></button>`).join('')}</div>`;
    root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => open(b.dataset.g));
  }
  window.WTGames = { register(def){ if(def && def.id && def.mount && !reg.some(x => x.id === def.id)){ reg.push(def); if(typeof tab !== 'undefined' && tab === 'games') render(); } }, list: () => reg.map(g => ({ id: g.id, name: g.name })) };
  window.renderGames = render;
})();
