<script setup lang="ts">
const site = useSite()

onMounted(() => {
  const html = document.documentElement
  if (!html.classList.contains('pl-on')) return

  const MIN = 1900
  const fonts = document.fonts?.ready ?? Promise.resolve()

  Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).then(() => {
    setTimeout(() => {
      html.classList.add('pl-done')
      try { sessionStorage.setItem('pl', '1') } catch {}
      setTimeout(() => html.classList.remove('pl-on', 'pl-done'), 1300)
    }, Math.max(0, MIN - performance.now()))
  })
})
</script>

<template>
  <div class="pl" aria-hidden="true">
    <div class="pl-half pl-half--a" />
    <div class="pl-half pl-half--b" />
    <i v-for="n in 14" :key="n" class="pl-sprinkle" :style="{ '--n': n }" />
    <div class="pl-core">
      <div class="pl-ring"><BrandLogo class="pl-logo" /></div>
      <div class="pl-name">{{ site.name }}</div>
      <div class="pl-bar"><i /></div>
    </div>
  </div>
</template>