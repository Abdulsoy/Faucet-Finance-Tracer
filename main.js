const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
const dataPath = path.join(app.getPath('userData'), 'finance-data.json');

function createWindow() {
  const iconPath = path.join(__dirname, 'assets', 'image.png');
  const preloadPath = path.join(__dirname, 'preload.js');
  const indexPath = path.join(__dirname, 'index.html');
  
  console.log('App directory:', __dirname);
  console.log('Loading index from:', indexPath);
  
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    icon: iconPath,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: preloadPath
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  mainWindow.loadFile(indexPath);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Logo/asset path as file URL (so renderer can load image reliably)
function getAssetFileUrl(relativePath) {
  const absolute = path.join(__dirname, relativePath.replace(/\//g, path.sep));
  return 'file:///' + absolute.replace(/\\/g, '/');
}

ipcMain.handle('get-asset-url', async (event, relativePath) => {
  return getAssetFileUrl(relativePath || 'assets/image.png');
});

// Veri kaydetme
ipcMain.handle('save-data', async (event, data) => {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Veri yükleme
ipcMain.handle('load-data', async () => {
  try {
    if (fs.existsSync(dataPath)) {
      const data = fs.readFileSync(dataPath, 'utf8');
      return { success: true, data: JSON.parse(data) };
    }
    return { success: true, data: null };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
