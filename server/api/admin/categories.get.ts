import { asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const c = schema.categories
  return useDB(event).select().from(c).orderBy(asc(c.sort), asc(c.id))
})