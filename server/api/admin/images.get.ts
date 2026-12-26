import { desc } from 'drizzle-orm'

// فقط مشخصات را می دهد، نه خود تصویر را
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { images } = schema
  return useDB(event)
    .select({ id: images.id, alt: images.alt, width: images.width, height: images.height })
    .from(images)
    .orderBy(desc(images.id))
})