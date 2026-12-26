import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody<{ alt?: unknown }>(event)
  if (!Number.isInteger(id) || typeof body?.alt !== 'string') {
    throw createError({ statusCode: 400, message: 'درخواست نامعتبر است' })
  }
  await useDB(event)
    .update(schema.images)
    .set({ alt: body.alt.trim().slice(0, 200) })
    .where(eq(schema.images.id, id))
  return { ok: true }
})