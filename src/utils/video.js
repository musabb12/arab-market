/** Product video helpers: provider detection, embed URLs and thumbnails. */

const YT_RE = /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/

export function youtubeId(url) {
  const m = String(url || '').match(YT_RE)
  return m ? m[1] : null
}

export function vimeoId(url) {
  const m = String(url || '').match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return m ? m[1] : null
}

/** 'youtube' | 'vimeo' | 'file' */
export function videoKind(url) {
  if (youtubeId(url)) return 'youtube'
  if (vimeoId(url)) return 'vimeo'
  return 'file'
}

/** Iframe embed URL for YouTube/Vimeo; null for direct video files. */
export function videoEmbedUrl(url) {
  const yt = youtubeId(url)
  if (yt) return `https://www.youtube.com/embed/${yt}?rel=0`
  const vm = vimeoId(url)
  if (vm) return `https://player.vimeo.com/video/${vm}`
  return null
}

/** Best-effort thumbnail: explicit poster, YouTube thumb, or null (video first frame). */
export function videoThumb(url, poster) {
  if (poster) return poster
  const yt = youtubeId(url)
  if (yt) return `https://img.youtube.com/vi/${yt}/hqdefault.jpg`
  return null
}

/** Normalize stored shapes (string | { url, poster }) → [{ url, poster }]. */
export function normalizeVideos(input) {
  const list = Array.isArray(input) ? input : []
  return list
    .map((v) => (typeof v === 'string' ? { url: v } : v))
    .filter((v) => v && typeof v.url === 'string' && v.url.trim())
    .map((v) => ({ url: v.url.trim(), poster: v.poster || '' }))
}
