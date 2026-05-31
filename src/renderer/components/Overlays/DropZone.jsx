import React, { useState, useEffect } from 'react'
import { Upload } from 'lucide-react'

export default function DropZone() {
  const [active, setActive] = useState(false)
  const [counter, setCounter] = useState(0)

  useEffect(() => {
    const onEnter = (e) => {
      if (e.dataTransfer.types.includes('Files')) {
        setCounter(c => c + 1)
        setActive(true)
      }
    }
    const onLeave = () => {
      setCounter(c => {
        const next = c - 1
        if (next <= 0) setActive(false)
        return next
      })
    }
    const onDrop = () => { setActive(false); setCounter(0) }

    window.addEventListener('dragenter', onEnter)
    window.addEventListener('dragleave', onLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragenter', onEnter)
      window.removeEventListener('dragleave', onLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [])

  if (!active) return null

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      <div className="absolute inset-4 rounded-2xl border-2 border-dashed border-lumina-accent/60 bg-lumina-accent/5 flex flex-col items-center justify-center gap-3 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-lumina-accent/20 flex items-center justify-center">
          <Upload size={28} className="text-lumina-accent animate-bounce" />
        </div>
        <p className="text-lumina-accent font-semibold text-lg">Drop to play</p>
        <p className="text-lumina-muted text-sm">Video and audio files supported</p>
      </div>
    </div>
  )
}
