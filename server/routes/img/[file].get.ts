import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const match = /^(\d+)-(440|850)\.webp$/.exec(getRouterParam(event, 'file') ?? '')
  if (!match) throw createError({ statusCode: 404 })

  const id = Number(match[1])
  const column = match[2] === '440' ? 'small' : 'large'
  const etag = `"img-${id}-${match[2]}"`
  const forever = 'public, max-age=31536000, immutable'

  // تصویر هر شناسه هرگز عوض نمی شود، پس بدون رفتن سراغ دیتابیس 304 می دهیم
  if (getRequestHeader(event, 'if-none-match') === etag) {
    setHeaders(event, { etag, 'cache-control': forever })
    setResponseStatus(event, 304)
    return ''
  }

  const { images } = schema
  const [row] = await useDB(event).select({ data: images[column] }).from(images).where(eq(images.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404 })

  const binary = atob(row.data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

  setHeaders(event, { etag, 'cache-control': forever })
  return send(event, bytes, 'image/webp')
})