const { app, BrowserWindow, ipcMain, dialog, shell, protocol, nativeTheme } = require('electron')
const path = require('path')
const fs = require('fs')

const isDev = process.env.NODE_ENV === 'development'

// Simple JSON store (no external dependency needed)
class SimpleStore {
  constructor(defaults = {}) {
    this.path = path.join(app.getPath('userData'), 'config.json')
    this.defaults = defaults
    this._data = null
  }
  _load() {
    if (this._data) return
    try {
      this._data = JSON.parse(fs.readFileSync(this.path, 'utf8'))
    } catch {
      this._data = { ...this.defaults }
    }
  }
  _save() {
    try {
      fs.mkdirSync(path.dirname(this.path), { recursive: true })
      fs.writeFileSync(this.path, JSON.stringify(this._data, null, 2))
    } catch (e) {
      console.error('Store save error:', e)
    }
  }
  get(key) {
    this._load()
    return key ? this._data[key] ?? this.defaults[key] : this._data
  }
  set(key, value) {
    this._load()
    this._data[key] = value
    this._save()
  }
  delete(key) {
    this._load()
    delete this._data[key]
    this._save()
  }
}

let store
let mainWindow = null

function createWindow() {
  store = new SimpleStore({
    history: [],
    continueWatching: {},
    settings: { volume: 100, playbackSpeed: 1.0 },
    windowBounds: { width: 1400, height: 900 },
  })

  const bounds = store.get('windowBounds')

  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'))
  }

  mainWindow.on('close', () => {
    store.set('windowBounds', mainWindow.getBounds())
  })

  mainWindow.on('maximize', () => mainWindow.webContents.send('window-state', 'maximized'))
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('window-state', 'normal'))
  mainWindow.on('enter-full-screen', () => mainWindow.webContents.send('window-state', 'fullscreen'))
  mainWindow.on('leave-full-screen', () => mainWindow.webContents.send('window-state', 'normal'))

  nativeTheme.themeSource = 'dark'
}

app.whenReady().then(() => {
  // Register file protocol for local media
  protocol.handle('lumina', (request) => {
    const filePath = decodeURIComponent(request.url.replace('lumina://', ''))
    return new Response(fs.readFileSync(filePath), {
      headers: { 'Content-Type': 'video/mp4' }
    })
  })
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// ─── IPC Handlers ─────────────────────────────────────────────────────────────

ipcMain.on('window-minimize', () => mainWindow?.minimize())
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.on('window-close', () => mainWindow?.close())
ipcMain.on('window-fullscreen', () => mainWindow?.setFullScreen(!mainWindow.isFullScreen()))

ipcMain.handle('dialog-open-files', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Media Files', extensions: ['mp4','mkv','avi','mov','wmv','flv','webm','m4v','3gp','ts','mp3','flac','wav','aac','ogg','m4a','opus'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  })
  return result.canceled ? null : result.filePaths
})

ipcMain.handle('dialog-open-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('read-folder', async (event, folderPath) => {
  const MEDIA_EXTS = new Set(['mp4','mkv','avi','mov','wmv','flv','webm','m4v','3gp','ts','mp3','flac','wav','aac','ogg','m4a','opus'])
  try {
    const files = fs.readdirSync(folderPath)
    return files
      .filter(f => MEDIA_EXTS.has(path.extname(f).toLowerCase().replace('.', '')))
      .map(f => {
        const fp = path.join(folderPath, f)
        const stat = fs.statSync(fp)
        return { name: f, path: fp, ext: path.extname(f).toLowerCase().replace('.', ''), size: stat.size, mtime: stat.mtimeMs }
      })
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
  } catch { return [] }
})

ipcMain.handle('find-subtitles', async (event, videoPath) => {
  const dir = path.dirname(videoPath)
  const base = path.basename(videoPath, path.extname(videoPath))
  const SUB_EXTS = ['srt', 'ass', 'ssa', 'vtt', 'sub']
  try {
    return fs.readdirSync(dir)
      .filter(f => SUB_EXTS.includes(path.extname(f).toLowerCase().replace('.', '')) && f.toLowerCase().startsWith(base.toLowerCase()))
      .map(f => path.join(dir, f))
  } catch { return [] }
})

ipcMain.handle('store-get', (event, key) => store.get(key))
ipcMain.handle('store-set', (event, key, value) => { store.set(key, value); return true })
ipcMain.handle('store-delete', (event, key) => { store.delete(key); return true })

ipcMain.handle('history-add', (event, entry) => {
  let history = store.get('history') || []
  history = history.filter(h => h.path !== entry.path)
  history.unshift({ ...entry, watchedAt: Date.now() })
  history = history.slice(0, 200)
  store.set('history', history)
  return history
})

ipcMain.handle('history-get', () => store.get('history') || [])
ipcMain.handle('history-clear', () => { store.set('history', []); return true })

ipcMain.handle('continue-set', (event, filePath, position, duration) => {
  const cw = store.get('continueWatching') || {}
  if (position > 10 && position < duration - 10) {
    cw[filePath] = { position, duration, updatedAt: Date.now() }
  } else {
    delete cw[filePath]
  }
  store.set('continueWatching', cw)
  return true
})

ipcMain.handle('continue-get', (event, filePath) => {
  const cw = store.get('continueWatching') || {}
  return cw[filePath] || null
})

ipcMain.handle('shell-open', (event, filePath) => shell.openPath(filePath))

ipcMain.handle('generate-thumbnail', async (event, filePath, timestamp = 5) => {
  return new Promise((resolve) => {
    try {
      const { execFile } = require('child_process')
      const thumbDir = path.join(app.getPath('userData'), 'thumbnails')
      if (!fs.existsSync(thumbDir)) fs.mkdirSync(thumbDir, { recursive: true })

      const hash = Buffer.from(filePath).toString('base64').replace(/[/+=]/g, '_').substring(0, 40)
      const thumbPath = path.join(thumbDir, `${hash}.jpg`)
      if (fs.existsSync(thumbPath)) return resolve(thumbPath)

      // Try ffmpeg: bundled first, then PATH, then common locations
      const ffmpegCandidates = [
        path.join(process.resourcesPath, 'ffmpeg', 'ffmpeg.exe'), // bundled in .exe
        path.join(app.getAppPath(), 'resources', 'ffmpeg', 'ffmpeg.exe'), // dev
        'ffmpeg',                                                  // system PATH
        'C:\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
      ]

      const tryNext = (candidates) => {
        if (!candidates.length) return resolve(null)
        const cmd = candidates[0]
        execFile(cmd, ['-ss', String(timestamp), '-i', filePath, '-vframes', '1', '-vf', 'scale=320:-1', '-q:v', '3', '-y', thumbPath],
          { timeout: 15000 },
          (err) => {
            if (err) tryNext(candidates.slice(1))
            else resolve(thumbPath)
          }
        )
      }
      tryNext(ffmpegCandidates)
    } catch { resolve(null) }
  })
})
