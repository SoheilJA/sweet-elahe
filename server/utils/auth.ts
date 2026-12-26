import type { H3Event } from 'h3'

async function digest(text: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
}

// مقایسه رمز بدون لو دادن زمان
export async function samePassword(a: string, b: string) {
  const [x, y] = await Promise.all([digest(a), digest(b)])
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!
  return diff === 0
}

// در همه ی API های مدیریت، اول این را صدا بزنید
export async function requireAdmin(event: H3Event) {
  const { user } = await requireUserSession(event)
  if (!user?.admin) throw createError({ statusCode: 403, message: 'دسترسی ندارید' })
}