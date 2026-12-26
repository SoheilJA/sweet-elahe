import { asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const f = schema.faqs
  return useDB(event).select().from(f).orderBy(asc(f.sort), asc(f.id))
})