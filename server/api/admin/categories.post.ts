export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const data = parseCategory(await readBody(event))
  const db = useDB(event)
  try {
    const [[row]] = await db.batch([
      db.insert(schema.categories).values(data).returning({ id: schema.categories.id }),
      touchContent(db)
    ])
    return row
  } catch (e) {
    handleWriteError(e)
  }
})
