const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  windowMinimize: () => ipcRenderer.send('window-minimize'),
  windowMaximize: () => ipcRenderer.send('window-maximize'),
  windowClose: () => ipcRenderer.send('window-close'),
  windowFullscreen: () => ipcRenderer.send('window-fullscreen'),
  onWindowState: (cb) => {
    const sub = (_, state) => cb(state)
    ipcRenderer.on('window-state', sub)
    return () => ipcRenderer.removeListener('window-state', sub)
  },

  // File system
  openFiles: () => ipcRenderer.invoke('dialog-open-files'),
  openFolder: () => ipcRenderer.invoke('dialog-open-folder'),
  readFolder: (folderPath) => ipcRenderer.invoke('read-folder', folderPath),
  findSubtitles: (videoPath) => ipcRenderer.invoke('find-subtitles', videoPath),
  shellOpen: (filePath) => ipcRenderer.invoke('shell-open', filePath),

  // Media info
  getMediaInfo: (filePath) => ipcRenderer.invoke('get-media-info', filePath),
  generateThumbnail: (filePath) => ipcRenderer.invoke('generate-thumbnail', filePath),

  // Store
  storeGet: (key) => ipcRenderer.invoke('store-get', key),
  storeSet: (key, value) => ipcRenderer.invoke('store-set', key, value),
  storeDelete: (key) => ipcRenderer.invoke('store-delete', key),

  // History
  historyAdd: (entry) => ipcRenderer.invoke('history-add', entry),
  historyGet: () => ipcRenderer.invoke('history-get'),
  historyClear: () => ipcRenderer.invoke('history-clear'),

  // Continue watching
  continueSet: (filePath, position, duration) => ipcRenderer.invoke('continue-set', filePath, position, duration),
  continueGet: (filePath) => ipcRenderer.invoke('continue-get', filePath),

  // Platform
  platform: process.platform,
})
