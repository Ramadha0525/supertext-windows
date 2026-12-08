const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('supertextDesktop', {
  back: () => ipcRenderer.send('site:back'),
  forward: () => ipcRenderer.send('site:forward'),
  reload: () => ipcRenderer.send('site:reload'),
  home: () => ipcRenderer.send('site:home'),
  openBrowser: () => ipcRenderer.send('site:open-browser'),
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  onState: (callback) => {
    ipcRenderer.on('site:state', (_event, state) => callback(state));
  }
});
