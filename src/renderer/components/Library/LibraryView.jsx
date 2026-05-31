import React, { useEffect, useState } from 'react'
import { FolderOpen, Film, Music, Search } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import { formatTime, trimName, getFileExtColor, formatRelativeTime } from '../../utils/format'

export default function LibraryView() {
  const { history, thumbnails, generateThumbnailFor, playFile, openFolder, openFiles } = usePlayerStore()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [imgErrors, setImgErrors] = useState({})

  useEffect(() => {
    history.slice(0, 20).forEach(h => generateThumbnailFor(h.path))
  }, [history])

  const filtered = history
    .filter(h => {
      const ext = h.path?.split('.').pop().toLowerCase() || ''
      const isVideo = ['mp4','mkv','avi','mov','wmv','flv','webm','m4v','3gp','ts'].includes(ext)
      const isAudio = ['mp3','flac','wav','aac','ogg','m4a','opus'].includes(ext)
      if (filter === 'video' && !isVideo) return false
      if (filter === 'audio' && !isAudio) return false
      if (search && !h.name?.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    .slice(0, 50)

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-lumina-bg">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-lumina-border/40 flex-shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-lumina-text" style={{ fontFamily: '"Clash Display", sans-serif' }}>Library</h1>
          <p className="text-xs text-lumina-muted mt-0.5">{history.length} files in history</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filter tabs */}
          <div className="flex gap-1 bg-lumina-card rounded-lg p-1">
            {['all', 'video', 'audio'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${
                  filter === f ? 'bg-lumina-accent/20 text-lumina-accent' : 'text-lumina-muted hover:text-lumina-text'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-lumina-muted" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search library…"
              className="bg-lumina-card border border-lumina-border rounded-lg pl-8 pr-3 py-2 text-xs text-lumina-text placeholder-lumina-muted focus:outline-none focus:border-lumina-accent/50 w-48 transition-colors"
            />
          </div>

          <button
            onClick={openFolder}
            className="flex items-center gap-2 px-4 py-2 bg-lumina-accent hover:bg-lumina-accent-glow rounded-lg text-white text-xs font-medium transition-all"
          >
            <FolderOpen size={13} />
            Open Folder
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 gap-4 text-lumina-muted">
            <Film size={40} className="opacity-30" />
            <div className="text-center">
              <p className="text-sm">No files yet</p>
              <p className="text-xs mt-1 opacity-70">Open files to start building your library</p>
            </div>
            <button onClick={openFiles} className="px-4 py-2 bg-lumina-card border border-lumina-border rounded-lg text-xs text-lumina-text hover:border-lumina-accent/40 transition-colors">
              Open Files
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map((file) => {
              const ext = file.path?.split('.').pop().toLowerCase() || ''
              const isAudio = ['mp3','flac','wav','aac','ogg','m4a','opus'].includes(ext)
              const thumb = thumbnails[file.path]
              const hasErr = imgErrors[file.path]

              return (
                <div
                  key={file.path}
                  className="video-card group cursor-pointer"
                  onClick={() => playFile({ ...file, ext })}
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-lumina-card rounded-xl overflow-hidden">
                    {!isAudio && thumb && !hasErr ? (
                      <img
                        src={thumb}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={() => setImgErrors(e => ({ ...e, [file.path]: true }))}
                      />
                    ) : isAudio ? (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-lumina-card to-lumina-bg">
                        <Music size={28} className="text-lumina-muted" />
                      </div>
                    ) : (
                      <div className="w-full h-full skeleton" />
                    )}

                    {/* Overlay */}
                    <div className="thumbnail-overlay absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-lumina-accent/90 flex items-center justify-center shadow-lg">
                        <Film size={16} className="text-white ml-0.5" />
                      </div>
                    </div>

                    {/* Ext badge */}
                    <div
                      className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase"
                      style={{ background: getFileExtColor(ext) + '44', color: getFileExtColor(ext) }}
                    >
                      {ext}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-2">
                    <p className="text-xs font-medium text-lumina-text leading-snug line-clamp-2 mb-1">
                      {trimName(file.name || '', 50)}
                    </p>
                    <p className="text-[10px] text-lumina-muted">{formatRelativeTime(file.watchedAt)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
