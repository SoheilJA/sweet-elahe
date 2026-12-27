export default defineNuxtPlugin(async () => {
  const settings = useState<Record<string, string>>('settings', () => ({}))
  // روی سرور باید از fetch وابسته به درخواست استفاده کرد تا اتصال دیتابیس (D1) به آن برسد
  const requestFetch = useRequestFetch()
  const api = useApi()

  await callOnce('site-settings', async () => {
    settings.value = await requestFetch<Record<string, string>>('/api/settings', api).catch((error) => {
      if (import.meta.dev) console.error('Failed to load site settings', error)
      return {}
    })
  })
})