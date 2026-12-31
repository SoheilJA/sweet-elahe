<script setup lang="ts">
import { useAdmin, useDraft } from '~/admin-ui'
const { notify, ask } = useAdmin()
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'دسته بندیها' })

type Cat = { id: number; slug: string; name: string; description: string; imageId: number | null; sort: number }
const { data: cats, refresh, error, status } = await useFetch<Cat[]>('/api/admin/categories')

const blank = () => ({ id: 0, slug: '', name: '', description: '', imageId: null as number | null, sort: 0 })
const form = reactive(blank())
const picker = ref<{ open: () => void }>()
const busy = ref(false)
const { dirty, markSaved, discard } = useDraft(form, busy)
const message = ref('')
const failed = ref(false)

async function edit(c: Cat) {
  if (!await discard()) return
  Object.assign(form, c)
  markSaved()
  document.querySelector('.adm-main')?.scrollTo(0, 0)
  message.value = ''
}
async function discardAndReset() {
  if (await discard()) reset()
}
function reset() {
  Object.assign(form, blank())
  markSaved()
  message.value = ''
}

async function save() {
  if (busy.value || error.value) return
  busy.value = true
  failed.value = false
  message.value = ''
  try {
    const body = { slug: form.slug, name: form.name, description: form.description, imageId: form.imageId, sort: form.sort }
    if (form.id) await $fetch(`/api/admin/categories/${form.id}`, { method: 'PUT', body })
    else await $fetch('/api/admin/categories', { method: 'POST', body })
    await refresh()
    reset()
    notify('ذخیره شد')
  } catch (e: any) {
    failed.value = true
    message.value = e?.data?.message || 'ذخیره نشد'
    notify(message.value, true)
  } finally {
    busy.value = false
  }
}

async function remove(c: Cat) {
  if (!await ask(`دسته «${c.name}» حذف شود؟ محصولات آن بدون دسته می مانند.`)) return
  try {
    await $fetch(`/api/admin/categories/${c.id}`, { method: 'DELETE' })
    if (form.id === c.id) reset()
    await refresh()
    notify('حذف شد')
  } catch {
    failed.value = true
    message.value = 'حذف نشد'
    notify(message.value, true)
  }
}
</script>

<template>
  <div>
    <h1>دسته بندیها</h1>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>

    <form class="card" @submit.prevent="save">
      <fieldset :disabled="busy || !!error">
        <h2>{{ form.id ? 'ویرایش دسته' : 'دسته جدید' }}</h2>
        <p v-if="message && failed" class="err" role="alert">{{ message }}</p>
        <div class="form-grid">
          <div class="field">
            <label for="c-name">نام دسته</label>
            <input id="c-name" v-model="form.name" class="input" required>
          </div>
          <div class="field">
            <label for="c-slug">نشانی انگلیسی</label>
            <input id="c-slug" v-model="form.slug" class="input" dir="ltr" placeholder="cakes" required>
          </div>
          <div class="field wide">
            <label for="c-desc">توضیح کوتاه</label>
            <input id="c-desc" v-model="form.description" class="input">
          </div>
          <div class="field">
            <label for="c-sort">ترتیب نمایش (عدد کوچکتر اول)</label>
            <input id="c-sort" v-model.number="form.sort" class="input" type="number" min="0">
          </div>
          <div class="field">
            <span class="lbl">تصویر دسته</span>
            <div class="gallery">
              <img v-if="form.imageId" :src="`/img/${form.imageId}-440.webp`" alt="" width="96" height="96">
              <span v-else class="ph-box">خودکار</span>
            </div>
            <div class="row-actions">
              <button class="abtn alt" type="button" @click="picker?.open()">انتخاب تصویر</button>
              <button v-if="form.imageId" class="linkbtn" type="button" @click="form.imageId = null">برداشتن</button>
            </div>
            <p class="hint">اگر خالی بماند، تصویر اولین محصول دسته نمایش داده می شود.</p>
          </div>
        </div>
      </fieldset>
      <div class="row-actions">
        <span v-if="dirty" class="badge">تغییرهای ذخیره نشده</span>
        <button class="abtn" type="submit" :aria-busy="busy" :disabled="!!error || busy">{{ form.id ? 'ذخیره تغییرها' : 'افزودن دسته' }}</button>
        <button v-if="form.id" class="abtn alt" type="button" @click="discardAndReset">انصراف</button>
      </div>
    </form>

    <div v-if="cats?.length" class="tbl-wrap section-gap">
      <table class="tbl">
        <thead>
          <tr><th>تصویر</th><th>نام</th><th>نشانی</th><th>ترتیب</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="c in cats" :key="c.id">
            <td><img v-if="c.imageId" :src="`/img/${c.imageId}-440.webp`" alt="" width="48" height="48"></td>
            <td>{{ c.name }}</td>
            <td dir="ltr">{{ c.slug }}</td>
            <td>{{ c.sort }}</td>
            <td class="row-actions">
              <button class="linkbtn plain" type="button" @click="edit(c)">ویرایش</button>
              <button class="linkbtn" type="button" @click="remove(c)">حذف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else-if="!error && status === 'success'" class="empty">هنوز موردی ثبت نشده است.</p>

    <AdminImagePicker ref="picker" @pick="(id: number) => (form.imageId = id)" />
  </div>
</template>