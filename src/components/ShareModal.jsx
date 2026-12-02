import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icons.jsx'
import { closeShareModal, onShareStateChange } from '../utils/share.js'

// Modern share modal with WhatsApp, Telegram, Facebook, X, Copy options.
export default function ShareModal() {
  const { t } = useTranslation()
  const { toast } = useStore()
  const [data, setData] = useState(null)

  useEffect(() => {
    const unsub = onShareStateChange(setData)
    return unsub
  }, [])

  if (!data) return null

  const { title, text, url, toast: externalToast, copiedMsg } = data
  const fullText = `${text}\n${url}`

  const platforms = [
    {
      name: 'WhatsApp',
      icon: 'messageCircle',
      color: 'bg-emerald-500',
      share: () => window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`, '_blank')
    },
    {
      name: 'Telegram',
      icon: 'send',
      color: 'bg-sky-500',
      share: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank')
    },
    {
      name: 'Facebook',
      icon: 'facebook',
      color: 'bg-blue-600',
      share: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
    },
    {
      name: 'X',
      icon: 'twitter',
      color: 'bg-slate-900',
      share: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank')
    },
    {
      name: 'Instagram',
      icon: 'instagram',
      color: 'bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400',
      share: () => window.open(`https://www.instagram.com/`, '_blank')
    },
    {
      name: 'Snapchat',
      icon: 'camera',
      color: 'bg-yellow-400',
      share: () => window.open(`https://www.snapchat.com/scan`, '_blank')
    },
    {
      name: t('common.copy'),
      icon: 'copy',
      color: 'bg-slate-100 text-slate-700',
      share: async () => {
        try {
          await navigator.clipboard.writeText(fullText)
          if (externalToast && copiedMsg) externalToast(copiedMsg)
          else toast(copiedMsg || t('common.linkCopied'))
          closeShareModal()
        } catch { /* noop */ }
      }
    }
  ]

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full sm:max-w-md bg-white sm:rounded-3xl rounded-t-3xl shadow-lift overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-0 fade-in duration-300">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-midnight-900">{t('common.share')}</h3>
          <button onClick={closeShareModal} className="p-2 -mr-2 text-slate-400 hover:text-midnight-900 transition-colors rounded-full hover:bg-slate-100">
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-sm text-slate-500 mb-5 line-clamp-2">{title}</p>

          {/* Platforms grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {platforms.map((p) => (
              <button
                key={p.name}
                onClick={p.share}
                className="flex items-center gap-3 p-4 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all active:scale-[0.98]"
              >
                <div className={`h-11 w-11 rounded-xl ${p.color} flex items-center justify-center text-white shadow-sm shrink-0`}>
                  <Icon name={p.icon} size={22} />
                </div>
                <span className="text-sm font-semibold text-midnight-900">{p.name}</span>
              </button>
            ))}
          </div>

          {/* Preview */}
          <div className="mt-5 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">{t('common.preview')}</p>
            <p className="text-xs text-slate-600 line-clamp-3 whitespace-pre-wrap">{fullText}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
