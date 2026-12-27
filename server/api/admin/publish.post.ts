export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { githubToken, githubRepo } = useRuntimeConfig(event)
  if (!githubToken || !githubRepo) {
    throw createError({ statusCode: 500, message: 'اتصال به GitHub تنظیم نشده است' })
  }

  const res = await fetch(`https://api.github.com/repos/${githubRepo}/dispatches`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${githubToken}`,
      accept: 'application/vnd.github+json',
      'user-agent': 'sweet-elahe-admin',
      'x-github-api-version': '2022-11-28'
    },
    body: JSON.stringify({ event_type: 'publish' })
  })
  if (!res.ok) throw createError({ statusCode: 502, message: `ارسال درخواست به GitHub ناموفق بود (${res.status})` })

  return { ok: true }
})