import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return useDB(event).select().from(schema.settings).where(editableSettings()).orderBy(sql`rowid`)
})