import { count, desc, eq, inArray, sql } from 'drizzle-orm'
import { PRODUCT_UPDATED_PREFIX } from '#shared/utils/settings-meta'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB(event)
  const { products: p, categories: c, images: i, faqs, settings: s } = schema
  const updatedAt = sql<number>`coalesce(cast(${s.value} as integer), ${p.createdAt})`

  const [[products], [categories], [faq], [images], settings, recentProducts] = await db.batch([
    db.select({
      total: count(),
      noImage: sql<number>`count(*) filter (where ${p.id} not in (select product_id from product_images))`,
      noPrice: sql<number>`count(*) filter (where coalesce(${p.price}, 0) = 0)`,
      noSummary: sql<number>`count(*) filter (where trim(${p.summary}) = '')`
    }).from(p),
    db.select({ total: count(), noImage: sql<number>`count(*) - count(${c.imageId})` }).from(c),
    db.select({ total: count() }).from(faqs),
    // Count stored base64 bytes in D1 without transferring either image to the Worker.
    db.select({
      total: count(),
      bytes: sql<number>`coalesce(sum(length(cast(${i.small} as blob)) + length(cast(${i.large} as blob))), 0)`
    }).from(i),
    db.select().from(s).where(inArray(s.key, ['phone', 'instagram', 'address', 'content_updated_at', 'last_publish_at'])),
    db.select({
      id: p.id, name: p.name, published: p.published, updatedAt,
      imageId: sql<number | null>`(select pi.image_id from product_images pi
        where pi.product_id = ${p.id} order by pi.sort, pi.id limit 1)`
    }).from(p).leftJoin(s, eq(s.key, sql`${PRODUCT_UPDATED_PREFIX} || ${p.id}`))
      .orderBy(desc(updatedAt), desc(p.id)).limit(5)
  ])
  const values = Object.fromEntries(settings.map(row => [row.key, row.value]))
  return {
    products: products!.total,
    categories: categories!.total,
    faqs: faq!.total,
    images: images!.total,
    imageBytes: images!.bytes,
    contentUpdatedAt: Number(values.content_updated_at || 0),
    lastPublishAt: Number(values.last_publish_at || 0),
    recentProducts,
    health: {
      productsWithoutImage: products!.noImage,
      productsWithoutPrice: products!.noPrice,
      productsWithoutSummary: products!.noSummary,
      categoriesWithoutImage: categories!.noImage,
      missingPhone: !values.phone?.trim(),
      missingInstagram: !values.instagram?.trim(),
      missingAddress: !values.address?.trim()
    }
  }
})
