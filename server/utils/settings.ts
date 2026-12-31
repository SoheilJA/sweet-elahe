import type { H3Event } from 'h3'
import { and, notInArray, sql } from 'drizzle-orm'
import { PRODUCT_UPDATED_PREFIX, SYSTEM_SETTING_KEYS } from '#shared/utils/settings-meta'

type DB = ReturnType<typeof useDB>

export function editableSettings() {
  const { key } = schema.settings
  return and(notInArray(key, [...SYSTEM_SETTING_KEYS]), sql`${key} not glob ${PRODUCT_UPDATED_PREFIX + '*'}`)
}

// Return a statement so the timestamp and content change commit together in D1.
export function touchContent(db: DB, productId?: number) {
  const value = String(Date.now())
  const rows = [{ key: 'content_updated_at', value }]
  if (productId) rows.push({ key: PRODUCT_UPDATED_PREFIX + productId, value })
  return db.insert(schema.settings).values(rows)
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: sql`max(value, excluded.value)` } })
}

export async function getSettings(event: H3Event) {
  const rows = await useDB(event).select().from(schema.settings).where(editableSettings())
  return Object.fromEntries(rows.map(r => [r.key, r.value])) as Record<string, string>
}