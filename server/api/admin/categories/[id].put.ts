import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const data = parseCategory(await readBody(event))
  try {
    await useDB(event).update(schema.categories).set(data).where(eq(schema.categories.id, id))
    return { ok: true }
  } catch (e) {
    handleWriteError(e)
  }
})