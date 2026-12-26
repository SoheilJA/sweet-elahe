<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'پرسشهای متداول' })

type Faq = { id: number; question: string; answer: string; showOnHome: boolean; sort: number }
const { data: faqs, refresh } = await useFetch<Faq[]>('/api/admin/faqs')

const blank = () => ({ id: 0, question: '', answer: '', showOnHome: false, sort: 0 })
const form = reactive(blank())
const busy = ref(false)
const message = ref('')
const failed = ref(false)

function edit(f: Faq) {
  Object.assign(form, f)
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
    const body = { question: form.question, answer: form.answer, showOnHome: form.showOnHome, sort: form.sort }
    if (form.id) await $fetch(`/api/admin/faqs/${form.id}`, { method: 'PUT', body })
    else await $fetch('/api/admin/faqs', { method: 'POST', body })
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

async function remove(f: Faq) {
  if (!confirm('این پرسش حذف شود؟')) return
  try {
    await $fetch(`/api/admin/faqs/${f.id}`, { method: 'DELETE' })
    if (form.id === f.id) reset()
    await refresh()
  } catch {
    failed.value = true
    message.value = 'حذف نشد'
  }
}
</script>

<template>
  <div>
    <h1>پرسشهای متداول</h1>

    <form class="card" @submit.prevent="save">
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
          <label class="check"><input v-model="form.showOnHome" type="checkbox"> نمایش در صفحه اول</label>
          <p class="hint">در صفحه اول فقط چهار پرسش اول (بر اساس ترتیب) دیده می شود.</p>
        </div>
      </div>
      <div class="row-actions">
        <button class="abtn" type="submit" :disabled="busy">{{ form.id ? 'ذخیره تغییرها' : 'افزودن پرسش' }}</button>
        <button v-if="form.id" class="abtn alt" type="button" @click="reset">انصراف</button>
        <span v-if="message && !failed" role="status" class="ok-text">{{ message }}</span>
      </div>
    </form>

    <div v-if="faqs?.length" class="tbl-wrap section-gap">
      <table class="tbl">
        <thead>
          <tr><th>پرسش</th><th>صفحه اول</th><th>ترتیب</th><th /></tr>
        </thead>
        <tbody>
          <tr v-for="f in faqs" :key="f.id">
            <td>{{ f.question }}</td>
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
  </div>
</template>