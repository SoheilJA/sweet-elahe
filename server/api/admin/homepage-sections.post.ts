export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const data = parseHomepageSection(await readBody(event))
  const db = useDB(event)
  try {
    const [[row]] = await db.batch([
      db.insert(schema.homepageSections).values(data).returning({ id: schema.homepageSections.id }),
      touchContent(db)
    ])
    return row
  } catch (e) {
    if (String((e as any)?.cause?.message ?? e).includes('UNIQUE')) {
      throw createError({ statusCode: 409, message: 'شناسه انگلیسی این بخش قبلا استفاده شده است' })
    }
    throw e
  }
})
