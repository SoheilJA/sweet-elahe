import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const data = parseFaq(await readBody(event))
  const db = useDB(event)
  await db.batch([db.update(schema.faqs).set(data).where(eq(schema.faqs.id, id)), touchContent(db)])
  return { ok: true }
})