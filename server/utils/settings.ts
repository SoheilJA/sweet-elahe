import type { H3Event } from 'h3'

export async function getSettings(event: H3Event) {
  const rows = await useDB(event).select().from(schema.settings)
  return Object.fromEntries(rows.map(r => [r.key, r.value])) as Record<string, string>
}