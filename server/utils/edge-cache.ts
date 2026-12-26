import type { H3Event } from 'h3'

// کش لبه ی Cloudflare؛ در حالت dev معمولی وجود ندارد و null برمی گرداند
export function edgeCache(): Cache | null {
  return (globalThis as any).caches?.default ?? null
}

// فقط صفحه های عمومی برای بازدیدکننده ی بی نام (نه پنل، نه API، نه فایلها، نه کاربر واردشده)
export function edgeCacheable(event: H3Event) {
  if (event.method !== 'GET') return false
  const path = getRequestURL(event).pathname
  if (/^\/(admin|api|_nuxt|img|__nuxt)/.test(path)) return false
  if (/\.[a-z0-9]+$/i.test(path)) return false
  if (getRequestHeader(event, 'cookie')?.includes('nuxt-session')) return false
  return true
}

// کلید کش فقط مسیر است (پارامترهای تبلیغاتی ?utm صفحه ی جدید نمی سازند)
export function edgeCacheKey(event: H3Event) {
  const url = getRequestURL(event)
  return new Request(`${url.origin}${url.pathname}`)
}