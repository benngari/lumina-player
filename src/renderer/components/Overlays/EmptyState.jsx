import React, { useCallback } from 'react'
import { Film, FolderOpen, Upload } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'

export default function EmptyState() {
  const { openFiles, openFolder, handleDrop } = usePlayerStore()
  const [isDragOver, setIsDragOver] = React.useState(false)

  const onDragOver = useCallback((e) => { e.preventDefault(); setIsDragOver(true) }, [])
  const onDragLeave = useCallback(() => setIsDragOver(false), [])
  const onDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
      .map(f => ({ path: f.path, name: f.name, ext: f.name.split('.').pop().toLowerCase() }))
    handleDrop(files)
  }, [handleDrop])

  return (
    <div
      className={`flex-1 flex flex-col items-center justify-center gap-6 transition-all ${
        isDragOver ? 'drop-zone-active' : ''
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Logo/icon */}
      <div className="relative">
        <div className="w-24 h-24 rounded-3xl bg-lumina-accent/10 border border-lumina-accent/20 flex items-center justify-center animate-pulse-glow">
          <Film size={40} className="text-lumina-accent/70" />
        </div>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-semibold text-lumina-text mb-2" style={{ fontFamily: '"Clash Display", sans-serif' }}>
          Lumina Player
        </h1>
        <p className="text-lumina-muted text-sm">Drop files here, or choose how to open</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={openFiles}
          className="flex items-center gap-2 px-5 py-2.5 bg-lumina-accent hover:bg-lumina-accent-glow rounded-xl text-white text-sm font-medium transition-all active:scale-95 shadow-lg"
          style={{ boxShadow: '0 0 20px rgba(108,99,255,0.3)' }}
        >
          <Upload size={15} />
          Open Files
        </button>
        <button
          onClick={openFolder}
          className="flex items-center gap-2 px-5 py-2.5 bg-lumina-card hover:bg-lumina-border border border-lumina-border rounded-xl text-lumina-text text-sm font-medium transition-all active:scale-95"
        >
          <FolderOpen size={15} />
          Open Folder
        </button>
      </div>

      <div className="flex items-center gap-4 text-xs text-lumina-muted/60">
        {['MP4', 'MKV', 'AVI', 'MOV', 'MP3', 'FLAC', '+ more'].map(f => (
          <span key={f} className="font-mono">{f}</span>
        ))}
      </div>

      {isDragOver && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-lumina-accent text-xl font-semibold animate-pulse">Drop to play</div>
        </div>
      )}
    </div>
  )
}
