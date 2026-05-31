import React from 'react'
import { Clock, Trash2, Play } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import { formatRelativeTime, trimName, getFileExtColor } from '../../utils/format'

export default function HistoryView() {
  const { history, clearHistory, playFile, thumbnails } = usePlayerStore()

  // Group by date
  const groups = history.reduce((acc, item) => {
    const d = new Date(item.watchedAt)
    const label = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : d.toLocaleDateString()
    if (!acc[label]) acc[label] = []
    acc[label].push(item)
    return acc
  }, {})

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-lumina-bg">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-lumina-border/40 flex-shrink-0">
        <div>
          <h1 className="text-xl font-semibold text-lumina-text" style={{ fontFamily: '"Clash Display", sans-serif' }}>
            Watch History
          </h1>
          <p className="text-xs text-lumina-muted mt-0.5">{history.length} entries</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-2 px-3 py-2 text-lumina-muted hover:text-lumina-danger hover:bg-lumina-danger/10 rounded-lg text-xs transition-all"
          >
            <Trash2 size={13} />
            Clear All
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 gap-3 text-lumina-muted">
            <Clock size={40} className="opacity-30" />
            <p className="text-sm">No watch history yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {Object.entries(groups).map(([label, items]) => (
              <div key={label}>
                <h2 className="text-xs text-lumina-muted uppercase tracking-wider mb-3 font-medium">{label}</h2>
                <div className="flex flex-col gap-1">
                  {items.map((item, idx) => {
                    const ext = item.path?.split('.').pop().toLowerCase() || ''
                    return (
                      <div
                        key={`${item.path}-${idx}`}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-lumina-card cursor-pointer group transition-all"
                        onClick={() => playFile({ ...item, ext })}
                      >
                        {/* Thumbnail */}
                        <div className="w-20 h-12 rounded-lg overflow-hidden bg-lumina-card flex-shrink-0 relative">
                          {thumbnails[item.path] ? (
                            <img src={thumbnails[item.path]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ background: getFileExtColor(ext) }}
                              />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Play size={14} className="text-white" fill="white" />
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-lumina-text font-medium truncate">
                            {trimName(item.name || '', 60)}
                          </p>
                          <p className="text-xs text-lumina-muted mt-0.5">{formatRelativeTime(item.watchedAt)}</p>
                        </div>

                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-bold flex-shrink-0"
                          style={{ background: getFileExtColor(ext) + '33', color: getFileExtColor(ext) }}
                        >
                          {ext}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function isToday(d) {
  const n = new Date()
  return d.getDate() === n.getDate() && d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear()
}

function isYesterday(d) {
  const y = new Date(); y.setDate(y.getDate() - 1)
  return d.getDate() === y.getDate() && d.getMonth() === y.getMonth() && d.getFullYear() === y.getFullYear()
}
