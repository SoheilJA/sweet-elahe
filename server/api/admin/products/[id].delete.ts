import { eq } from 'drizzle-orm'
import { PRODUCT_UPDATED_PREFIX } from '#shared/utils/settings-meta'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = routeId(event)
  const db = useDB(event)
  await db.batch([
    db.delete(schema.products).where(eq(schema.products.id, id)),
    db.delete(schema.settings).where(eq(schema.settings.key, PRODUCT_UPDATED_PREFIX + id)),
    touchContent(db)
  ])
  return { ok: true }
})