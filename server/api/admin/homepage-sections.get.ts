import { asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s = schema.homepageSections
  return useDB(event).select().from(s).orderBy(asc(s.sort), asc(s.id))
})
