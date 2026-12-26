// بعد از رندر موفق صفحه، آن را برای ۲ دقیقه در کش لبه ذخیره می کند
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:response', (response, { event }) => {
    if (response.statusCode !== 200 || typeof response.body !== 'string') return
    if (!edgeCacheable(event)) return

    const headers = response.headers as Record<string, string>
    if (headers['set-cookie']) return
    headers['cache-control'] = 'public, max-age=0, s-maxage=120'

    const cache = edgeCache()
    if (!cache) return
    const stored = new Response(response.body, {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': headers['cache-control'] }
    })
    event.context.cloudflare?.context?.waitUntil?.(cache.put(edgeCacheKey(event), stored))
  })
})