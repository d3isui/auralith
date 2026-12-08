const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('auralithNative', {
  platform: process.platform,
  saveFile: (name, buf) => ipcRenderer.invoke('save-file', name, buf),
  setWallpaper: (name, buf, span) => ipcRenderer.invoke('set-wallpaper', name, buf, span),
  getDisplays: () => ipcRenderer.invoke('get-displays'),
  onMenu: fn => ipcRenderer.on('menu', (_e, action) => fn(action))
});
