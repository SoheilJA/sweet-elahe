import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 400, message: 'شناسه نامعتبر است' })
  await useDB(event).delete(schema.images).where(eq(schema.images.id, id))
  return { ok: true }
})