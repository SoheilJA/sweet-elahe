import { asc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const db = useDB(event)
  const { products, productImages } = schema

  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1)
  if (!product) throw createError({ statusCode: 404, message: 'محصول پیدا نشد' })

  const gallery = await db
    .select({ imageId: productImages.imageId })
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(asc(productImages.sort), asc(productImages.id))

  return { ...product, images: gallery.map((g) => g.imageId) }
})