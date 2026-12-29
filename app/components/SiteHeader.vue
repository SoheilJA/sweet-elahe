<script setup lang="ts">
const site = useSite()
const route = useRoute()
const open = ref(false)
const scrolled = ref(false)

const num = (i: number) => '۰' + ('۱۲۳۴۵۶۷۸۹'[i] ?? '')

watch(() => route.fullPath, () => { open.value = false })
watch(open, (v) => {
  if (import.meta.client) document.documentElement.classList.toggle('menu-open', v)
})

let ticking = false
function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    scrolled.value = window.scrollY > 24
    ticking = false
  })
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKeydown)
  document.documentElement.classList.remove('menu-open')
})
</script>

<template>
  <header class="site-header" :class="{ scrolled, open }">
    <div class="wrap">
      <div class="bar">
        <NuxtLink class="brand" to="/" aria-label="شیرینی الهه، صفحه اصلی">
          <BrandLogo />
          <span>{{ site.name }}</span>
        </NuxtLink>

        <nav class="main-nav" aria-label="فهرست اصلی">
          <NuxtLink v-for="item in site.nav" :key="item.to" :to="item.to">{{ item.label }}</NuxtLink>
        </nav>

        <div class="tools">
          <NuxtLink class="tool-link" to="/products#search" aria-label="جستجوی محصولات">
            <AppIcon name="search" />
          </NuxtLink>
          <a class="call" :href="`tel:${site.phoneTel}`">
            <AppIcon name="phone" />
            <span class="call-label">تماس بگیرید</span>
          </a>
        </div>

        <button
            class="menu-btn"
            type="button"
            aria-controls="drawer"
            :aria-expanded="open"
            :aria-label="open ? 'بستن فهرست' : 'باز کردن فهرست'"
            @click="open = !open"
        >
          <span class="burger" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>
    </div>

    <div id="drawer" class="drawer">
      <svg class="drawer-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 0C13 7 17 11 24 12 17 13 13 17 12 24 11 17 7 13 0 12 7 11 11 7 12 0Z" />
      </svg>
      <nav class="drawer-nav" aria-label="فهرست موبایل">
        <NuxtLink v-for="(item, i) in site.nav" :key="item.to" :to="item.to" :style="{ '--i': i }">
          <small>{{ num(i) }}</small>{{ item.label }}
        </NuxtLink>
      </nav>
      <div class="drawer-foot">
        <a class="btn" :href="`tel:${site.phoneTel}`">
          <AppIcon name="phone" />
          {{ site.phoneDisplay }}
        </a>
        <div v-if="site.whatsapp || site.instagram" class="drawer-social">
          <a v-if="site.whatsapp" :href="site.whatsapp" target="_blank" rel="noopener">واتساپ</a>
          <a v-if="site.instagram" :href="site.instagram" target="_blank" rel="noopener">اینستاگرام</a>
        </div>
      </div>
    </div>
  </header>
</template>