<script setup lang="ts">
const site = useSite()
const route = useRoute()
const open = ref(false)

watch(() => route.fullPath, () => { open.value = false })

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
function onClick(e: MouseEvent) {
  if (!(e.target as Element).closest('.site-header')) open.value = false
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('click', onClick)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('click', onClick)
})
</script>

<template>
  <header class="site-header">
    <div class="wrap bar">
      <button class="menu-btn" type="button" aria-controls="links" :aria-expanded="open" aria-label="فهرست" @click="open = !open">
        <AppIcon :name="open ? 'close' : 'menu'" />
      </button>
      <NuxtLink class="brand" to="/" aria-label="شیرینی الهه، صفحه اصلی">
        <BrandLogo />
        <span>{{ site.name }}</span>
      </NuxtLink>
      <nav id="links" class="main-nav" :class="{ open }" aria-label="فهرست اصلی">
        <NuxtLink v-for="item in site.nav" :key="item.to" :to="item.to">{{ item.label }}</NuxtLink>
      </nav>
      <div class="tools">
        <NuxtLink class="tool-link" to="/products#search" aria-label="جستجوی محصولات">
          <AppIcon name="search" />
        </NuxtLink>
        <a class="btn outline" :href="`tel:${site.phoneTel}`">
          <AppIcon name="phone" />
          <span class="btn-label">تماس بگیرید</span>
        </a>
      </div>
    </div>
  </header>
</template>