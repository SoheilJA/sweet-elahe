<script setup lang="ts">
defineProps<{ name: string }>()
const paths: Record<string, string> = {
  menu: 'M3 6h18M3 12h18M3 18h18', close: 'M6 6l12 12M6 18 18 6',
  home: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  products: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
  categories: 'M3 5h7l2 3h9v12H3z', images: 'M3 3h18v18H3zM3 18l5-5 3 3 5-6 5 5M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
  settings: 'M4 6h6m4 0h6M4 17h10m4 0h2M10 4h4v4h-4zM14 15h4v4h-4z',
  faqs: 'M3 4h18v14H9l-6 4zM10 9a2 2 0 1 1 3 2l-1 1M12 15h.1',
  sections: 'M4 3h16v5H4zM4 10h16v5H4zM4 17h16v4H4z',
  publish: 'M12 16V3m-6 6 6-6 6 6M4 15v6h16v-6', site: 'M14 3h7v7M21 3 10 14M9 5H3v16h16v-6',
  exit: 'M10 4H3v16h7M8 12h13m-5-5 5 5-5 5', plus: 'M12 4v16M4 12h16',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hide: 'M3 3l18 18M9 5.5Q16 3 22 12l-3 4M5 8l-3 4q6 9 14 6M9 10a3 3 0 0 0 4 4',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  arrow: 'M21 12H3m7-7-7 7 7 7',
  storage: 'M3 14l3-10h12l3 10v6H3zM3 14h18M7 17h.1',
}
</script>
<template>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path :d="paths[name]" /></svg>
</template>
