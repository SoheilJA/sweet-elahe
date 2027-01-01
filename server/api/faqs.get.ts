import { and, asc, eq } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const f = schema.faqs
  return useDB(event).select({ question: f.question, answer: f.answer }).from(f)
    .where(eq(f.active, true))
    .orderBy(asc(f.sort), asc(f.id))
})