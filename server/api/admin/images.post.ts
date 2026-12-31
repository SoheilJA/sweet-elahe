export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>

  // فایل WebP در base64 همیشه با UklGR شروع می شود
  const isWebp = (v: unknown): v is string => typeof v === 'string' && v.startsWith('UklGR') && v.length <= 600_000
  const isSize = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0 && (v as number) <= 4000

  if (!isWebp(body.small) || !isWebp(body.large) || !isSize(body.width) || !isSize(body.height)) {
    throw createError({ statusCode: 400, message: 'تصویر نامعتبر یا بسیار حجیم است' })
  }
  const alt = typeof body.alt === 'string' ? body.alt.trim().slice(0, 200) : ''

  const db = useDB(event)
  const [[row]] = await db.batch([
    db.insert(schema.images)
      .values({ alt, width: body.width, height: body.height, small: body.small, large: body.large })
      .returning({ id: schema.images.id }),
    touchContent(db)
  ])
  return row
})