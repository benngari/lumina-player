# 🎬 Lumina Player

A modern, GPU-accelerated media player built with Electron + React + Tailwind CSS. VLC-powered features with a YouTube-inspired dark UI.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Format Support** | MP4, MKV, AVI, MOV, WMV, FLV, WebM, M4V, 3GP, TS, MP3, FLAC, WAV, AAC, OGG, OPUS |
| **Thumbnails** | Auto-generated via FFmpeg, cached to disk |
| **Continue Watching** | Resumes from last position, saved every 5 seconds |
| **Watch History** | Grouped by date, last 200 files |
| **Folder Sidebar** | Right panel shows all videos in current folder |
| **Queue System** | Full playlist queue with drag reorder |
| **Search** | Local file search across folder + history |
| **Subtitles** | Auto-detects SRT/ASS/VTT files next to video |
| **Speed Control** | 0.25x – 2.0x |
| **Drag & Drop** | Drop files or folders anywhere |
| **Keyboard Shortcuts** | Space, Arrow keys, F (fullscreen), M (mute) |
| **Dark UI** | Deep dark theme with purple accent glow |

---

## 🚀 Quick Start

### Prerequisites

1. **Node.js** 18+ — https://nodejs.org
2. **FFmpeg** — Required for thumbnails
   - Download from https://ffmpeg.org/download.html
   - Add to PATH, **or** place `ffmpeg.exe` + `ffprobe.exe` in `C:\ffmpeg\bin\`

### Install & Run

```bash
# Clone or extract the project
cd lumina-player

# Install dependencies
npm install

# Start in development mode
npm start
```

### Build for Windows

```bash
# Build installer + portable
npm run dist

# Output in dist/ folder:
# - Lumina Player Setup x.x.x.exe   (NSIS installer)
# - Lumina Player x.x.x.exe         (portable)
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `←` / `→` | Seek ±5 seconds |
| `↑` / `↓` | Volume ±5% |
| `F` | Toggle Fullscreen |
| `M` | Toggle Mute |
| `N` | Next in queue |
| `P` | Previous in queue |

---

## 📁 Project Structure

```
lumina-player/
├── src/
│   ├── main/
│   │   ├── index.js          ← Electron main process
│   │   └── preload.js        ← IPC bridge (contextBridge)
│   └── renderer/
│       ├── main.jsx           ← React entry
│       ├── App.jsx            ← Root component + routing
│       ├── store/
│       │   └── playerStore.js ← Zustand global state
│       ├── utils/
│       │   └── format.js      ← Time/size/color helpers
│       ├── styles/
│       │   └── globals.css    ← Tailwind + custom CSS
│       └── components/
│           ├── Player/
│           │   ├── TitleBar.jsx       ← Custom window chrome
│           │   ├── NavBar.jsx         ← Left navigation
│           │   ├── PlayerView.jsx     ← Main player layout
│           │   └── VideoElement.jsx   ← HTML5 video + sync
│           ├── Controls/
│           │   └── PlayerControls.jsx ← Full control bar
│           ├── Sidebar/
│           │   ├── Sidebar.jsx        ← Right sidebar
│           │   ├── VideoCard.jsx      ← Thumbnail card
│           │   └── QueuePanel.jsx     ← Playlist queue
│           ├── Library/
│           │   ├── LibraryView.jsx    ← Grid library
│           │   └── HistoryView.jsx    ← Watch history
│           └── Overlays/
│               ├── EmptyState.jsx     ← Drop zone landing
│               ├── BufferingSpinner.jsx
│               ├── ContinuePrompt.jsx ← Resume prompt
│               └── DropZone.jsx       ← Drag overlay
├── public/                    ← Static assets
├── package.json
├── vite.config.js
├── tailwind.config.js
└── electron-builder config in package.json
```

---

## 🛠 Architecture

```
Renderer (React/Vite)  ←→  preload.js (contextBridge)  ←→  Main (Electron/Node.js)
       Zustand store              IPC channels                   electron-store
       Video element              fs, dialog                     FFmpeg subprocess
       Tailwind UI                shell, protocol                Thumbnail cache
```

### Data Flow
1. User opens file → IPC `dialog-open-files` → renderer gets path
2. Renderer plays via HTML5 `<video src="file:///...">` 
3. Time updates → Zustand → Controls re-render
4. Every 5s → IPC `continue-set` → electron-store persists position
5. FFmpeg generates thumbnail → cached in `%AppData%/lumina-player/thumbnails/`

---

## ⚙️ Configuration

Settings are persisted via `electron-store` at:
`%AppData%\lumina-player\config.json`

---

## 🎨 Customization

Edit `tailwind.config.js` to change the color scheme:
```js
lumina: {
  accent: '#6c63ff',  // ← Change this for a different accent color
  bg: '#0a0a0f',      // ← Main background
  // ...
}
```

---

## 📝 Notes

- **GPU Acceleration**: Enabled by default in Electron's Chromium (hardware video decode)
- **MPV Integration**: The project uses HTML5 video for compatibility. For true MPV integration, install the `mpv.js` native module (requires node-gyp build tools)
- **Subtitle Support**: WebVTT (`.vtt`) works natively; for `.srt`/`.ass`, the file is passed as a `<track>` element
- **PiP**: Use the browser's built-in Picture-in-Picture via right-click on video

---

## 🔧 Troubleshooting

**Thumbnails not generating?**
- Install FFmpeg and ensure it's in PATH
- Check `%AppData%\lumina-player\thumbnails\` exists

**Video won't play?**
- Some codecs require FFmpeg's codec libraries
- Try VLC codecs or K-Lite Codec Pack

**Build fails?**
- Run `npm install` with Node.js 18+
- On Windows, may need Visual C++ Build Tools for native modules
