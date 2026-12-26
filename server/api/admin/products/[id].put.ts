import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const { data, images } = parseProduct(await readBody(event))
  const db = useDB(event)
  const { products, productImages } = schema

  try {
    const queries = [
      db.update(products).set(data).where(eq(products.id, id)),
      db.delete(productImages).where(eq(productImages.productId, id)),
      ...(images.length
        ? [db.insert(productImages).values(images.map((imageId, sort) => ({ productId: id, imageId, sort })))]
        : [])
    ]
    await db.batch(queries as [(typeof queries)[number], ...(typeof queries)[number][]])
    return { ok: true }
  } catch (e) {
    handleWriteError(e)
  }
})