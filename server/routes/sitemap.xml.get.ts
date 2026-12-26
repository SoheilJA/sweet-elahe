import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { public: { siteUrl } } = useRuntimeConfig(event)
  const db = useDB(event)
  const { categories, products } = schema

  const [cats, items] = await Promise.all([
    db.select({ slug: categories.slug }).from(categories),
    db.select({ slug: products.slug, createdAt: products.createdAt }).from(products).where(eq(products.published, true))
  ])

  const urls = [
    { loc: '/' },
    { loc: '/products' },
    { loc: '/about' },
    { loc: '/faq' },
    { loc: '/contact' },
    ...cats.map((c) => ({ loc: `/products/${c.slug}` })),
    ...items.map((p) => ({ loc: `/product/${p.slug}`, lastmod: new Date(p.createdAt).toISOString().slice(0, 10) }))
  ]

  const body = urls
    .map((u) => `<url><loc>${siteUrl}${u.loc}</loc>${'lastmod' in u ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('')

  setHeaders(event, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' })
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`
})