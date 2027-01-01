import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const db = useDB(event)
  await db.batch([
    db.delete(schema.homepageSections).where(eq(schema.homepageSections.id, id)),
    touchContent(db)
  ])
  return { ok: true }
})
