// WT de escritorio: ventana propia que sirve la app en local (127.0.0.1) y sincroniza con la nube igual que la del movil.
const { app, BrowserWindow, Menu, screen, shell } = require('electron');
const http = require('http'), fs = require('fs'), path = require('path');

const here = __dirname;
const root = fs.existsSync(path.join(here, 'app', 'index.html')) ? path.join(here, 'app') : path.join(here, '..');
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.json':'application/json', '.ico':'image/x-icon' };

function serve(port) {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/') p = '/index.html';
      const f = path.normalize(path.join(root, p));
      if (!f.startsWith(path.normalize(root))) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (e, d) => {
        if (e) { res.writeHead(404); return res.end('no'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        res.end(d);
      });
    });
    srv.once('error', reject);
    srv.listen(port, '127.0.0.1', () => resolve(srv.address().port));
  });
}

// recuerda tamaño y posicion de la ventana
const stateFile = () => path.join(app.getPath('userData'), 'ventana.json');
function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    const a = screen.getDisplayMatching(s.b).workArea;
    const visible = s.b.x < a.x + a.width - 80 && s.b.x + s.b.width > a.x + 80 && s.b.y >= a.y - 10 && s.b.y < a.y + a.height - 80;
    return { ...(visible ? s.b : { width: s.b.width, height: s.b.height }), max: s.max };
  } catch (e) { return { width: 1280, height: 820 }; }
}
function saveState() { try { fs.writeFileSync(stateFile(), JSON.stringify({ b: win.getNormalBounds(), max: win.isMaximized() })); } catch (e) {} }

let win;
async function start() {
  let port;
  try { port = await serve(47813); } catch (e) { port = await serve(0); } // puerto fijo = tus datos se conservan
  Menu.setApplicationMenu(null);
  const { max, ...bounds } = loadState();
  win = new BrowserWindow({
    ...bounds, show: false, minWidth: 1000, minHeight: 640,
    backgroundColor: '#E9F4DF', title: 'WT', autoHideMenuBar: true,
    icon: path.join(root, 'img', 'icon-512.png'),
    webPreferences: { contextIsolation: true, spellcheck: false }
  });
  win.once('ready-to-show', () => { if (max) win.maximize(); win.show(); });
  win.on('close', saveState);
  win.loadURL('http://127.0.0.1:' + port + '/');
  win.webContents.on('dom-ready', () => win.webContents.insertCSS(
    '::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track,::-webkit-scrollbar-corner{background:transparent}' +
    '::-webkit-scrollbar-thumb{background:rgba(90,150,80,.45);border-radius:9px;border:2px solid transparent;background-clip:content-box}'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && (i.key === 'F11')) win.setFullScreen(!win.isFullScreen());
    if (i.type === 'keyDown' && i.key === 'F5') win.reload();
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(start);
  app.on('window-all-closed', () => app.quit());
}
