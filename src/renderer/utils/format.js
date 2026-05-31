export function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatFileSize(bytes) {
  if (!bytes) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) { size /= 1024; i++ }
  return `${size.toFixed(1)} ${units[i]}`
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return ''
  const diff = Date.now() - timestamp
  const m = Math.floor(diff / 60000)
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(diff / 86400000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  if (h < 24) return `${h}h ago`
  if (d < 7) return `${d}d ago`
  return new Date(timestamp).toLocaleDateString()
}

export function getVideoType(ext) {
  const video = ['mp4','mkv','avi','mov','wmv','flv','webm','m4v','3gp','ts']
  const audio = ['mp3','flac','wav','aac','ogg','m4a','opus']
  if (video.includes(ext)) return 'video'
  if (audio.includes(ext)) return 'audio'
  return 'unknown'
}

export function getFileExtColor(ext) {
  const colors = {
    mp4: '#6c63ff', mkv: '#ff6b6b', avi: '#ffd166',
    mov: '#06d6a0', mp3: '#118ab2', flac: '#ef476f',
    wav: '#26c6da', webm: '#ab47bc',
  }
  return colors[ext] || '#6b6b80'
}

export function trimName(name, maxLen = 40) {
  const noExt = name.replace(/\.[^.]+$/, '')
  if (noExt.length <= maxLen) return noExt
  return noExt.substring(0, maxLen) + '…'
}

export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}
