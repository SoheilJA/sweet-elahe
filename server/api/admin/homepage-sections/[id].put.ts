import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const data = parseHomepageSection(await readBody(event))
  const db = useDB(event)
  await db.batch([
    db.update(schema.homepageSections).set(data).where(eq(schema.homepageSections.id, id)),
    touchContent(db)
  ])
  return { ok: true }
})
