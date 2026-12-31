import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { data, images } = parseProduct(await readBody(event))
  const db = useDB(event)
  try {
    const productId = sql`(select id from products where slug = ${data.slug})`
    const [[row]] = await db.batch([
      db.insert(schema.products).values(data).returning({ id: schema.products.id }),
      ...(images.length ? [db.insert(schema.productImages).values(images.map((imageId, sort) => ({ productId, imageId, sort })))] : []),
      touchContent(db)
    ])
    return row
  } catch (e) {
    handleWriteError(e)
  }
})