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
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    if (toast && copiedMsg) toast(copiedMsg)
    return true
  } catch {
    return false
  }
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
  try {
    await navigator.clipboard.writeText(text)
    if (toast && copiedMsg) toast(copiedMsg)
    return true
  } catch {
    return false
  }
}
