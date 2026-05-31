import React, { useState } from 'react'
import { Play, Music } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import { formatTime, trimName, getFileExtColor, getVideoType } from '../../utils/format'

export default function VideoCard({ file, thumbnail, isActive, showDuration = true }) {
  const { playFile, continueWatching } = usePlayerStore()
  const [imgErr, setImgErr] = useState(false)

  const cw = continueWatching[file.path]
  const progress = cw ? (cw.position / cw.duration) * 100 : 0
  const isAudio = getVideoType(file.ext) === 'audio'

  const handlePlay = (e) => {
    e.stopPropagation()
    playFile(file)
  }

  return (
    <div
      className={`sidebar-item group ${isActive ? 'active' : ''}`}
      onClick={handlePlay}
    >
      {/* Thumbnail */}
      <div className="relative flex-shrink-0 w-24 h-14 rounded-lg overflow-hidden bg-lumina-bg">
        {!isAudio && thumbnail && !imgErr ? (
          <>
            <img
              src={thumbnail}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImgErr(true)}
            />
            {/* Play overlay on hover */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="w-7 h-7 rounded-full bg-lumina-accent/90 flex items-center justify-center">
                <Play size={12} fill="white" color="white" className="ml-0.5" />
              </div>
            </div>
          </>
        ) : isAudio ? (
          <div className="w-full h-full flex items-center justify-center bg-lumina-card">
            <Music size={20} className="text-lumina-muted" />
          </div>
        ) : (
          <div className="w-full h-full skeleton" />
        )}

        {/* EXT badge */}
        <div
          className="absolute top-1 left-1 px-1 py-0.5 rounded text-[9px] font-mono font-bold uppercase"
          style={{ background: getFileExtColor(file.ext) + '33', color: getFileExtColor(file.ext) }}
        >
          {file.ext}
        </div>

        {/* Duration */}
        {file.duration && (
          <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/70 rounded text-[10px] text-white font-mono">
            {formatTime(file.duration)}
          </div>
        )}

        {/* Continue watching progress */}
        {progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/50">
            <div className="h-full bg-lumina-accent" style={{ width: `${progress}%` }} />
          </div>
        )}

        {/* Active indicator */}
        {isActive && (
          <div className="absolute inset-0 ring-1 ring-inset ring-lumina-accent/50 rounded-lg" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
        <p className={`text-xs font-medium leading-snug line-clamp-2 ${isActive ? 'text-lumina-accent' : 'text-lumina-text'}`}>
          {trimName(file.name, 50)}
        </p>
        {file.size && (
          <p className="text-[10px] text-lumina-muted">
            {(file.size / 1024 / 1024).toFixed(1)} MB
          </p>
        )}
        {cw && cw.position > 10 && (
          <p className="text-[10px] text-lumina-accent">
            {formatTime(cw.position)} watched
          </p>
        )}
      </div>
    </div>
  )
}
