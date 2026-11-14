import React from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import Icon from './Icons.jsx'
import { videoEmbedUrl, videoThumb, videoKind } from '../utils/video.js'

function VideoThumb({ item }) {
  const thumb = videoThumb(item.url, item.poster)
  const kind = videoKind(item.url)
  return (
    <span className="relative block h-full w-full bg-midnight-950">
      {thumb ? (
        <img src={thumb} alt="" className="h-full w-full object-cover" />
      ) : kind === 'file' ? (
        <video src={item.url} muted preload="metadata" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-white/50">
          <Icon name="video" size={22} />
        </span>
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-midnight-900/80 text-white ring-1 ring-white/40">
          <Icon name="play" size={11} className="ms-px fill-current" />
        </span>
      </span>
      {kind !== 'file' && (
        <span className="absolute bottom-1 start-1 rounded bg-red-600/90 px-1 py-px text-[8px] font-black uppercase tracking-wide text-white">
          {kind === 'youtube' ? 'YT' : 'VM'}
        </span>
      )}
    </span>
  )
}

function ThumbButton({ item, active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-colors ${active ? 'border-brand-500' : 'border-transparent hover:border-slate-200'}`}
    >
      {item.type === 'video' ? <VideoThumb item={item} /> : <img src={item.src} alt="" className="w-full h-full object-cover" />}
    </button>
  )
}

function MainVideo({ item, alt }) {
  const embed = videoEmbedUrl(item.url)
  if (embed) {
    return (
      <iframe
        key={item.url}
        src={`${embed}${embed.includes('?') ? '&' : '?'}autoplay=1`}
        title={alt}
        className="absolute inset-0 h-full w-full bg-black"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    )
  }
  return (
    <video
      key={item.url}
      src={item.url}
      poster={item.poster || undefined}
      controls
      autoPlay
      muted
      loop
      playsInline
      className="absolute inset-0 h-full w-full bg-black object-contain"
    />
  )
}

/**
 * Mixed media gallery — images and videos share one thumbnail rail and stage.
 * media: [{ type:'image', src } | { type:'video', url, poster }]
 */
export default function ProductGallery({ media, index, onSelect, alt, resetKey = '', topBadge, bottomBadge }) {
  const { t } = useTranslation()
  const items = Array.isArray(media) ? media.filter(Boolean) : []
  const safeIndex = Math.min(Math.max(index || 0, 0), Math.max(items.length - 1, 0))
  const current = items[safeIndex]
  if (!current) return null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4">
        <div className="hidden sm:flex flex-col gap-3 overflow-y-auto max-h-[520px] no-scrollbar">
          {items.map((item, i) => (
            <ThumbButton
              key={`${resetKey}-${i}`}
              item={item}
              active={i === safeIndex}
              onClick={() => onSelect(i)}
              label={item.type === 'video' ? t('products.video', { defaultValue: 'Video' }) : alt}
            />
          ))}
        </div>

        <motion.div
          key={`${resetKey}-${safeIndex}`}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="flex-1 relative rounded-3xl overflow-hidden bg-slate-100 aspect-square"
        >
          {current.type === 'video' ? (
            <MainVideo item={current} alt={alt} />
          ) : (
            <img src={current.src} alt={alt} className="w-full h-full object-cover" />
          )}
          {topBadge}
          {current.type !== 'video' && bottomBadge}
          {items.length > 1 && (
            <span className="absolute bottom-4 end-4 rounded-full bg-midnight-900/75 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm" dir="ltr">
              {safeIndex + 1} / {items.length}
            </span>
          )}
          {current.type === 'video' && (
            <span className="absolute top-4 end-4 flex items-center gap-1.5 rounded-full bg-midnight-900/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              <Icon name="play" size={9} className="fill-current" />
              {t('products.video', { defaultValue: 'Video' })}
            </span>
          )}
        </motion.div>
      </div>

      {items.length > 1 && (
        <div className="flex sm:hidden gap-3 overflow-x-auto pb-1 no-scrollbar">
          {items.map((item, i) => (
            <ThumbButton
              key={`m-${resetKey}-${i}`}
              item={item}
              active={i === safeIndex}
              onClick={() => onSelect(i)}
              label={item.type === 'video' ? t('products.video', { defaultValue: 'Video' }) : alt}
            />
          ))}
        </div>
      )}
    </div>
  )
}
