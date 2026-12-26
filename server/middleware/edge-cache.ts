// اگر صفحه در کش باشد، بدون رندر و بدون دیتابیس همان را برمی گرداند
export default defineEventHandler(async (event) => {
  if (!edgeCacheable(event)) return
  const cache = edgeCache()
  if (!cache) return

  const hit = await cache.match(edgeCacheKey(event))
  if (!hit) return

  const response = new Response(hit.body, hit)
  response.headers.set('x-edge-cache', 'HIT')
  return response
})