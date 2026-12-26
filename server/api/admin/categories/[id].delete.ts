import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  await useDB(event).delete(schema.categories).where(eq(schema.categories.id, routeId(event)))
  return { ok: true }
})