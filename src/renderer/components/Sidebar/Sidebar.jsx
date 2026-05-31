import React, { useEffect } from 'react'
import { FolderOpen, Search, List, X, ChevronRight } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import VideoCard from './VideoCard'
import QueuePanel from './QueuePanel'

const TABS = [
  { id: 'folder', icon: FolderOpen, label: 'Folder' },
  { id: 'search', icon: Search, label: 'Search' },
]

export default function Sidebar() {
  const {
    showSidebar, showQueue, toggleSidebar,
    sidebarView, setSidebarView,
    folderFiles, searchResults, searchQuery,
    searchFiles, currentFile, queue, queueIndex,
    generateThumbnailFor, thumbnails,
  } = usePlayerStore()

  // Generate thumbnails for visible files
  useEffect(() => {
    const files = sidebarView === 'search' ? searchResults : folderFiles
    files.slice(0, 10).forEach(f => generateThumbnailFor(f.path))
  }, [folderFiles, searchResults, sidebarView])

  if (!showSidebar) return (
    <button
      onClick={toggleSidebar}
      className="w-6 flex items-center justify-center bg-lumina-surface/50 border-l border-lumina-border/40 text-lumina-muted hover:text-lumina-text transition-colors"
    >
      <ChevronRight size={14} />
    </button>
  )

  const displayFiles = sidebarView === 'search' ? searchResults : folderFiles

  return (
    <aside className="w-72 flex flex-col bg-lumina-surface/60 border-l border-lumina-border/40 animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 flex-shrink-0">
        <div className="flex gap-1">
          {TABS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setSidebarView(id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sidebarView === id
                  ? 'bg-lumina-accent/20 text-lumina-accent'
                  : 'text-lumina-muted hover:text-lumina-text'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
          <button
            onClick={() => setSidebarView('queue')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              sidebarView === 'queue'
                ? 'bg-lumina-accent/20 text-lumina-accent'
                : 'text-lumina-muted hover:text-lumina-text'
            }`}
          >
            <List size={13} />
            Queue {queue.length > 0 && <span className="text-[10px] bg-lumina-accent/30 text-lumina-accent px-1 rounded">{queue.length}</span>}
          </button>
        </div>

        <button onClick={toggleSidebar} className="text-lumina-muted hover:text-lumina-text p-1 rounded transition-colors">
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Search input */}
      {sidebarView === 'search' && (
        <div className="px-3 pb-2 flex-shrink-0">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-lumina-muted" />
            <input
              type="text"
              placeholder="Search files…"
              value={searchQuery}
              onChange={e => searchFiles(e.target.value)}
              className="w-full bg-lumina-card border border-lumina-border rounded-lg pl-8 pr-8 py-2 text-xs text-lumina-text placeholder-lumina-muted focus:outline-none focus:border-lumina-accent/50 transition-colors"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => searchFiles('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-lumina-muted hover:text-lumina-text"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {sidebarView === 'queue' ? (
          <QueuePanel />
        ) : displayFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-lumina-muted text-xs gap-2">
            {sidebarView === 'search'
              ? searchQuery ? 'No results found' : 'Type to search…'
              : 'Open a folder to see files'
            }
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {displayFiles.map((file) => (
              <VideoCard
                key={file.path}
                file={file}
                thumbnail={thumbnails[file.path]}
                isActive={currentFile?.path === file.path}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
