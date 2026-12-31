import { and, eq, inArray } from 'drizzle-orm'
import { IMAGE_SETTINGS } from '#shared/utils/settings-meta'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 400, message: 'شناسه نامعتبر است' })
  const db = useDB(event)
  const { images, settings } = schema
  await db.batch([
    db.delete(images).where(eq(images.id, id)),
    db.update(settings).set({ value: '' }).where(and(
      inArray(settings.key, Object.keys(IMAGE_SETTINGS)), eq(settings.value, String(id))
    )),
    touchContent(db)
  ])
  return { ok: true }
})