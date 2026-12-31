export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const data = parseFaq(await readBody(event))
  const db = useDB(event)
  const [[row]] = await db.batch([
    db.insert(schema.faqs).values(data).returning({ id: schema.faqs.id }),
    touchContent(db)
  ])
  return row
})