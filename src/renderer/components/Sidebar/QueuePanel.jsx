import React from 'react'
import { X, GripVertical, Play } from 'lucide-react'
import { usePlayerStore } from '../../store/playerStore'
import { trimName, getFileExtColor } from '../../utils/format'

export default function QueuePanel() {
  const { queue, queueIndex, playQueueItem, removeFromQueue } = usePlayerStore()

  if (queue.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-lumina-muted text-xs gap-2">
        <span>Queue is empty</span>
        <span className="text-[10px] opacity-60">Open files or a folder to add items</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1 py-1">
      <div className="text-[10px] text-lumina-muted uppercase tracking-wider px-1 mb-1 font-medium">
        {queue.length} items · Playing {queueIndex + 1}
      </div>
      {queue.map((file, idx) => (
        <div
          key={`${file.path}-${idx}`}
          className={`flex items-center gap-2 px-2 py-2 rounded-lg group cursor-pointer transition-all ${
            idx === queueIndex
              ? 'bg-lumina-accent/15 border border-lumina-accent/20'
              : 'hover:bg-lumina-card'
          }`}
          onClick={() => playQueueItem(idx)}
        >
          <span className="text-[10px] text-lumina-muted w-4 text-right font-mono flex-shrink-0">
            {idx + 1}
          </span>

          <div
            className="w-1.5 h-3 rounded-full flex-shrink-0"
            style={{ background: getFileExtColor(file.ext) }}
          />

          <span className={`flex-1 text-xs leading-snug truncate ${
            idx === queueIndex ? 'text-lumina-accent font-medium' : 'text-lumina-text'
          }`}>
            {trimName(file.name, 35)}
          </span>

          {idx === queueIndex && (
            <Play size={10} className="text-lumina-accent flex-shrink-0" fill="currentColor" />
          )}

          <button
            onClick={e => { e.stopPropagation(); removeFromQueue(idx) }}
            className="opacity-0 group-hover:opacity-100 text-lumina-muted hover:text-lumina-danger transition-all flex-shrink-0"
          >
            <X size={12} />
          </button>
        </div>
      ))}
    </div>
  )
}
