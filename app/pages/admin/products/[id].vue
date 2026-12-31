<script setup lang="ts">
import { useAdmin, useDraft } from '~/admin-ui'
const { notify } = useAdmin()
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const isNew = route.params.id === 'new'
useHead({ title: isNew ? 'محصول جدید' : 'ویرایش محصول' })

type Cat = { id: number; name: string }
const { data: cats, error, status } = await useFetch<Cat[]>('/api/admin/categories')

const form = reactive({
  name: '',
  slug: '',
  categoryId: null as number | null,
  price: '',
  summary: '',
  description: '',
  featured: false,
  published: true,
  sort: 0,
  images: [] as number[]
})

if (!isNew) {
  const p = await $fetch<any>(`/api/admin/products/${route.params.id}`).catch(() => null)
  if (!p) throw createError({ statusCode: 404, message: 'محصول پیدا نشد', fatal: true })
  Object.assign(form, {
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    price: p.price == null ? '' : String(p.price),
    summary: p.summary,
    description: p.description,
    featured: p.featured,
    published: p.published,
    sort: p.sort,
    images: p.images
  })
}

const picker = ref<{ open: () => void }>()
const busy = ref(false)
const { dirty, markSaved } = useDraft(form, busy)
const message = ref('')
const failed = ref(false)

function addImage(id: number) {
  if (!form.images.includes(id) && form.images.length < 12) form.images.push(id)
}
function move(i: number, step: number) {
  const j = i + step
  const list = form.images
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
}

async function save() {
  if (busy.value || error.value) return
  busy.value = true
  failed.value = false
  message.value = ''
  try {
    if (isNew) {
      await $fetch('/api/admin/products', { method: 'POST', body: form })
      markSaved()
      busy.value = false
      notify('محصول اضافه شد')
      await navigateTo('/admin/products')
    } else {
      await $fetch(`/api/admin/products/${route.params.id}`, { method: 'PUT', body: form })
      markSaved()
      notify('ذخیره شد')
    }
  } catch (e: any) {
    failed.value = true
    message.value = e?.data?.message || 'ذخیره نشد'
    notify(message.value, true)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <div class="toolbar">
      <h1>{{ isNew ? 'محصول جدید' : 'ویرایش محصول' }}</h1>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>
      <NuxtLink to="/admin/products">بازگشت به فهرست</NuxtLink>
    </div>

    <form class="card" @submit.prevent="save">
      <fieldset :disabled="busy || !!error">
        <p v-if="message && failed" class="err" role="alert">{{ message }}</p>
        <div class="form-grid">
          <div class="field">
            <label for="p-name">نام محصول</label>
            <input id="p-name" v-model="form.name" class="input" required>
          </div>
          <div class="field">
            <label for="p-slug">نشانی انگلیسی</label>
            <input id="p-slug" v-model="form.slug" class="input" dir="ltr" placeholder="raspberry-cake" required>
          </div>
          <div class="field">
            <label for="p-cat">دسته</label>
            <select id="p-cat" v-model="form.categoryId" class="input">
              <option :value="null">بدون دسته</option>
              <option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="field">
            <label for="p-price">قیمت (تومان)</label>
            <input id="p-price" v-model="form.price" class="input" inputmode="numeric" dir="ltr">
            <p class="hint">اگر خالی یا صفر باشد، «تماس بگیرید» نمایش داده می شود.</p>
          </div>
          <div class="field wide">
            <label for="p-sum">خلاصه (زیر عنوان در کارت محصول)</label>
            <input id="p-sum" v-model="form.summary" class="input">
          </div>
          <div class="field wide">
            <label for="p-desc">توضیحات کامل</label>
            <textarea id="p-desc" v-model="form.description" class="input" rows="8" />
          </div>
          <div class="field">
            <label for="p-sort">ترتیب نمایش (عدد کوچکتر اول)</label>
            <input id="p-sort" v-model.number="form.sort" class="input" type="number" min="0">
          </div>
          <div class="field">
            <label class="check"><input v-model="form.featured" type="checkbox" role="switch"> نمایش در محصولات ویژه صفحه اول</label>
            <label class="check"><input v-model="form.published" type="checkbox" role="switch"> منتشر شده (قابل دیدن در سایت)</label>
          </div>
          <div class="field wide">
            <span class="lbl">گالری تصاویر (اولی تصویر اصلی است)</span>
            <ul class="gallery">
              <li v-for="(id, i) in form.images" :key="id">
                <img :src="`/img/${id}-440.webp`" alt="" width="96" height="96">
                <span class="mini">
                  <button type="button" class="linkbtn plain" aria-label="جابجایی به راست" @click="move(i, -1)">→</button>
                  <button type="button" class="linkbtn plain" aria-label="جابجایی به چپ" @click="move(i, 1)">←</button>
                  <button type="button" class="linkbtn" @click="form.images.splice(i, 1)">حذف</button>
                </span>
              </li>
            </ul>
            <div><button class="abtn alt" type="button" @click="picker?.open()">افزودن تصویر</button></div>
          </div>
        </div>
      </fieldset>
      <div class="savebar">
        <span v-if="dirty" class="badge">تغییرهای ذخیره نشده</span>
        <button class="abtn" type="submit" :aria-busy="busy" :disabled="!!error || busy">{{ busy ? 'در حال ذخیره...' : 'ذخیره' }}</button>
      </div>
    </form>

    <AdminImagePicker ref="picker" @pick="addImage" />
  </div>
</template>