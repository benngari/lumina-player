import React, { useRef, useEffect, useCallback } from 'react'
import { usePlayerStore } from '../../store/playerStore'

const api = window.electronAPI

export default function VideoElement() {
  const videoRef = useRef(null)
  const saveTimer = useRef(null)

  const {
    currentFile, isPlaying, volume, isMuted, playbackSpeed,
    subtitleTrack, continueWatching,
    setPlaying, setDuration, setCurrentTime, setBuffering,
    saveContinueWatching, playNext,
  } = usePlayerStore()

  // Load video when file changes
  useEffect(() => {
    const video = videoRef.current
    if (!video || !currentFile) return

    // Use lumina:// protocol or direct file:// URL
    const src = `file:///${currentFile.path.replace(/\\/g, '/')}`
    video.src = src
    video.load()

    // Restore position after metadata loads
    const onMeta = () => {
      const cw = continueWatching[currentFile.path]
      if (cw && cw.position > 10 && cw.position < video.duration - 10) {
        video.currentTime = cw.position
      }
    }
    video.addEventListener('loadedmetadata', onMeta, { once: true })
    return () => video.removeEventListener('loadedmetadata', onMeta)
  }, [currentFile?.path])

  // Sync play/pause
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying) video.play().catch(() => {})
    else video.pause()
  }, [isPlaying])

  // Sync volume
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = isMuted ? 0 : volume / 100
  }, [volume, isMuted])

  // Sync playback speed
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = playbackSpeed
  }, [playbackSpeed])

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    setCurrentTime(video.currentTime)

    // Save position every 5 seconds
    if (!saveTimer.current) {
      saveTimer.current = setInterval(() => {
        if (video && video.duration) {
          saveContinueWatching(video.currentTime, video.duration)
        }
      }, 5000)
    }
  }, [setCurrentTime, saveContinueWatching])

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    setDuration(video.duration)
    setBuffering(false)
    if (isPlaying) video.play().catch(() => {})
  }, [setDuration, setBuffering, isPlaying])

  const handleEnded = useCallback(() => {
    setPlaying(false)
    if (saveTimer.current) { clearInterval(saveTimer.current); saveTimer.current = null }
    playNext()
  }, [setPlaying, playNext])

  const handleWaiting = () => setBuffering(true)
  const handleCanPlay = () => setBuffering(false)
  const handlePlay = () => setPlaying(true)
  const handlePause = () => setPlaying(false)

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      const { isPlaying, setPlaying, volume, setVolume, currentTime, duration } = usePlayerStore.getState()
      const video = videoRef.current
      if (!video) return

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          setPlaying(!isPlaying)
          break
        case 'ArrowLeft':
          e.preventDefault()
          video.currentTime = Math.max(0, video.currentTime - 5)
          break
        case 'ArrowRight':
          e.preventDefault()
          video.currentTime = Math.min(video.duration, video.currentTime + 5)
          break
        case 'ArrowUp':
          e.preventDefault()
          setVolume(Math.min(100, volume + 5))
          break
        case 'ArrowDown':
          e.preventDefault()
          setVolume(Math.max(0, volume - 5))
          break
        case 'KeyF':
          api.windowFullscreen()
          break
        case 'KeyM':
          usePlayerStore.getState().toggleMute()
          break
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Expose seek to store
  useEffect(() => {
    usePlayerStore.setState({
      seek: (time) => {
        const video = videoRef.current
        if (video) video.currentTime = time
      }
    })
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearInterval(saveTimer.current)
    }
  }, [])

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        className="max-w-full max-h-full"
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onWaiting={handleWaiting}
        onCanPlay={handleCanPlay}
        onPlay={handlePlay}
        onPause={handlePause}
        crossOrigin="anonymous"
        playsInline
      >
        {subtitleTrack && (
          <track
            kind="subtitles"
            src={`file:///${subtitleTrack.replace(/\\/g, '/')}`}
            default
          />
        )}
      </video>
    </div>
  )
}
