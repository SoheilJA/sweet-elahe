<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'دسته بندی ها' })

type Cat = { id: number; slug: string; name: string; description: string; imageId: number | null; sort: number }
const { data: cats, refresh } = await useFetch<Cat[]>('/api/admin/categories')

const blank = () => ({ id: 0, slug: '', name: '', description: '', imageId: null as number | null, sort: 0 })
const form = reactive(blank())
const picker = ref<{ open: () => void }>()
const busy = ref(false)
const message = ref('')
const failed = ref(false)

function edit(c: Cat) {
  Object.assign(form, c)
  message.value = ''
}
function reset() {
  Object.assign(form, blank())
  message.value = ''
}

async function save() {
  busy.value = true
  failed.value = false
  message.value = ''
  try {
    const body = { slug: form.slug, name: form.name, description: form.description, imageId: form.imageId, sort: form.sort }
    if (form.id) await $fetch(`/api/admin/categories/${form.id}`, { method: 'PUT', body })
    else await $fetch('/api/admin/categories', { method: 'POST', body })
    await refresh()
    reset()
    message.value = 'ذخیره شد'
  } catch (e: any) {
    failed.value = true
    message.value = e?.data?.message || 'ذخیره نشد'
  } finally {
    busy.value = false
  }
}

async function remove(c: Cat) {
  if (!confirm(`دسته «${c.name}» حذف شود؟ محصولات آن بدون دسته می مانند.`)) return
  try {
    await $fetch(`/api/admin/categories/${c.id}`, { method: 'DELETE' })
    if (form.id === c.id) reset()
    await refresh()
  } catch {
    failed.value = true
    message.value = 'حذف نشد'
  }
}
</script>

<template>
  <div>
    <h1>دسته بندی ها</h1>

    <form class="card" @submit.prevent="save">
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
      <div class="row-actions">
        <button class="abtn" type="submit" :disabled="busy">{{ form.id ? 'ذخیره تغییرها' : 'افزودن دسته' }}</button>
        <button v-if="form.id" class="abtn alt" type="button" @click="reset">انصراف</button>
        <span v-if="message && !failed" role="status" class="ok-text">{{ message }}</span>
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

    <AdminImagePicker ref="picker" @pick="(id: number) => (form.imageId = id)" />
  </div>
</template>