export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: unknown }>(event)
  const password = typeof body?.password === 'string' ? body.password : ''
  const real = useRuntimeConfig(event).adminPassword
  const ok = real && password && (await samePassword(password, real))

  if (!ok) {
    await new Promise((resolve) => setTimeout(resolve, 700)) // حدس زدن رمز را کند می کند
    throw createError({ statusCode: 401, message: 'رمز عبور درست نیست' })
  }

  await setUserSession(event, { user: { admin: true } })
  return { ok: true }
})