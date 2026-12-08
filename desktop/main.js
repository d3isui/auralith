/* Auralith desktop shell for Windows and Linux. The studio itself is app/index.html. */
const { app, BrowserWindow, dialog, ipcMain, screen, Menu, shell } = require('electron');
const path = require('path'), fs = require('fs'), { execFile } = require('child_process');
const WallCmd = require('./wallcmd.js');

app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu');
let win = null, lastDir = null;

function create() {
  win = new BrowserWindow({
    width: 1520, height: 960, minWidth: 420, minHeight: 560, backgroundColor: '#101114', title: 'Auralith', show: false,
    icon: path.join(__dirname, 'app', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
  const send = a => () => win && win.webContents.send('menu', a);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [
      { label: 'Surprise Me', accelerator: 'CmdOrCtrl+N', click: send('surprise') }, { type: 'separator' },
      { label: 'Open Project…', accelerator: 'CmdOrCtrl+O', registerAccelerator: false, click: send('open') }, { label: 'Save Project…', accelerator: 'CmdOrCtrl+S', registerAccelerator: false, click: send('save') }, { type: 'separator' },
      { label: 'Export…', accelerator: 'CmdOrCtrl+E', registerAccelerator: false, click: send('export') }, { label: 'Set as Wallpaper', accelerator: 'CmdOrCtrl+Shift+W', click: send('wallpaper') }, { type: 'separator' }, { role: 'quit' }] },
    { label: 'Edit', submenu: [{ label: 'Undo', accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: send('undo') }, { label: 'Redo', accelerator: 'CmdOrCtrl+Shift+Z', registerAccelerator: false, click: send('redo') }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'View', submenu: [{ label: 'Evolution Lab', click: send('lab') }, { label: 'Fit Canvas', click: send('fit') }, { label: 'Actual Pixels', click: send('actual') }, { type: 'separator' }, { role: 'togglefullscreen' }, { role: 'reload' }, { role: 'toggleDevTools' }] },
    { label: 'Help', submenu: [{ label: 'Keyboard Shortcuts', click: send('keys') }, { label: 'About Auralith', click: send('about') }] }
  ]));
}
const picturesDir = () => { const d = path.join(app.getPath('pictures'), 'Auralith'); fs.mkdirSync(d, { recursive: true }); return d; };
const run = c => new Promise(res => execFile(c.cmd, c.args, { windowsHide: true, timeout: 30000 }, (err, stdout, stderr) => res({ code: err ? (typeof err.code == 'number' ? err.code : 1) : 0, stdout: String(stdout || ''), stderr: String(stderr || (err && err.message) || '') })));

ipcMain.handle('save-file', async (_e, name, buf) => {
  const ext = path.extname(name).slice(1) || 'png';
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(lastDir || picturesDir(), path.basename(name)), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled || !r.filePath) return null;
  await fs.promises.writeFile(r.filePath, Buffer.from(buf)); lastDir = path.dirname(r.filePath); return r.filePath;
});
ipcMain.handle('set-wallpaper', async (_e, name, buf, span) => {
  const file = path.join(picturesDir(), path.basename(name)); await fs.promises.writeFile(file, Buffer.from(buf));
  const r = await run(WallCmd.set(process.platform, file, !!span));
  if (r.code !== 0) throw new Error((r.stderr || r.stdout || 'The system refused the wallpaper change.').trim().slice(0, 300));
  return file;
});
ipcMain.handle('get-displays', () => screen.getAllDisplays().map((d, i) => ({
  name: d.label || 'Display ' + (i + 1), w: Math.round(d.size.width * d.scaleFactor), h: Math.round(d.size.height * d.scaleFactor), x: Math.round(d.bounds.x * d.scaleFactor), y: Math.round(d.bounds.y * d.scaleFactor)
})));

app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
