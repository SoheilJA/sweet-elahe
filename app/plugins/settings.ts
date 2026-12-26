export default defineNuxtPlugin(async () => {
  const settings = useState<Record<string, string>>('settings', () => ({}))
  if (!Object.keys(settings.value).length) {
    settings.value = await $fetch<Record<string, string>>('/api/settings').catch(() => ({}))
  }
})