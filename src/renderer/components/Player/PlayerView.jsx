import React, { useRef, useEffect, useState, useCallback } from 'react'
import { usePlayerStore } from '../../store/playerStore'
import VideoElement from './VideoElement'
import PlayerControls from '../Controls/PlayerControls'
import EmptyState from '../Overlays/EmptyState'
import BufferingSpinner from '../Overlays/BufferingSpinner'
import ContinuePrompt from '../Overlays/ContinuePrompt'

export default function PlayerView() {
  const {
    currentFile, showControls, setShowControls, isFullscreen,
    isBuffering, continueWatching,
  } = usePlayerStore()

  const [controlsTimer, setControlsTimer] = useState(null)
  const [showContinue, setShowContinue] = useState(false)
  const containerRef = useRef(null)

  const showControlsTemporarily = useCallback(() => {
    setShowControls(true)
    if (controlsTimer) clearTimeout(controlsTimer)
    const t = setTimeout(() => setShowControls(false), 3000)
    setControlsTimer(t)
  }, [controlsTimer, setShowControls])

  useEffect(() => {
    if (currentFile) {
      const cw = continueWatching[currentFile.path]
      if (cw && cw.position > 10) {
        setShowContinue(true)
      }
    }
  }, [currentFile?.path])

  useEffect(() => {
    return () => { if (controlsTimer) clearTimeout(controlsTimer) }
  }, [controlsTimer])

  if (!currentFile) return <EmptyState />

  return (
    <div
      ref={containerRef}
      className={`relative flex-1 bg-black overflow-hidden flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
      onMouseMove={showControlsTemporarily}
      onClick={showControlsTemporarily}
    >
      {/* Video */}
      <div className="flex-1 relative min-h-0">
        <VideoElement />
        {isBuffering && <BufferingSpinner />}

        {/* Overlay gradient for controls */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
            showControls ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 40%), linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 20%)',
          }}
        />
      </div>

      {/* Controls */}
      <div
        className={`absolute bottom-0 left-0 right-0 transition-all duration-300 ${
          showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <PlayerControls />
      </div>

      {/* Continue watching prompt */}
      {showContinue && (
        <ContinuePrompt onDismiss={() => setShowContinue(false)} />
      )}
    </div>
  )
}
