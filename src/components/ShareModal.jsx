import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icons.jsx'
import { closeShareModal } from '../utils/share.js'

// Modern share modal with WhatsApp, Telegram, Facebook, X, Copy options.
export default function ShareModal() {
  const { t } = useTranslation()
  const { toast } = useStore()
  const [data, setData] = useState(null)

  useEffect(() => {
    const { onShareStateChange } = require('../utils/share.js')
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
      name: t('common.copy'),
      icon: 'copy',
      color: 'bg-slate-200 text-slate-700',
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-lift overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-midnight-900">{t('common.share')}</h3>
          <button onClick={closeShareModal} className="p-2 text-slate-400 hover:text-midnight-900 transition-colors">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="p-6">
          <p className="text-sm text-slate-500 mb-4 line-clamp-2">{title}</p>
          <div className="grid grid-cols-5 gap-3">
            {platforms.map((p) => (
              <button
                key={p.name}
                onClick={p.share}
                className="flex flex-col items-center gap-2"
              >
                <div className={`h-12 w-12 rounded-2xl ${p.color} flex items-center justify-center text-white shadow-sm transition-transform active:scale-95`}>
                  <Icon name={p.icon} size={20} />
                </div>
                <span className="text-[10px] font-medium text-slate-600">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
