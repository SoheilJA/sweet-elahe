import { sql } from 'drizzle-orm'

// ستونهای کارت محصول (همان شکلی که صفحه ی اول استفاده می کند)
export function cardFields() {
  const { products, categories } = schema
  return {
    slug: products.slug,
    name: products.name,
    summary: products.summary,
    price: products.price,
    categoryName: categories.name,
    imageId: sql<number | null>`(select pi.image_id from product_images pi
      where pi.product_id = products.id order by pi.sort, pi.id limit 1)`
  }
}