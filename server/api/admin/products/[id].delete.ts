import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  await useDB(event).delete(schema.products).where(eq(schema.products.id, routeId(event)))
  return { ok: true }
})