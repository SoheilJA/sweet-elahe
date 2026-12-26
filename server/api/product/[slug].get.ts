import { and, asc, desc, eq, ne } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const db = useDB(event)
  const { products, categories, productImages, images } = schema

  const [product] = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      summary: products.summary,
      description: products.description,
      price: products.price,
      categoryId: products.categoryId,
      categorySlug: categories.slug,
      categoryName: categories.name
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.published, true)))
    .limit(1)
  if (!product) throw createError({ statusCode: 404, message: 'محصول پیدا نشد' })

  const [gallery, related] = await Promise.all([
    db
      .select({ id: images.id, alt: images.alt, width: images.width, height: images.height })
      .from(productImages)
      .innerJoin(images, eq(productImages.imageId, images.id))
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sort), asc(productImages.id)),
    product.categoryId
      ? db
          .select(cardFields())
          .from(products)
          .leftJoin(categories, eq(products.categoryId, categories.id))
          .where(
            and(eq(products.categoryId, product.categoryId), eq(products.published, true), ne(products.id, product.id))
          )
          .orderBy(asc(products.sort), desc(products.id))
          .limit(4)
      : Promise.resolve([])
  ])

  return { product, images: gallery, related }
})