<script setup lang="ts">
defineProps<{ title?: string }>()
const site = useSite()
</script>

<template>
  <aside v-if="site.phone" class="cta-box">
    <div>
      <h2>{{ title ?? 'برای سفارش تماس بگیرید' }}</h2>
      <p>سفارش شما با یک تماس ثبت می شود و جزئیات را با هم هماهنگ می کنیم.</p>
    </div>
    <div class="cta-row">
      <a class="btn" :href="`tel:${site.phone}`">
        <AppIcon name="phone" />
        {{ site.phoneDisplay }}
      </a>
      <a v-if="site.whatsapp" class="btn outline" :href="site.whatsapp" target="_blank" rel="noopener">واتساپ</a>
    </div>
  </aside>
</template>

<style>
.cta-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;margin-top:clamp(36px,5vw,60px);padding:clamp(22px,3vw,36px);border-radius:var(--radius);background:#f4e5d7}
.cta-box h2{margin:0;font-family:var(--head);font-size:clamp(22px,2.6vw,30px)}
.cta-box p{margin:4px 0 0}
.cta-row{display:flex;flex-wrap:wrap;gap:12px}
</style>