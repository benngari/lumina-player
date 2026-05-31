import React, { useEffect, useCallback } from 'react'
import { usePlayerStore } from './store/playerStore'
import TitleBar from './components/Player/TitleBar'
import PlayerView from './components/Player/PlayerView'
import LibraryView from './components/Library/LibraryView'
import HistoryView from './components/Library/HistoryView'
import Sidebar from './components/Sidebar/Sidebar'
import DropZone from './components/Overlays/DropZone'
import NavBar from './components/Player/NavBar'

export default function App() {
  const { activeView, loadHistory, handleDrop } = usePlayerStore()

  useEffect(() => {
    loadHistory()
  }, [])

  // Global drag-and-drop
  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDropEvent = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    const files = Array.from(e.dataTransfer.files)
      .filter(f => /\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v|3gp|ts|mp3|flac|wav|aac|ogg|m4a|opus)$/i.test(f.name))
      .map(f => ({ path: f.path, name: f.name, ext: f.name.split('.').pop().toLowerCase() }))
    if (files.length > 0) handleDrop(files)
  }, [handleDrop])

  return (
    <div
      className="flex flex-col h-screen w-screen bg-lumina-bg overflow-hidden"
      onDragOver={handleDragOver}
      onDrop={handleDropEvent}
    >
      <TitleBar />

      <div className="flex flex-1 overflow-hidden">
        <NavBar />

        <main className="flex flex-1 overflow-hidden">
          {activeView === 'player' && (
            <div className="flex flex-1 overflow-hidden">
              <PlayerView />
              <Sidebar />
            </div>
          )}
          {activeView === 'library' && <LibraryView />}
          {activeView === 'history' && <HistoryView />}
        </main>
      </div>

      <DropZone />
    </div>
  )
}
