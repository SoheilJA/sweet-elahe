<script setup lang="ts">
import { useAdmin } from '~/admin-ui'
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'داشبورد' })
const { publish, publishing } = useAdmin()
const { public: { siteUrl } } = useRuntimeConfig()
const { data: stats, error, refresh } = useFetch('/api/admin/stats', { key: 'admin-stats', lazy: true })
const date = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' })
const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 })
const metrics = [['products', 'محصولات'], ['categories', 'دسته بندیها'], ['faqs', 'پرسشها'], ['images', 'تصاویر']] as const
const actions = [['products/new', 'محصول جدید'], ['categories', 'افزودن دسته'], ['faqs', 'افزودن پرسش'], ['images', 'آپلود تصویر'], ['settings', 'ویرایش متنها']]
const warnings = computed(() => {
  if (!stats.value) return []
  const h = stats.value.health
  const rows: [number | boolean, string, string][] = [
    [h.productsWithoutImage, 'محصول بدون تصویر', 'products'],
    [h.productsWithoutPrice, 'محصول بدون قیمت', 'products'],
    [h.productsWithoutSummary, 'محصول بدون خلاصه', 'products'],
    [h.categoriesWithoutImage, 'دسته بدون تصویر اختصاصی', 'categories'],
    [h.missingPhone, 'شماره تماس وارد نشده است', 'settings'],
    [h.missingInstagram, 'اینستاگرام وارد نشده است', 'settings'],
    [h.missingAddress, 'نشانی وارد نشده است', 'settings'],
    [!stats.value.faqs, 'پرسشی ثبت نشده است', 'faqs'],
  ]
  return rows.filter(([value]) => value)
})
</script>

<template>
  <div>
    <h1>داشبورد</h1>
    <div v-if="error" class="card err" role="alert">دریافت آمار انجام نشد. <button class="abtn alt" @click="refresh()">تلاش دوباره</button></div>
    <div v-else-if="!stats" class="skeleton" role="status">در حال دریافت آمار...</div>
    <template v-else>
      <div class="metrics">
        <NuxtLink v-for="[key, title] in metrics" :key="key" class="card" :to="`/admin/${key}`">
          <span><AdminIcon :name="key" />{{ title }}</span><strong>{{ number.format(stats[key]) }}</strong>
        </NuxtLink>
        <div class="card"><span><AdminIcon name="storage" />فضای تصاویر</span><strong>{{ number.format(stats.imageBytes / 1048576) }} <small>مگابایت</small></strong></div>
      </div>
      <section class="card section-gap">
        <div class="toolbar">
          <h2>وضعیت انتشار</h2>
          <span v-if="stats.contentUpdatedAt > stats.lastPublishAt" class="badge active">تغییرهای منتشرنشده</span>
          <button class="abtn" :disabled="publishing" :aria-busy="publishing" @click="publish"><AdminIcon name="publish" />انتشار تغییرها</button>
        </div>
        <p>آخرین انتشار: {{ stats.lastPublishAt ? date.format(stats.lastPublishAt) : 'ثبت نشده' }}</p>
        <p class="hint">تغییرها فقط پس از انتشار، حدود ۲ تا ۳ دقیقه بعد در <a :href="siteUrl" target="_blank" rel="noopener">sweet-elahe.ir</a> دیده می شوند.</p>
      </section>
      <div class="row-actions section-gap">
        <NuxtLink v-for="[path, title] in actions" :key="path" class="abtn outline" :to="`/admin/${path}`"><AdminIcon name="plus" />{{ title }}</NuxtLink>
      </div>
      <div class="form-grid section-gap">
        <section class="card">
          <h2>آخرین تغییرهای محصولات</h2>
          <NuxtLink v-for="p in stats.recentProducts" :key="p.id" :to="`/admin/products/${p.id}`" class="entry">
            <img v-if="p.imageId" :src="`/img/${p.imageId}-440.webp`" width="44" height="44" alt="">
            <AdminIcon v-else name="products" />
            <span>{{ p.name }}<small>{{ date.format(p.updatedAt) }}</small></span>
            <span v-if="!p.published" class="badge">پنهان</span>
          </NuxtLink>
          <p v-if="!stats.recentProducts.length" class="empty">هنوز محصولی ندارید.</p>
        </section>
        <section class="card">
          <h2>بررسی محتوا</h2>
          <NuxtLink v-for="[count, title, path] in warnings" :key="title" :to="`/admin/${path}`" class="entry">
            <span class="badge">{{ typeof count === 'number' ? number.format(count) : '!' }}</span>{{ title }}
          </NuxtLink>
          <p v-if="!warnings.length" class="ok-text">همه موارد تکمیل شده است.</p>
        </section>
      </div>
    </template>
  </div>
</template>