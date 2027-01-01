import { and, asc, desc, eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const { categories, products, faqs, homepageSections } = schema

  const [cats, featured, homeFaqs, sections] = await Promise.all([
    db.select({
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      imageId: sql<number | null>`coalesce(categories.image_id, (
        select pi.image_id from product_images pi
        join products p on p.id = pi.product_id
        where p.category_id = categories.id and p.published = 1
        order by p.sort, pi.sort limit 1))`
    }).from(categories).orderBy(asc(categories.sort), asc(categories.id)),

    db.select({
      slug: products.slug,
      name: products.name,
      summary: products.summary,
      price: products.price,
      categoryName: categories.name,
      imageId: sql<number | null>`(select pi.image_id from product_images pi
        where pi.product_id = products.id order by pi.sort, pi.id limit 1)`
    }).from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.published, true), eq(products.featured, true)))
      .orderBy(asc(products.sort), desc(products.id))
      .limit(6),

    db.select({ question: faqs.question, answer: faqs.answer })
      .from(faqs)
      .where(and(eq(faqs.active, true), eq(faqs.showOnHome, true)))
      .orderBy(asc(faqs.sort), asc(faqs.id))
      .limit(6),

    db.select({
      key: homepageSections.key,
      title: homepageSections.title,
      subtitle: homepageSections.subtitle,
      content: homepageSections.content,
      imageId: homepageSections.imageId,
      imageAlt: homepageSections.imageAlt,
      buttonText: homepageSections.buttonText,
      buttonUrl: homepageSections.buttonUrl
    }).from(homepageSections)
      .where(eq(homepageSections.active, true))
      .orderBy(asc(homepageSections.sort), asc(homepageSections.id))
  ])

  return { categories: cats, featured, faqs: homeFaqs, sections }
})