import React from 'react'
import { RotateCcw, Play } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import { formatTime } from '../../utils/format'

export default function ContinuePrompt({ onDismiss }) {
  const { currentFile, continueWatching, seek, setPlaying } = usePlayerStore()
  const cw = currentFile ? continueWatching[currentFile.path] : null

  if (!cw) return null

  const handleContinue = () => {
    if (seek) seek(cw.position)
    setPlaying(true)
    onDismiss()
  }

  const handleRestart = () => {
    if (seek) seek(0)
    setPlaying(true)
    onDismiss()
  }

  return (
    <div className="absolute bottom-20 right-4 glass rounded-xl border border-lumina-border p-4 animate-slide-up z-40 w-64">
      <p className="text-xs text-lumina-muted mb-1">Continue watching?</p>
      <p className="text-sm text-lumina-text font-medium mb-3">
        Resume from {formatTime(cw.position)}
      </p>
      <div className="flex gap-2">
        <button
          onClick={handleContinue}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-lumina-accent hover:bg-lumina-accent-glow rounded-lg text-white text-xs font-medium transition-all"
        >
          <Play size={12} fill="white" />
          Continue
        </button>
        <button
          onClick={handleRestart}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-lumina-card hover:bg-lumina-border rounded-lg text-lumina-text text-xs transition-all"
        >
          <RotateCcw size={12} />
        </button>
      </div>
    </div>
  )
}
