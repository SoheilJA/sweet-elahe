<script setup lang="ts">
import { useAdmin, useDraft } from '~/admin-ui'
const { notify } = useAdmin()
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'متنها و تصاویر سایت' })

type Row = { key: string; value: string }
const { data: rows, refresh, error, status } = await useFetch<Row[]>('/api/admin/settings')

const form = reactive<Record<string, string>>({})
const saved = ref<Record<string, string>>({})
watch(
  rows,
  (list) => {
    saved.value = Object.fromEntries((list ?? []).map((r) => [r.key, r.value]))
    Object.assign(form, saved.value)
  },
  { immediate: true }
)

const groups = computed(() =>
  SETTING_GROUPS.map((g) => ({
    id: g.id,
    title: g.title,
    keys: Object.keys(saved.value).filter((k) => settingGroupId(k) === g.id)
  })).filter((g) => g.keys.length)
)
const changed = computed(() => Object.keys(form).filter((k) => form[k] !== saved.value[k]))
const isLong = (key: string) => (saved.value[key] ?? '').length > 70 || (saved.value[key] ?? '').includes('\n')

const busy = ref(false)
const { dirty, markSaved } = useDraft(form, busy)
const picker = ref<{ open: () => void }>()
const imageKey = ref('')
function choose(key: string) {
  imageKey.value = key
  picker.value?.open()
}

async function save() {
  if (busy.value || error.value) return
  busy.value = true
  try {
    const values = Object.fromEntries(changed.value.map((k) => [k, form[k]]))
    await $fetch('/api/admin/settings', { method: 'PUT', body: { values } })
    await refresh()
    markSaved()
    notify('ذخیره شد')
  } catch (e: any) {
    notify(e?.data?.message || 'ذخیره نشد، دوباره تلاش کنید', true)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <h1>متنها و تصاویر سایت</h1>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>
    <form @submit.prevent="save">
      <fieldset :disabled="busy || !!error">
        <section v-for="g in groups" :key="g.id" class="card group">
          <h2>{{ g.title }}</h2>
          <div v-for="key in g.keys" :key="key" class="field">
            <label :for="`s-${key}`">{{ settingLabel(key) }}</label>
            <div v-if="isImageSetting(key)" class="gallery">
              <img v-if="form[key]" :src="`/img/${form[key]}-440.webp`" :alt="settingLabel(key)" width="96" height="96">
              <button :id="`s-${key}`" type="button" class="abtn alt" @click="choose(key)">انتخاب تصویر</button>
              <button v-if="form[key]" type="button" class="linkbtn" @click="form[key] = ''">برداشتن</button>
            </div>
            <textarea
              v-else-if="isLong(key)"
              :id="`s-${key}`"
              v-model="form[key]"
              class="input"
              rows="4"
              :dir="isLtrSetting(key) ? 'ltr' : undefined"
            />
            <input
              v-else
              :id="`s-${key}`"
              v-model="form[key]"
              class="input"
              type="text"
              :dir="isLtrSetting(key) ? 'ltr' : undefined"
              :inputmode="key === 'phone' || key === 'whatsapp' ? 'tel' : undefined"
            >
          </div>
        </section>

      </fieldset>
      <div class="savebar">
        <span v-if="dirty" class="badge">تغییرهای ذخیره نشده</span>
        <button class="abtn" type="submit" :aria-busy="busy" :disabled="!!error || busy || !changed.length">
          {{ busy ? 'در حال ذخیره...' : 'ذخیره تغییرها' }}
        </button>
      </div>
    </form>
    <AdminImagePicker ref="picker" @pick="id => form[imageKey] = String(id)" />
  </div>
</template>