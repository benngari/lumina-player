import React, { useState, useEffect } from 'react'
import { Minus, Square, X, Maximize2 } from 'lucide-react'

const api = window.electronAPI

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    const unsub = api.onWindowState?.((state) => {
      setIsMaximized(state === 'maximized')
    })
    return () => unsub?.()
  }, [])

  return (
    <div className="title-bar-drag h-9 flex items-center justify-between bg-lumina-bg/95 border-b border-lumina-border/40 flex-shrink-0 px-4">
      {/* App name */}
      <div className="no-drag flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-lumina-accent flex items-center justify-center">
          <span className="text-white text-[10px] font-bold">L</span>
        </div>
        <span className="text-lumina-muted text-xs font-medium tracking-wider uppercase">Lumina</span>
      </div>

      {/* Window controls */}
      <div className="no-drag flex items-center gap-1">
        <button
          onClick={() => api.windowMinimize()}
          className="w-8 h-7 flex items-center justify-center rounded text-lumina-muted hover:text-lumina-text hover:bg-white/5 transition-colors"
        >
          <Minus size={12} />
        </button>
        <button
          onClick={() => api.windowMaximize()}
          className="w-8 h-7 flex items-center justify-center rounded text-lumina-muted hover:text-lumina-text hover:bg-white/5 transition-colors"
        >
          {isMaximized ? <Square size={10} /> : <Maximize2 size={11} />}
        </button>
        <button
          onClick={() => api.windowClose()}
          className="w-8 h-7 flex items-center justify-center rounded text-lumina-muted hover:text-white hover:bg-lumina-danger transition-colors"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  )
}
