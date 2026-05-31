import React from 'react'
import { Play, Library, Clock, Settings, FolderOpen } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'

const NAV_ITEMS = [
  { id: 'player', icon: Play, label: 'Player' },
  { id: 'library', icon: Library, label: 'Library' },
  { id: 'history', icon: Clock, label: 'History' },
]

export default function NavBar() {
  const { activeView, setActiveView, openFiles, openFolder } = usePlayerStore()

  return (
    <nav className="w-14 flex flex-col items-center py-3 gap-1 bg-lumina-surface/50 border-r border-lumina-border/40 flex-shrink-0">
      {NAV_ITEMS.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => setActiveView(id)}
          data-tooltip={label}
          className={`
            w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 relative
            ${activeView === id
              ? 'bg-lumina-accent/20 text-lumina-accent'
              : 'text-lumina-muted hover:text-lumina-text hover:bg-white/5'
            }
          `}
        >
          <Icon size={18} />
          {activeView === id && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-lumina-accent rounded-r-full" />
          )}
        </button>
      ))}

      <div className="flex-1" />

      <button
        onClick={openFiles}
        data-tooltip="Open Files"
        className="w-10 h-10 rounded-xl flex items-center justify-center text-lumina-muted hover:text-lumina-text hover:bg-white/5 transition-all"
      >
        <FolderOpen size={18} />
      </button>
    </nav>
  )
}
