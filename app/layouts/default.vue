<script setup lang="ts">
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '~/assets/css/base.css'
import '~/assets/css/chrome.css'

let lenis: Lenis | undefined

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function syncMotion() {
    lenis?.destroy()
    lenis = motion.matches ? undefined : new Lenis({
      autoRaf: true,
      autoToggle: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      lerp: 0.1,
    })
  }
  syncMotion()
  motion.addEventListener('change', syncMotion)
  onBeforeUnmount(() => {
    motion.removeEventListener('change', syncMotion)
    lenis?.destroy()
  })
})

function toTop() {
  if (lenis) lenis.scrollTo(0)
  else window.scrollTo({ top: 0, behavior: 'instant' })
}

const share = useSite().image('seo_image')
const { public: { siteUrl } } = useRuntimeConfig()
if (share) useSeoMeta({ ogImage: siteUrl + '/img/' + share + '-850.webp' })
</script>

<template>
  <div id="top">
    <a class="skip" href="#main">رفتن به محتوا</a>
    <div class="progress" aria-hidden="true" />
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
    <BackToTop @to-top="toTop" />
  </div>
</template>