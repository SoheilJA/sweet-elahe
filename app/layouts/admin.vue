<script setup lang="ts">
import '~/assets/css/admin.css'
import { adminKey } from '~/admin-ui'

useHead({ title: 'پنل مدیریت', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const route = useRoute()
const login = computed(() => route.name === 'admin-login')
const { public: { siteUrl } } = useRuntimeConfig()
const { clear } = useUserSession()
const links = [
  ['home', 'داشبورد', '/admin'], ['products', 'محصولات', '/admin/products'],
  ['categories', 'دسته بندیها', '/admin/categories'], ['images', 'تصاویر', '/admin/images'],
  ['faqs', 'پرسشهای متداول', '/admin/faqs'], ['sections', 'بخشهای صفحه اول', '/admin/homepage-sections'],
  ['settings', 'متنها و تصاویر سایت', '/admin/settings'],
] as const
function preference(key: string, values: string[]) {
  const value = ref(values[0]!)
  try {
    const stored = localStorage.getItem(key)
    if (stored && values.includes(stored)) value.value = stored
  } catch {}
  watch(value, v => { try { localStorage.setItem(key, v) } catch {} })
  return value
}
const theme = preference('admin-theme', ['system', 'light', 'dark'])
const system = window.matchMedia('(prefers-color-scheme: dark)')
const mobile = window.matchMedia('(max-width: 800px)')
const dark = ref(system.matches)
const drawer = ref(false)
const menu = ref<HTMLButtonElement>()
const close = ref<HTMLButtonElement>()
const main = ref<HTMLElement>()
function sync() { dark.value = system.matches; drawer.value = false }
onMounted(() => {
  document.getElementById('admin-scheme')?.remove()
  for (const mq of [system, mobile]) mq.addEventListener('change', sync)
})
onUnmounted(() => { for (const mq of [system, mobile]) mq.removeEventListener('change', sync) })
watch(drawer, open => (open ? close : menu).value?.focus(), { flush: 'post' })
watch(() => route.path, () => { drawer.value = false; main.value?.scrollTo(0, 0) })

const dialog = ref<HTMLDialogElement>()
const question = ref('')
const label = ref('')
let resolveAsk: ((ok: boolean) => void) | undefined
function ask(message: string, action = 'حذف') {
  if (resolveAsk) return Promise.resolve(false)
  question.value = message
  label.value = action
  return new Promise<boolean>(resolve => {
    resolveAsk = resolve
    nextTick(() => dialog.value?.showModal())
  })
}
function answer(ok: boolean) {
  dialog.value?.close()
  resolveAsk?.(ok)
  resolveAsk = undefined
}
const notices = ref<{ id: number; message: string; error: boolean }[]>([])
let sequence = 0
function notify(message: string, error = false) {
  const id = ++sequence
  notices.value.push({ id, message, error })
  setTimeout(() => { notices.value = notices.value.filter(n => n.id !== id) }, 5200)
}
const publishing = ref(false)
async function publish() {
  if (publishing.value || !await ask('تغییرها در سایت عمومی منتشر شود؟ حدود ۲ تا ۳ دقیقه طول می کشد.', 'انتشار')) return
  publishing.value = true
  try {
    await $fetch('/api/admin/publish', { method: 'POST' })
    notify('درخواست انتشار ارسال شد. حدود ۲ تا ۳ دقیقه دیگر در سایت دیده می شود.')
    await refreshNuxtData('admin-stats')
  } catch (e: any) { notify(e?.data?.message || 'انتشار انجام نشد', true) }
  finally { publishing.value = false }
}
async function logout() {
  if (!await ask('از پنل خارج می شوید؟ تغییرهای ذخیره نشده از دست می رود.', 'خروج')) return
  try {
    await clear()
    location.replace('/admin/login')
  } catch { notify('خروج انجام نشد', true) }
}
provide(adminKey, { ask, notify, publish, publishing })
</script>

<template>
  <div class="admin-root" :data-theme="theme === 'system' ? (dark ? 'dark' : 'light') : theme" :class="{ 'login-screen': login }" @keydown.esc="!dialog?.open && (drawer = false)">
    <div v-if="drawer" class="shade" @click="drawer = false" />
    <aside v-if="!login" class="adm-side" :class="{ opened: drawer }" aria-label="مدیریت">
      <div class="toolbar"><strong>شیرینی الهه</strong><button ref="close" class="icon mobile" aria-label="بستن منو" @click="drawer = false"><AdminIcon name="close" /></button></div>
      <nav aria-label="منوی مدیریت">
        <template v-for="([key, title, url], i) in links" :key="key">
          <small v-if="i === 0 || i === 1 || i === 6">{{ i === 0 ? 'نمای کلی' : i === 1 ? 'مدیریت محتوا' : 'تنظیمات' }}</small>
          <NuxtLink :to="url" :class="{ active: route.path === url || (i === 1 && route.path.startsWith(url + '/')) }" @click="drawer = false"><AdminIcon :name="key" />{{ title }}</NuxtLink>
        </template>
      </nav>
      <div class="adm-foot">
        <a :href="siteUrl" target="_blank" rel="noopener"><AdminIcon name="site" />دیدن سایت</a>
        <button class="abtn" :disabled="publishing" :aria-busy="publishing" @click="publish"><AdminIcon name="publish" />{{ publishing ? 'در حال انتشار...' : 'انتشار تغییرها' }}</button>
        <button class="linkbtn" @click="logout"><AdminIcon name="exit" />خروج</button>
      </div>
    </aside>
    <div class="workspace" :inert="drawer">
      <header class="adm-head">
        <button v-if="!login" ref="menu" class="icon mobile" aria-label="باز کردن منو" @click="drawer = true"><AdminIcon name="menu" /></button>
        <strong v-if="!login">پنل مدیریت</strong>
        <a v-else :href="siteUrl"><AdminIcon name="site" /> دیدن سایت</a>
        <select v-model="theme" aria-label="پوسته"><option value="system">سیستم</option><option value="light">روشن</option><option value="dark">تیره</option></select>
      </header>
      <main ref="main" class="adm-main"><slot /></main>
    </div>
    <dialog ref="dialog" aria-labelledby="question" @cancel.prevent="answer(false)">
      <h2 id="question">{{ question }}</h2>
      <div class="row-actions"><button class="abtn alt" autofocus @click="answer(false)">انصراف</button><button class="abtn" :class="{ danger: label === 'حذف' }" @click="answer(true)">{{ label }}</button></div>
    </dialog>
    <div class="notices" aria-live="polite"><div v-for="n in notices" :key="n.id" class="card" :class="n.error ? 'err-text' : 'ok-text'">{{ n.message }}</div></div>
  </div>
</template>