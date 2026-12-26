<script setup lang="ts">
withDefaults(
  defineProps<{
    id?: number | null;
    alt?: string;
    priority?: boolean;
    sizes?: string;
  }>(),
  { id: null, alt: "", priority: false, sizes: "(max-width:700px) 50vw, 33vw" },
);
</script>

<template>
  <div class="frame">
    <img
      v-if="id"
      :src="`/img/${id}-850.webp`"
      :srcset="`/img/${id}-440.webp 440w, /img/${id}-850.webp 850w`"
      :sizes="sizes"
      :alt="alt"
      width="850"
      height="1062"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
    />
    <BrandLogo v-else class="ph" />
  </div>
</template>

<style>
.frame {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius);
  background: linear-gradient(135deg, #f1dccb, #e8c9b3);
}
.frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: scale 0.7s;
}
a:hover .frame img {
  scale: 1.05;
}
.frame .ph {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 38%;
  height: auto;
  color: var(--gold);
  opacity: 0.35;
}
</style>
