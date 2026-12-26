export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const data = parseFaq(await readBody(event))
  const [row] = await useDB(event).insert(schema.faqs).values(data).returning({ id: schema.faqs.id })
  return row
})