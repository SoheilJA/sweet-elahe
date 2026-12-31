<script setup lang="ts">
import { useAdmin } from '~/admin-ui'
const { notify, ask } = useAdmin()
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'محصولات' })

type P = {
  id: number
  name: string
  slug: string
  price: number | null
  featured: boolean
  published: boolean
  categoryName: string | null
  imageId: number | null
}
const { data: products, refresh, error, status } = await useFetch<P[]>('/api/admin/products')
const money = new Intl.NumberFormat('fa-IR')

const state = ref('all')
const states = [['all', 'همه'], ['published', 'فعال'], ['hidden', 'پنهان'], ['featured', 'ویژه']] as const
const query = ref('')
const category = ref('')
const sort = ref('default')
const categories = computed(() => [...new Set(products.value?.map(p => p.categoryName || 'بدون دسته'))])
const visible = computed(() => {
  const q = query.value.trim().toLowerCase()
  const rows = (products.value ?? []).filter(p => (!category.value || (p.categoryName || 'بدون دسته') === category.value)
    && (state.value === 'all' || (state.value === 'featured' ? p.featured : p.published === (state.value === 'published')))
    && (p.name + ' ' + p.slug).toLowerCase().includes(q))
  if (sort.value === 'name') rows.sort((a,b) => a.name.localeCompare(b.name, 'fa'))
  if (sort.value === 'price') rows.sort((a,b) => (a.price ?? Infinity) - (b.price ?? Infinity))
  if (sort.value === 'new') rows.sort((a,b) => b.id - a.id)
  return rows
})
async function remove(p: P) {
  if (!await ask(`محصول «${p.name}» حذف شود؟`)) return
  try {
    await $fetch(`/api/admin/products/${p.id}`, { method: 'DELETE' })
    await refresh()
    notify('محصول حذف شد')
  } catch { notify('حذف انجام نشد', true) }
}
</script>

<template>
  <div>
    <div class="toolbar">
      <h1>محصولات</h1>
      <NuxtLink class="abtn" to="/admin/products/new">محصول جدید</NuxtLink>
    </div>

    <div class="filters">
      <div class="tabs" role="group" aria-label="وضعیت محصول">
        <button v-for="[value, title] in states" :key="value" :aria-pressed="state === value" @click="state = value">{{ title }}</button>
      </div>
      <input v-model="query" class="input" type="search" aria-label="جستجو" placeholder="جستجوی نام یا نشانی محصول">
      <select v-model="category" aria-label="دسته"><option value="">همه دسته بندیها</option><option v-for="c in categories" :key="c">{{ c }}</option></select>
      <select v-model="sort" aria-label="ترتیب"><option value="default">ترتیب نمایش</option><option value="name">نام</option><option value="price">کمترین قیمت</option><option value="new">جدیدترین</option></select>
    </div>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>
    <div v-else-if="visible.length" class="tbl-wrap">
      <table class="tbl">
        <thead>
          <tr><th>تصویر</th><th>نام</th><th>دسته</th><th>قیمت</th><th>وضعیت</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="p in visible" :key="p.id">
            <td><img v-if="p.imageId" :src="`/img/${p.imageId}-440.webp`" alt="" width="48" height="48"></td>
            <td>{{ p.name }}</td>
            <td>{{ p.categoryName || '-' }}</td>
            <td>{{ p.price ? `${money.format(p.price)} تومان` : 'تماس بگیرید' }}</td>
            <td><span class="badge" :class="{ active: p.published }">{{ p.published ? 'فعال' : 'پنهان' }}</span> <span v-if="p.featured" class="badge">ویژه</span></td>
            <td class="row-actions">
              <NuxtLink :to="`/admin/products/${p.id}`">ویرایش</NuxtLink>
              <button class="linkbtn" type="button" @click="remove(p)">حذف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">محصولی پیدا نشد.</p>
  </div>
</template>