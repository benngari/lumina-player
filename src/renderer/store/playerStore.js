import { create } from 'zustand'

const api = window.electronAPI

export const usePlayerStore = create((set, get) => ({
  // Current media
  currentFile: null,
  currentFolder: null,
  folderFiles: [],
  queue: [],
  queueIndex: -1,

  // Playback state
  isPlaying: false,
  duration: 0,
  currentTime: 0,
  volume: 100,
  isMuted: false,
  playbackSpeed: 1.0,
  isFullscreen: false,
  isPip: false,
  isBuffering: false,
  subtitleTrack: null,
  subtitleFiles: [],

  // UI state
  showControls: true,
  showSidebar: true,
  showQueue: false,
  sidebarView: 'folder', // 'folder' | 'history' | 'search'
  searchQuery: '',
  searchResults: [],
  activeView: 'player', // 'player' | 'library' | 'history'

  // History & continue watching
  history: [],
  continueWatching: {},

  // Thumbnails cache
  thumbnails: {},

  // ─── Actions ──────────────────────────────────────────────────────────────

  openFiles: async () => {
    const files = await api.openFiles()
    if (!files || files.length === 0) return
    const { playFile, buildQueue } = get()
    const fileObjects = files.map(p => ({
      path: p,
      name: p.split('\\').pop().split('/').pop(),
      ext: p.split('.').pop().toLowerCase(),
    }))
    buildQueue(fileObjects)
    playFile(fileObjects[0])
  },

  openFolder: async () => {
    const folder = await api.openFolder()
    if (!folder) return
    const files = await api.readFolder(folder)
    if (files.length === 0) return
    const { buildQueue, playFile } = get()
    set({ currentFolder: folder, folderFiles: files })
    buildQueue(files)
    playFile(files[0])
  },

  playFile: async (file) => {
    if (!file) return
    const { loadFolderForFile, fetchContinueWatching, addToHistory, generateThumbnailFor } = get()

    set({ currentFile: file, isPlaying: false, currentTime: 0, duration: 0, isBuffering: true })

    // Load folder siblings if not already loaded
    if (!file.fromQueue) await loadFolderForFile(file.path)

    // Find subtitles
    const subs = await api.findSubtitles(file.path)
    set({ subtitleFiles: subs, subtitleTrack: subs[0] || null })

    // Restore position
    await fetchContinueWatching(file.path)

    // Add to history
    addToHistory(file)

    // Generate thumbnail if needed
    generateThumbnailFor(file.path)
  },

  loadFolderForFile: async (filePath) => {
    const sep = filePath.includes('\\') ? '\\' : '/'
    const folder = filePath.substring(0, filePath.lastIndexOf(sep))
    if (folder === get().currentFolder) return
    const files = await api.readFolder(folder)
    set({ currentFolder: folder, folderFiles: files })
    get().buildQueue(files, filePath)
  },

  buildQueue: (files, currentPath = null) => {
    const queue = files.map((f, i) => ({ ...f, fromQueue: true, queueId: i }))
    const idx = currentPath ? queue.findIndex(f => f.path === currentPath) : 0
    set({ queue, queueIndex: Math.max(0, idx) })
  },

  playNext: () => {
    const { queue, queueIndex, playFile } = get()
    if (queueIndex < queue.length - 1) {
      const next = queue[queueIndex + 1]
      set({ queueIndex: queueIndex + 1 })
      playFile(next)
    }
  },

  playPrev: () => {
    const { queue, queueIndex, playFile } = get()
    if (queueIndex > 0) {
      const prev = queue[queueIndex - 1]
      set({ queueIndex: queueIndex - 1 })
      playFile(prev)
    }
  },

  playQueueItem: (index) => {
    const { queue, playFile } = get()
    if (queue[index]) {
      set({ queueIndex: index })
      playFile(queue[index])
    }
  },

  removeFromQueue: (index) => {
    const { queue, queueIndex } = get()
    const newQueue = queue.filter((_, i) => i !== index)
    set({
      queue: newQueue,
      queueIndex: index < queueIndex ? queueIndex - 1 : queueIndex,
    })
  },

  setPlaying: (v) => set({ isPlaying: v }),
  setDuration: (v) => set({ duration: v }),
  setCurrentTime: (v) => set({ currentTime: v }),
  setVolume: (v) => {
    set({ volume: v, isMuted: v === 0 })
  },
  toggleMute: () => set(s => ({ isMuted: !s.isMuted })),
  setPlaybackSpeed: (v) => set({ playbackSpeed: v }),
  setFullscreen: (v) => set({ isFullscreen: v }),
  toggleSidebar: () => set(s => ({ showSidebar: !s.showSidebar })),
  toggleQueue: () => set(s => ({ showQueue: !s.showQueue })),
  setSidebarView: (v) => set({ sidebarView: v }),
  setActiveView: (v) => set({ activeView: v }),
  setBuffering: (v) => set({ isBuffering: v }),
  setSubtitleTrack: (v) => set({ subtitleTrack: v }),
  setShowControls: (v) => set({ showControls: v }),

  // Continue watching
  saveContinueWatching: async (position, duration) => {
    const { currentFile } = get()
    if (!currentFile) return
    await api.continueSet(currentFile.path, position, duration)
    set(s => ({
      continueWatching: {
        ...s.continueWatching,
        [currentFile.path]: { position, duration },
      },
    }))
  },

  fetchContinueWatching: async (filePath) => {
    const data = await api.continueGet(filePath)
    set(s => ({
      continueWatching: { ...s.continueWatching, [filePath]: data },
    }))
    return data
  },

  // History
  addToHistory: async (file) => {
    const entry = { path: file.path, name: file.name, watchedAt: Date.now() }
    const history = await api.historyAdd(entry)
    set({ history })
  },

  loadHistory: async () => {
    const history = await api.historyGet()
    set({ history })
  },

  clearHistory: async () => {
    await api.historyClear()
    set({ history: [] })
  },

  // Search
  searchFiles: async (query) => {
    set({ searchQuery: query })
    if (!query.trim()) return set({ searchResults: [] })
    const { history, folderFiles } = get()
    const q = query.toLowerCase()
    const results = [
      ...folderFiles.filter(f => f.name.toLowerCase().includes(q)),
      ...history.filter(h => h.name?.toLowerCase().includes(q) && !folderFiles.find(f => f.path === h.path)).slice(0, 10),
    ].slice(0, 20)
    set({ searchResults: results })
  },

  // Thumbnails
  generateThumbnailFor: async (filePath) => {
    const { thumbnails } = get()
    if (thumbnails[filePath]) return thumbnails[filePath]
    const thumb = await api.generateThumbnail(filePath)
    if (thumb) {
      set(s => ({ thumbnails: { ...s.thumbnails, [filePath]: `file://${thumb}` } }))
    }
    return thumb
  },

  // Drag and drop
  handleDrop: async (files) => {
    if (!files || files.length === 0) return
    const { playFile, buildQueue } = get()
    const fileObjects = files.map(f => ({
      path: f.path || f,
      name: (f.path || f).split('\\').pop().split('/').pop(),
      ext: (f.path || f).split('.').pop().toLowerCase(),
    }))
    buildQueue(fileObjects)
    playFile(fileObjects[0])
  },
}))
