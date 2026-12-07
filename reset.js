'use strict';
const KEY = 'AIzaSyDNSDug6muhlciNGkKuAeg3vOePqYj-sEo', API = 'https://identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=' + KEY;
const $ = id => document.getElementById(id);
// mismo tema que la app (claro/oscuro y paleta comprada)
try{
  const s = (JSON.parse(localStorage.getItem('simple-weed-tracker-v1') || '{}').settings) || {};
  const dark = s.themeChosen && (s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches));
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if(s.pal && /^[a-z]{2,12}$/.test(s.pal) && !s.discreet) document.documentElement.dataset.pal = s.pal;
  $('themeColor').content = dark ? '#0F1A10' : '#E9F4DF';
}catch(e){}
const show = id => ['vLoad','vForm','vDone','vBad'].forEach(v => $(v).classList.toggle('hidden', v !== id));
const q = new URLSearchParams(location.search), code = q.get('oobCode'), mode = q.get('mode');
const bad = (t, m) => { $('badT').textContent = t; if(m) $('badM').textContent = m; $('sub').textContent = ''; show('vBad'); };
const msg = c => /EXPIRED_OOB_CODE/.test(c) ? ['Enlace caducado', 'Pasó demasiado tiempo. Pide otro desde la app: Entrar → «¿Has olvidado la contraseña?».']
  : /INVALID_OOB_CODE/.test(c) ? ['Enlace no válido', 'Ya se ha usado o no es correcto. Pide otro desde la app: Entrar → «¿Has olvidado la contraseña?».']
  : /USER_DISABLED/.test(c) ? ['Cuenta desactivada', 'Esta cuenta no se puede usar.'] : null;
async function call(body){
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if(!r.ok) throw new Error((j.error && j.error.message) || 'ERROR'); return j;
}
(async () => {
  if(mode !== 'resetPassword' || !code) return bad('Enlace no válido', 'Abre el enlace tal cual te llegó al correo.');
  try{
    const j = await call({ oobCode: code });
    $('user').value = j.email || ''; $('sub').textContent = 'Elige una contraseña nueva para ' + (j.email || 'tu cuenta');
    show('vForm'); $('pw').focus();
  }catch(e){ const m = msg(e.message); bad(m ? m[0] : 'No se ha podido comprobar', m ? m[1] : 'Revisa tu conexión y vuelve a abrir el enlace.'); }
})();
$('eye').onclick = () => { const p = $('pw'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; $('eye').setAttribute('aria-label', on ? 'Ocultar contraseña' : 'Mostrar contraseña'); };
function score(p){ let s = 0; if(p.length >= 8) s++; if(p.length >= 11) s++; if(/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if(/\d/.test(p) && /[^A-Za-z0-9]|[A-Za-z]/.test(p)) s++; return p.length < 8 ? Math.min(s, 1) : Math.max(s, 2) ; }
$('pw').oninput = () => { const p = $('pw').value, s = p ? score(p) : 0; $('meter').className = 'meter' + (s ? ' s' + s : '');
  $('hint').textContent = !p ? 'Usa 8 o más caracteres. Mejor si mezclas letras y números.' : p.length < 8 ? `Te faltan ${8 - p.length} caracteres` : s >= 4 ? 'Muy buena' : s === 3 ? 'Buena' : 'Vale, pero mejor más larga o con números'; $('err').classList.add('hidden'); };
$('form').onsubmit = async e => {
  e.preventDefault(); const p = $('pw').value, err = m => { $('err').textContent = m; $('err').classList.remove('hidden'); };
  if(p.length < 8) return err('La contraseña debe tener al menos 8 caracteres');
  if(!navigator.onLine) return err('Necesitas conexión para guardarla');
  const go = $('go'); go.disabled = true; go.textContent = 'Guardando…';
  try{ await call({ oobCode: code, newPassword: p }); $('sub').textContent = ''; show('vDone'); try{ history.replaceState(null, '', location.pathname); }catch(_){}
  }catch(er){ go.disabled = false; go.textContent = 'Guardar contraseña'; const m = msg(er.message);
    if(m) return bad(m[0], m[1]); err(/WEAK_PASSWORD/.test(er.message) ? 'Esa contraseña es demasiado fácil' : 'No se ha podido guardar. Inténtalo otra vez.'); }
};
