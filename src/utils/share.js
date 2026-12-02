// Share helpers — native share sheet with clipboard fallback.

export function productUrl(id) {
  return `${window.location.origin}/product/${id}`
}

export async function shareProductLink(product, { priceText = '', toast, copiedMsg } = {}) {
  const url = productUrl(product.id)
  const text = priceText ? `${product.name} — ${priceText}` : product.name
  try {
    if (navigator.share) {
      await navigator.share({ title: product.name, text, url })
      return true
    }
  } catch { /* dismissed or unsupported */ }
  // Open share modal as fallback
  openShareModal({ title: product.name, text, url, toast, copiedMsg })
  return true
}

export async function shareCart(items, { storeName = '', totalText = '', cartUrl, toast, message, copiedMsg } = {}) {
  const url = cartUrl || `${window.location.origin}/cart`
  const lines = items.map((i) => `• ${i.product?.name || ''} ×${i.qty} — ${i.product?.priceText || ''}`.trim())
  const text = [storeName, message, ...lines, totalText && `Total: ${totalText}`, '', url].filter(Boolean).join('\n')
  try {
    if (navigator.share) {
      await navigator.share({ title: storeName || 'Cart', text, url })
      return true
    }
  } catch { /* dismissed or unsupported */ }
  openShareModal({ title: storeName || 'Cart', text, url, toast, copiedMsg })
  return true
}

// Share modal state and component
let shareState = null
const listeners = new Set()

export function getShareState() {
  return shareState
}

export function closeShareModal() {
  shareState = null
  listeners.forEach((fn) => fn(null))
}

function openShareModal(opts) {
  shareState = opts
  listeners.forEach((fn) => fn(opts))
}

export function onShareStateChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
