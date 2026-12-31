import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB(event)
  await db.batch([db.delete(schema.categories).where(eq(schema.categories.id, routeId(event))), touchContent(db)])
  return { ok: true }
})