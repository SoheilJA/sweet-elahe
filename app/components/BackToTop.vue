<script setup lang="ts">
const visible = ref(false)
const offset = ref(100)
let frame = 0
let observer: ResizeObserver | undefined

function update() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const y = window.scrollY
    visible.value = y >= 400
    const range = document.documentElement.scrollHeight - window.innerHeight
    offset.value = range > 0 ? 100 * (1 - Math.min(1, Math.max(0, y / range))) : 100
  })
}

defineEmits<{ 'to-top': [] }>()

onMounted(() => {
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  if ('ResizeObserver' in window) {
    observer = new ResizeObserver(update)
    observer.observe(document.body)
  }
  update()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <button type="button" class="back-to-top" :class="{ visible }" :disabled="!visible"
    aria-label="بازگشت به بالا" @click="$emit('to-top')">
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
      <circle cx="24" cy="24" r="21" opacity=".25" />
      <circle cx="24" cy="24" r="21" transform="rotate(-90 24 24)" pathLength="100"
        stroke-dasharray="100" :stroke-dashoffset="offset" />
      <path d="M24 33V15m-8 8 8-8 8 8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  z-index: 30;
  left: calc(12px + env(safe-area-inset-left, 0px));
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  width: 48px;
  height: 48px;
  border-radius: 50%;
  color: white;
  background: var(--red);
  box-shadow: 0 0 0 2px var(--cream), 0 4px 16px #391b2640;
  opacity: 0;
  transform: scale(.75);
  pointer-events: none;
  transition: opacity .25s, transform .25s, background .25s;
}
.back-to-top svg { display: block; width: 100% }
.back-to-top.visible { opacity: 1; transform: none; pointer-events: auto }
.back-to-top:focus-visible { outline: 3px solid var(--red); outline-offset: 2px }
:global(.menu-open .back-to-top) { visibility: hidden }
@media (hover: hover) {
  .back-to-top.visible:hover { transform: translateY(-4px); background: var(--red-dark) }
}
</style>
