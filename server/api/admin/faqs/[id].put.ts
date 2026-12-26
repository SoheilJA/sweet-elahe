import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const data = parseFaq(await readBody(event))
  await useDB(event).update(schema.faqs).set(data).where(eq(schema.faqs.id, id))
  return { ok: true }
})