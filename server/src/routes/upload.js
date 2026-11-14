import { Router } from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { randomBytes } from 'crypto'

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

router.post('/', (req, res) => {
  try {
    const dataUrl = req.body?.dataUrl
    const match = typeof dataUrl === 'string' && dataUrl.match(/^data:((?:image|video)\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
    if (!match) {
      return res.status(400).json({ error: 'Invalid media payload' })
    }
    const mime = match[1].toLowerCase()
    const isVideo = mime.startsWith('video/')
    const ext = EXT[mime] || (isVideo ? 'mp4' : 'jpg')
    const buf = Buffer.from(match[2], 'base64')
    const max = isVideo ? MAX_VIDEO : MAX_IMAGE
    if (buf.length > max) {
      return res.status(400).json({ error: isVideo ? 'Video too large (max 60MB)' : 'Image too large (max 8MB)' })
    }
    const filename = `${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`
    fs.writeFileSync(path.join(uploadsDir, filename), buf)
    res.status(201).json({ url: `/uploads/${filename}`, filename })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Upload failed' })
  }
})

export default router
