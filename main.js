const { app, BrowserWindow, Menu, protocol, shell } = require('electron');
const path = require('path'), fs = require('fs/promises');

// The app shows the same files as the website, served from the package through app://site/
const ROOT = path.join(__dirname, 'website');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:";
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

async function serve(req) {
  const name = decodeURIComponent(new URL(req.url).pathname);
  const file = path.join(ROOT, name === '/' ? 'index.html' : name);
  if (!file.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
  try { return new Response(await fs.readFile(file), { headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'content-security-policy': CSP } }); }
  catch { return new Response('', { status: 404 }); }
}
const openWeb = url => { if (url.startsWith('https://')) shell.openExternal(url); };

function createWindow() {
  const win = new BrowserWindow({
    width: 1400, height: 880, minWidth: 900, minHeight: 600,
    backgroundColor: '#071232', title: 'Midnight Tracker',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(({ url }) => { openWeb(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://site/')) { e.preventDefault(); openWeb(url); } });
  win.loadURL('app://site/');
}
app.whenReady().then(() => { protocol.handle('app', serve); createWindow(); });
app.on('window-all-closed', () => app.quit());
