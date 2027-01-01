<script setup lang="ts">
import { useAdmin, useDraft } from '~/admin-ui'
const { notify, ask } = useAdmin()
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'پرسشهای متداول' })

type Faq = { id: number; question: string; answer: string; active: boolean; showOnHome: boolean; sort: number }
const { data: faqs, refresh, error, status } = await useFetch<Faq[]>('/api/admin/faqs')

const blank = () => ({ id: 0, question: '', answer: '', active: true, showOnHome: false, sort: 0 })
const form = reactive(blank())
const busy = ref(false)
const { dirty, markSaved, discard } = useDraft(form, busy)
const message = ref('')
const failed = ref(false)

async function edit(f: Faq) {
  if (!await discard()) return
  Object.assign(form, f)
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
    const body = { question: form.question, answer: form.answer, active: form.active, showOnHome: form.showOnHome, sort: form.sort }
    if (form.id) await $fetch(`/api/admin/faqs/${form.id}`, { method: 'PUT', body })
    else await $fetch('/api/admin/faqs', { method: 'POST', body })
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

async function remove(f: Faq) {
  if (!await ask('این پرسش حذف شود؟')) return
  try {
    await $fetch(`/api/admin/faqs/${f.id}`, { method: 'DELETE' })
    if (form.id === f.id) reset()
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
    <h1>پرسشهای متداول</h1>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>

    <form class="card" @submit.prevent="save">
      <fieldset :disabled="busy || !!error">
        <h2>{{ form.id ? 'ویرایش پرسش' : 'پرسش جدید' }}</h2>
        <p v-if="message && failed" class="err" role="alert">{{ message }}</p>
        <div class="field">
          <label for="f-q">پرسش</label>
          <input id="f-q" v-model="form.question" class="input" required>
        </div>
        <div class="field">
          <label for="f-a">پاسخ</label>
          <textarea id="f-a" v-model="form.answer" class="input" rows="4" required />
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="f-sort">ترتیب نمایش (عدد کوچکتر اول)</label>
            <input id="f-sort" v-model.number="form.sort" class="input" type="number" min="0">
          </div>
          <div class="field">
            <label class="check"><input v-model="form.active" type="checkbox" role="switch"> فعال بودن پرسش</label>
            <label class="check"><input v-model="form.showOnHome" type="checkbox" role="switch"> نمایش در صفحه اول</label>
            <p class="hint">در صفحه اول تا شش پرسش اول (بر اساس ترتیب) دیده می شود.</p>
          </div>
        </div>
      </fieldset>
      <div class="row-actions">
        <span v-if="dirty" class="badge">تغییرهای ذخیره نشده</span>
        <button class="abtn" type="submit" :aria-busy="busy" :disabled="!!error || busy">{{ form.id ? 'ذخیره تغییرها' : 'افزودن پرسش' }}</button>
        <button v-if="form.id" class="abtn alt" type="button" @click="discardAndReset">انصراف</button>
      </div>
    </form>

    <div v-if="faqs?.length" class="tbl-wrap section-gap">
      <table class="tbl">
        <thead>
          <tr><th>پرسش</th><th>فعال</th><th>صفحه اول</th><th>ترتیب</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="f in faqs" :key="f.id">
            <td>{{ f.question }}</td>
            <td>{{ f.active ? 'بله' : '-' }}</td>
            <td>{{ f.showOnHome ? 'بله' : '-' }}</td>
            <td>{{ f.sort }}</td>
            <td class="row-actions">
              <button class="linkbtn plain" type="button" @click="edit(f)">ویرایش</button>
              <button class="linkbtn" type="button" @click="remove(f)">حذف</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else-if="!error && status === 'success'" class="empty">هنوز موردی ثبت نشده است.</p>
  </div>
</template>