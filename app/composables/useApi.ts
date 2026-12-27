// در ساخت ثابت (GitHub Pages) آدرس API روی Cloudflare است؛ در حالت عادی خالی و همان دامنه
export function useApi() {
  const base = useRuntimeConfig().public.apiBase as string
  return { baseURL: base || undefined }
}