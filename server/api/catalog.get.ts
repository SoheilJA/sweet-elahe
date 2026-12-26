import { and, asc, desc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const { products, categories } = schema
  const slug = String(getQuery(event).category ?? '')

  const [cats, list] = await Promise.all([
    db
      .select({ slug: categories.slug, name: categories.name, description: categories.description })
      .from(categories)
      .orderBy(asc(categories.sort), asc(categories.id)),
    db
      .select(cardFields())
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.published, true), slug ? eq(categories.slug, slug) : undefined))
      .orderBy(asc(products.sort), desc(products.id))
      .limit(200)
  ])

  const category = slug ? (cats.find((c) => c.slug === slug) ?? null) : null
  if (slug && !category) throw createError({ statusCode: 404, message: 'دسته پیدا نشد' })

  return { categories: cats.map((c) => ({ slug: c.slug, name: c.name })), category, products: list }
})