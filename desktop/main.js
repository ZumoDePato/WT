// WT de escritorio: ventana propia que sirve la app en local (127.0.0.1) y sincroniza con la nube igual que la del movil.
const { app, BrowserWindow, Menu, shell } = require('electron');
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

let win;
async function start() {
  let port;
  try { port = await serve(47813); } catch (e) { port = await serve(0); } // puerto fijo = tus datos se conservan
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 1000, minHeight: 640,
    backgroundColor: '#E9F4DF', title: 'WT', autoHideMenuBar: true,
    icon: path.join(root, 'img', 'icon-512.png'),
    webPreferences: { contextIsolation: true, spellcheck: false }
  });
  win.loadURL('http://127.0.0.1:' + port + '/');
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
