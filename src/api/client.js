const API_BASE = import.meta.env.VITE_API_URL || '/api'

function getToken() {
  try {
    return localStorage.getItem('lumina_token') || ''
  } catch {
    return ''
  }
}

export function setToken(token) {
  if (token) localStorage.setItem('lumina_token', token)
  else localStorage.removeItem('lumina_token')
}

export function getStoredToken() {
  return getToken()
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body: options.body != null ? JSON.stringify(options.body) : undefined
    })
  } catch (networkErr) {
    const err = new Error(networkErr?.message || 'Network error')
    err.offline = true
    throw err
  }

  const text = await res.text()
  const contentType = res.headers.get('content-type') || ''
  // Netlify SPA fallback / Vite proxy crash often return HTML or empty 5xx.
  if (contentType.includes('text/html') || /^\s*</.test(text) || (res.status >= 500 && !text.trim())) {
    const err = new Error('API unavailable')
    err.status = res.status
    err.offline = true
    throw err
  }

  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    const err = new Error(text || 'Invalid JSON response')
    err.status = res.status
    throw err
  }

  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : data?.error?.formErrors?.[0] ||
          (data?.error?.fieldErrors && Object.values(data.error.fieldErrors).flat()[0]) ||
          data?.message ||
          `HTTP ${res.status}`
    const err = new Error(message)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

/** True when the store API can't be reached (network error, wrong server, or server crash). */
export function isApiUnavailable(err) {
  if (!err) return false
  if (err.offline || !err.status) return true
  return err.status === 404 || err.status >= 500
}

export const api = {
  health: () => request('/health'),
  catalog: () => request('/catalog'),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  updateMe: (body) => request('/auth/me', { method: 'PATCH', body }),
  forgotPassword: (body) => request('/auth/forgot-password', { method: 'POST', body }),
  checkout: (body) => request('/checkout', { method: 'POST', body }),
  myOrders: () => request('/orders/mine'),
  getOrder: (id) => request(`/orders/${id}`),
  orderBySession: (sessionId) => request(`/orders/by-session/${sessionId}`),
  trackOrder: (body) => request('/track', { method: 'POST', body }),
  applySeller: (body) => request('/seller/apply', { method: 'POST', body }),
  sellerMe: () => request('/seller/me'),
  createSellerProduct: (body) => request('/seller/products', { method: 'POST', body }),
  updateSellerProduct: (id, body) => request(`/seller/products/${id}`, { method: 'PATCH', body }),
  deleteSellerProduct: (id) => request(`/seller/products/${id}`, { method: 'DELETE' }),
  adminOverview: () => request('/admin/overview'),
  adminProducts: () => request('/admin/products'),
  adminCreateProduct: (body) => request('/admin/products', { method: 'POST', body }),
  adminUpdateProduct: (id, body) => request(`/admin/products/${id}`, { method: 'PATCH', body }),
  adminDeleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
  adminSellers: () => request('/admin/sellers'),
  adminUpdateSeller: (id, body) => request(`/admin/sellers/${id}`, { method: 'PATCH', body }),
  adminOrders: () => request('/admin/orders'),
  adminUpdateOrder: (id, body) => request(`/admin/orders/${id}`, { method: 'PATCH', body }),
  adminUsers: () => request('/admin/users'),
  coupon: (code) => request(`/coupons/${encodeURIComponent(code)}`),
  adminCoupons: () => request('/admin/coupons'),
  adminCreateCoupon: (body) => request('/admin/coupons', { method: 'POST', body }),
  adminUpdateCoupon: (id, body) => request(`/admin/coupons/${id}`, { method: 'PATCH', body }),
  adminDeleteCoupon: (id) => request(`/admin/coupons/${id}`, { method: 'DELETE' }),
  adminDispatches: () => request('/admin/dispatches'),
  adminCreateDispatch: (body) => request('/admin/dispatches', { method: 'POST', body }),
  adminDeleteDispatch: (id) => request(`/admin/dispatches/${id}`, { method: 'DELETE' }),
  siteContent: () => request('/site-content'),
  adminSaveSiteContent: (content) => request('/admin/site-content', { method: 'PATCH', body: { content } })
}

export default api
