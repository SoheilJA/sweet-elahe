import { asc, desc, eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { products, categories } = schema
  return useDB(event)
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      price: products.price,
      featured: products.featured,
      published: products.published,
      categoryName: categories.name,
      imageId: sql<number | null>`(select pi.image_id from product_images pi
        where pi.product_id = products.id order by pi.sort, pi.id limit 1)`
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(asc(products.sort), desc(products.id))
})