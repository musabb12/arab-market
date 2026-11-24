import { Router } from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { randomBytes } from 'crypto'
import { authRequired } from '../middleware.js'

const router = Router()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const uploadsDir = path.join(__dirname, '../../uploads')

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

const EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-m4v': 'm4v',
  'video/ogg': 'ogv'
}

const MAX_IMAGE = 8 * 1024 * 1024
const MAX_VIDEO = 60 * 1024 * 1024
const MAX_UPLOADS_PER_USER = 200

// Verify real file signatures so a declared MIME can't smuggle other content.
function sniff(buf, isVideo) {
  const h = buf.subarray(0, 16)
  const ascii = (a, b) => h.subarray(a, b).toString('latin1')
  const image =
    (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) || // jpg
    (h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47) || // png
    (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') || // webp
    ascii(0, 4) === 'GIF8' // gif
  const video =
    ascii(4, 8) === 'ftyp' || // mp4 / mov / m4v
    (h[0] === 0x1a && h[1] === 0x45 && h[2] === 0xdf && h[3] === 0xa3) || // webm (EBML)
    ascii(0, 4) === 'OggS' // ogv
  return isVideo ? video : image
}

const uploadCounts = new Map()

router.post('/', authRequired, (req, res) => {
  try {
    const key = req.user.sub
    const count = (uploadCounts.get(key) || 0) + 1
    uploadCounts.set(key, count)
    if (count > MAX_UPLOADS_PER_USER && !['admin', 'manager'].includes(req.user.role)) {
      return res.status(429).json({ error: 'Upload quota reached' })
    }

    const dataUrl = req.body?.dataUrl
    const match = typeof dataUrl === 'string' && dataUrl.match(/^data:((?:image|video)\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
    if (!match) {
      return res.status(400).json({ error: 'Invalid media payload' })
    }
    const mime = match[1].toLowerCase()
    const isVideo = mime.startsWith('video/')
    const buf = Buffer.from(match[2], 'base64')
    const max = isVideo ? MAX_VIDEO : MAX_IMAGE
    if (buf.length > max) {
      return res.status(400).json({ error: isVideo ? 'Video too large (max 60MB)' : 'Image too large (max 8MB)' })
    }
    if (!sniff(buf, isVideo)) {
      return res.status(400).json({ error: 'File content does not match a supported media type' })
    }
    const ext = EXT[mime] || (isVideo ? 'mp4' : 'jpg')
    const filename = `${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`
    fs.writeFileSync(path.join(uploadsDir, filename), buf)
    res.status(201).json({ url: `/uploads/${filename}`, filename })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Upload failed' })
  }
})

export default router
