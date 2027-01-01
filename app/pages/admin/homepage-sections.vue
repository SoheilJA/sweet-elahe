<script setup lang="ts">
import { useAdmin, useDraft } from '~/admin-ui'
const { notify, ask } = useAdmin()
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'بخشهای صفحه اول' })

type Section = {
  id: number
  key: string
  title: string
  subtitle: string
  content: string
  imageId: number | null
  imageAlt: string
  buttonText: string
  buttonUrl: string
  sort: number
  active: boolean
}
const { data: sections, refresh, error, status } = await useFetch<Section[]>('/api/admin/homepage-sections')
const blank = (): Section => ({ id: 0, key: '', title: '', subtitle: '', content: '', imageId: null, imageAlt: '', buttonText: '', buttonUrl: '', sort: 0, active: true })
const form = reactive<Section>(blank())
const busy = ref(false)
const { dirty, markSaved, discard } = useDraft(form, busy)
const picker = ref<{ open: () => void }>()
const message = ref('')

async function edit(section: Section) {
  if (!await discard()) return
  Object.assign(form, section)
  markSaved()
  message.value = ''
  document.querySelector('.adm-main')?.scrollTo(0, 0)
}
async function reset() {
  if (await discard()) {
    Object.assign(form, blank())
    markSaved()
    message.value = ''
  }
}
async function save() {
  if (busy.value || error.value) return
  busy.value = true
  message.value = ''
  try {
    const body = {
      key: form.key,
      title: form.title,
      subtitle: form.subtitle,
      content: form.content,
      imageId: form.imageId,
      imageAlt: form.imageAlt,
      buttonText: form.buttonText,
      buttonUrl: form.buttonUrl,
      sort: form.sort,
      active: form.active
    }
    if (form.id) await $fetch(`/api/admin/homepage-sections/${form.id}`, { method: 'PUT', body })
    else await $fetch('/api/admin/homepage-sections', { method: 'POST', body })
    await refresh()
    Object.assign(form, blank())
    markSaved()
    notify('ذخیره شد')
  } catch (e: any) {
    message.value = e?.data?.message || 'ذخیره نشد'
    notify(message.value, true)
  } finally {
    busy.value = false
  }
}
async function remove(section: Section) {
  if (!await ask('این بخش حذف شود؟')) return
  try {
    await $fetch(`/api/admin/homepage-sections/${section.id}`, { method: 'DELETE' })
    if (form.id === section.id) Object.assign(form, blank())
    await refresh()
    notify('حذف شد')
  } catch {
    notify('حذف نشد', true)
  }
}
</script>

<template>
  <div>
    <h1>بخشهای صفحه اول</h1>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>

    <form class="card" @submit.prevent="save">
      <fieldset :disabled="busy || !!error">
        <h2>{{ form.id ? 'ویرایش بخش' : 'بخش جدید' }}</h2>
        <p v-if="message" class="err" role="alert">{{ message }}</p>
        <div class="form-grid">
          <div class="field">
            <label for="hs-key">شناسه انگلیسی</label>
            <input id="hs-key" v-model="form.key" class="input" dir="ltr" required placeholder="birthday">
          </div>
          <div class="field">
            <label for="hs-sort">ترتیب نمایش (عدد کوچکتر اول)</label>
            <input id="hs-sort" v-model.number="form.sort" class="input" type="number" min="0">
          </div>
        </div>
        <div class="field">
          <label for="hs-title">عنوان بخش</label>
          <input id="hs-title" v-model="form.title" class="input" required>
        </div>
        <div class="field">
          <label for="hs-subtitle">زیرعنوان</label>
          <input id="hs-subtitle" v-model="form.subtitle" class="input">
        </div>
        <div class="field">
          <label for="hs-content">متن اصلی</label>
          <textarea id="hs-content" v-model="form.content" class="input" rows="7" />
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="hs-image">تصویر بخش</label>
            <div class="gallery">
              <img v-if="form.imageId" :src="`/img/${form.imageId}-440.webp`" :alt="form.imageAlt || form.title" width="96" height="96">
              <button id="hs-image" type="button" class="abtn alt" @click="picker?.open()">انتخاب تصویر</button>
              <button v-if="form.imageId" type="button" class="linkbtn" @click="form.imageId = null">برداشتن</button>
            </div>
          </div>
          <div class="field">
            <label for="hs-alt">متن جایگزین تصویر</label>
            <input id="hs-alt" v-model="form.imageAlt" class="input">
          </div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="hs-button-text">متن دکمه</label>
            <input id="hs-button-text" v-model="form.buttonText" class="input">
          </div>
          <div class="field">
            <label for="hs-button-url">نشانی دکمه</label>
            <input id="hs-button-url" v-model="form.buttonUrl" class="input" dir="ltr" placeholder="/products یا whatsapp">
          </div>
        </div>
        <label class="check"><input v-model="form.active" type="checkbox" role="switch"> فعال بودن در صفحه اول</label>
      </fieldset>
      <div class="row-actions">
        <span v-if="dirty" class="badge">تغییرهای ذخیره نشده</span>
        <button class="abtn" type="submit" :aria-busy="busy" :disabled="!!error || busy">{{ form.id ? 'ذخیره تغییرها' : 'افزودن بخش' }}</button>
        <button v-if="form.id" class="abtn alt" type="button" @click="reset">انصراف</button>
      </div>
    </form>

    <div v-if="sections?.length" class="tbl-wrap section-gap">
      <table class="tbl">
        <thead><tr><th>بخش</th><th>وضعیت</th><th>ترتیب</th><th /></tr></thead>
        <tbody>
          <tr v-for="section in sections" :key="section.id">
            <td>{{ section.title }}</td>
            <td>{{ section.active ? 'فعال' : 'غیرفعال' }}</td>
            <td>{{ section.sort }}</td>
            <td class="row-actions">
              <button class="linkbtn plain" type="button" @click="edit(section)">ویرایش</button>
              <button class="linkbtn" type="button" @click="remove(section)">حذف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <AdminImagePicker ref="picker" @pick="id => form.imageId = Number(id)" />
  </div>
</template>
