const { app, BrowserWindow, WebContentsView, ipcMain, shell } = require('electron');
const path = require('node:path');

const START_URL = 'https://app.getsupertext.com/';
const HEADER_HEIGHT = 112;

let mainWindow;
let siteView;

function updateSiteBounds() {
  if (!mainWindow || !siteView) return;

  const { width, height } = mainWindow.getContentBounds();
  siteView.setBounds({
    x: 0,
    y: HEADER_HEIGHT,
    width,
    height: Math.max(0, height - HEADER_HEIGHT)
  });
}

function publishNavigationState() {
  if (!mainWindow || mainWindow.isDestroyed() || !siteView) return;

  mainWindow.webContents.send('site:state', {
    canGoBack: siteView.webContents.canGoBack(),
    canGoForward: siteView.webContents.canGoForward(),
    isLoading: siteView.webContents.isLoading()
  });
}

function registerIpcHandlers() {
  ipcMain.on('site:back', () => {
    if (siteView && siteView.webContents.canGoBack()) siteView.webContents.goBack();
  });
  ipcMain.on('site:forward', () => {
    if (siteView && siteView.webContents.canGoForward()) siteView.webContents.goForward();
  });
  ipcMain.on('site:reload', () => siteView && siteView.webContents.reload());
  ipcMain.on('site:home', () => siteView && siteView.webContents.loadURL(START_URL));
  ipcMain.on('site:open-browser', () => {
    if (siteView) shell.openExternal(siteView.webContents.getURL() || START_URL);
  });
  ipcMain.on('window:minimize', () => mainWindow && mainWindow.minimize());
  ipcMain.on('window:toggle-maximize', () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.on('window:close', () => mainWindow && mainWindow.close());
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 620,
    frame: false,
    show: false,
    backgroundColor: '#0b0d12',
    title: 'Supertext',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  siteView = new WebContentsView({
    webPreferences: {
      partition: 'persist:supertext',
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.contentView.addChildView(siteView);
  updateSiteBounds();
  mainWindow.on('resize', updateSiteBounds);
  mainWindow.on('maximize', publishNavigationState);
  mainWindow.on('unmaximize', publishNavigationState);
  mainWindow.on('ready-to-show', () => mainWindow.show());

  siteView.webContents.setWindowOpenHandler(({ url }) => {
    try {
      return { action: new URL(url).protocol === 'https:' ? 'allow' : 'deny' };
    } catch {
      return { action: 'deny' };
    }
  });

  siteView.webContents.on('did-start-loading', publishNavigationState);
  siteView.webContents.on('did-stop-loading', publishNavigationState);
  siteView.webContents.on('did-navigate', publishNavigationState);
  siteView.webContents.on('did-navigate-in-page', publishNavigationState);
  siteView.webContents.on('render-process-gone', (_event, details) => {
    console.error('Supertext content process exited:', details);
    publishNavigationState();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    siteView = null;
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  siteView.webContents.loadURL(START_URL);
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
