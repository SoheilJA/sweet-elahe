<script setup lang="ts">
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
const { data: products, refresh } = await useFetch<P[]>('/api/admin/products')
const money = new Intl.NumberFormat('fa-IR')

async function remove(p: P) {
  if (!confirm(`محصول «${p.name}» حذف شود؟`)) return
  await $fetch(`/api/admin/products/${p.id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div>
    <div class="toolbar">
      <h1>محصولات</h1>
      <NuxtLink class="abtn" to="/admin/products/new">محصول جدید</NuxtLink>
    </div>

    <div v-if="products?.length" class="tbl-wrap">
      <table class="tbl">
        <thead>
          <tr><th>تصویر</th><th>نام</th><th>دسته</th><th>قیمت</th><th>وضعیت</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="p in products" :key="p.id">
            <td><img v-if="p.imageId" :src="`/img/${p.imageId}-440.webp`" alt="" width="48" height="48"></td>
            <td>{{ p.name }}</td>
            <td>{{ p.categoryName || '-' }}</td>
            <td>{{ p.price ? `${money.format(p.price)} تومان` : 'تماس بگیرید' }}</td>
            <td>{{ p.published ? '' : 'پنهان ' }}{{ p.featured ? 'ویژه' : '' }}</td>
            <td class="row-actions">
              <NuxtLink :to="`/admin/products/${p.id}`">ویرایش</NuxtLink>
              <button class="linkbtn" type="button" @click="remove(p)">حذف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else>هنوز محصولی ثبت نشده است.</p>
  </div>
</template>