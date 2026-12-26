export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { data, images } = parseProduct(await readBody(event))
  const db = useDB(event)
  try {
    const [row] = await db.insert(schema.products).values(data).returning({ id: schema.products.id })
    if (images.length) {
      await db.insert(schema.productImages).values(images.map((imageId, sort) => ({ productId: row!.id, imageId, sort })))
    }
    return row
  } catch (e) {
    handleWriteError(e)
  }
})