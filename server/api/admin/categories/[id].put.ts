import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const data = parseCategory(await readBody(event))
  try {
    const db = useDB(event)
    await db.batch([db.update(schema.categories).set(data).where(eq(schema.categories.id, id)), touchContent(db)])
    return { ok: true }
  } catch (e) {
    handleWriteError(e)
  }
})