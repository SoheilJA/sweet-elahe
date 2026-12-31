import { eq, inArray, sql } from 'drizzle-orm'
import { isImageSetting } from '#shared/utils/settings-meta'

// اعداد فارسی و عربی شماره تلفن را به لاتین تبدیل می کند
function normalize(key: string, value: string) {
  let v = value.trim()
  if (key === 'phone' || key === 'whatsapp') {
    v = v
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\s\-()]/g, '')
  }
  return v
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody<{ values?: Record<string, unknown> }>(event)
  const entries = Object.entries(body?.values ?? {})
  if (!entries.length) return { updated: 0 }

  const db = useDB(event)
  const { settings, images } = schema
  const rows = await db.select({ key: settings.key }).from(settings).where(editableSettings())
  const existing = new Set(rows.map((r) => r.key))
  const imageIds = new Set<number>()
  const invalidImage = () => createError({ statusCode: 400, message: 'تصویر انتخاب شده معتبر نیست' })

  const updates = entries.flatMap(([key, raw]) => {
    if (!existing.has(key)) return []
    if (typeof raw !== 'string' || raw.length > 5000) {
      throw createError({ statusCode: 400, message: 'مقدار یکی از فیلدها نامعتبر یا خیلی طولانی است' })
    }
    const value = normalize(key, raw)
    if (isImageSetting(key) && value) {
      const id = Number(value)
      if (!Number.isSafeInteger(id) || id < 1 || String(id) !== value) throw invalidImage()
      imageIds.add(id)
      // Guard against a concurrent delete between validation and the write batch.
      const current = sql`coalesce((select cast(id as text) from images where id = ${id}), '')`
      return [db.update(settings).set({ value: current }).where(eq(settings.key, key))]
    }
    return [db.update(settings).set({ value }).where(eq(settings.key, key))]
  })

  if (imageIds.size) {
    const found = await db.select({ id: images.id }).from(images).where(inArray(images.id, [...imageIds]))
    if (found.length !== imageIds.size) throw invalidImage()
  }
  if (updates.length) await db.batch([touchContent(db), ...updates])
  return { updated: updates.length }
})