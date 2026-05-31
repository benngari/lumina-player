import React, { useState, useRef, useCallback } from 'react'
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Volume1,
  Maximize, Minimize, Settings, Subtitles, List, Gauge, PictureInPicture,
  ChevronLeft, ChevronRight,
} from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import { formatTime, clamp } from '../../utils/format'

const SPEEDS = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0]

export default function PlayerControls() {
  const {
    isPlaying, setPlaying, currentTime, duration, volume, isMuted,
    setVolume, toggleMute, playbackSpeed, setPlaybackSpeed,
    isFullscreen, seek, playNext, playPrev, toggleQueue,
    subtitleFiles, subtitleTrack, setSubtitleTrack, currentFile,
  } = usePlayerStore()

  const [showSpeedMenu, setShowSpeedMenu] = useState(false)
  const [showSubMenu, setShowSubMenu] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [hoverTime, setHoverTime] = useState(null)
  const [hoverX, setHoverX] = useState(0)
  const seekBarRef = useRef(null)

  const safeSeek = seek || (() => {})

  const getSeekTime = (e) => {
    const rect = seekBarRef.current?.getBoundingClientRect()
    if (!rect) return 0
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1)
    return ratio * duration
  }

  const handleSeekStart = (e) => {
    setIsDragging(true)
    safeSeek(getSeekTime(e))
  }

  const handleSeekMove = (e) => {
    const rect = seekBarRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1)
    setHoverX(e.clientX - rect.left)
    setHoverTime(ratio * duration)
    if (isDragging) safeSeek(ratio * duration)
  }

  const handleSeekEnd = (e) => {
    setIsDragging(false)
    safeSeek(getSeekTime(e))
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2

  return (
    <div className="px-4 pb-4 pt-2 select-none" onClick={e => e.stopPropagation()}>
      {/* Seek bar */}
      <div className="mb-3 group">
        <div
          ref={seekBarRef}
          className="relative h-1 group-hover:h-1.5 bg-white/15 rounded-full cursor-pointer transition-all duration-150"
          onMouseDown={handleSeekStart}
          onMouseMove={handleSeekMove}
          onMouseLeave={() => setHoverTime(null)}
          onMouseUp={handleSeekEnd}
        >
          {/* Buffered would go here */}
          <div
            className="absolute inset-y-0 left-0 bg-lumina-accent rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `calc(${progress}% - 6px)` }}
          />
          {/* Hover time tooltip */}
          {hoverTime !== null && (
            <div
              className="absolute -top-8 bg-lumina-card border border-lumina-border text-xs text-lumina-text px-2 py-0.5 rounded pointer-events-none"
              style={{ left: hoverX, transform: 'translateX(-50%)' }}
            >
              {formatTime(hoverTime)}
            </div>
          )}
        </div>
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-2">
        {/* Left: playback */}
        <button onClick={() => playPrev()} className="control-btn" data-tooltip="Previous">
          <SkipBack size={18} />
        </button>

        <button
          onClick={() => setPlaying(!isPlaying)}
          className="w-10 h-10 rounded-full bg-lumina-accent hover:bg-lumina-accent-glow flex items-center justify-center transition-all active:scale-95 shadow-lg"
          style={{ boxShadow: '0 0 16px rgba(108,99,255,0.4)' }}
        >
          {isPlaying ? <Pause size={18} fill="white" color="white" /> : <Play size={18} fill="white" color="white" className="ml-0.5" />}
        </button>

        <button onClick={() => playNext()} className="control-btn" data-tooltip="Next">
          <SkipForward size={18} />
        </button>

        {/* Volume */}
        <div className="flex items-center gap-1.5 group/vol">
          <button onClick={toggleMute} className="control-btn">
            <VolumeIcon size={16} />
          </button>
          <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-200">
            <input
              type="range"
              min="0" max="100"
              value={isMuted ? 0 : volume}
              onChange={e => setVolume(Number(e.target.value))}
              className="w-20 h-1"
            />
          </div>
        </div>

        {/* Time */}
        <span className="text-lumina-muted text-xs font-mono ml-1">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <div className="flex-1" />

        {/* Right: extras */}

        {/* Speed */}
        <div className="relative">
          <button
            onClick={() => { setShowSpeedMenu(!showSpeedMenu); setShowSubMenu(false) }}
            className={`control-btn text-xs font-mono ${playbackSpeed !== 1 ? 'text-lumina-accent' : ''}`}
            data-tooltip="Speed"
          >
            {playbackSpeed}x
          </button>
          {showSpeedMenu && (
            <div className="absolute bottom-full right-0 mb-2 glass rounded-xl border border-lumina-border py-1 z-50 min-w-[80px] animate-fade-in">
              {SPEEDS.map(s => (
                <button
                  key={s}
                  onClick={() => { setPlaybackSpeed(s); setShowSpeedMenu(false) }}
                  className={`w-full text-right px-4 py-1.5 text-xs hover:bg-lumina-card transition-colors ${
                    s === playbackSpeed ? 'text-lumina-accent font-medium' : 'text-lumina-text'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subtitles */}
        {subtitleFiles.length > 0 && (
          <div className="relative">
            <button
              onClick={() => { setShowSubMenu(!showSubMenu); setShowSpeedMenu(false) }}
              className={`control-btn ${subtitleTrack ? 'text-lumina-accent' : ''}`}
              data-tooltip="Subtitles"
            >
              <Subtitles size={16} />
            </button>
            {showSubMenu && (
              <div className="absolute bottom-full right-0 mb-2 glass rounded-xl border border-lumina-border py-1 z-50 min-w-[200px] animate-fade-in">
                <button
                  onClick={() => { setSubtitleTrack(null); setShowSubMenu(false) }}
                  className={`w-full text-left px-4 py-1.5 text-xs hover:bg-lumina-card transition-colors ${!subtitleTrack ? 'text-lumina-accent' : 'text-lumina-text'}`}
                >
                  Off
                </button>
                {subtitleFiles.map(f => (
                  <button
                    key={f}
                    onClick={() => { setSubtitleTrack(f); setShowSubMenu(false) }}
                    className={`w-full text-left px-4 py-1.5 text-xs hover:bg-lumina-card transition-colors truncate ${
                      subtitleTrack === f ? 'text-lumina-accent' : 'text-lumina-text'
                    }`}
                  >
                    {f.split('\\').pop().split('/').pop()}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Queue */}
        <button onClick={toggleQueue} className="control-btn" data-tooltip="Queue">
          <List size={16} />
        </button>

        {/* Fullscreen */}
        <button
          onClick={() => window.electronAPI?.windowFullscreen()}
          className="control-btn"
          data-tooltip={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
        </button>
      </div>
    </div>
  )
}
