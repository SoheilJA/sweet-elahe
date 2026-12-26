import { eq } from 'drizzle-orm'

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
  const rows = await db.select({ key: schema.settings.key }).from(schema.settings)
  const existing = new Set(rows.map((r) => r.key))

  const updates = entries.flatMap(([key, raw]) => {
    if (!existing.has(key)) return []
    if (typeof raw !== 'string' || raw.length > 5000) {
      throw createError({ statusCode: 400, message: 'مقدار یکی از فیلدها نامعتبر یا خیلی طولانی است' })
    }
    return [db.update(schema.settings).set({ value: normalize(key, raw) }).where(eq(schema.settings.key, key))]
  })

  if (updates.length) await db.batch(updates as [(typeof updates)[number], ...(typeof updates)[number][]])
  return { updated: updates.length }
})