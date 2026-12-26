<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'متنهای سایت' })

type Row = { key: string; value: string }
const { data: rows, refresh } = await useFetch<Row[]>('/api/admin/settings')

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
const message = ref('')
const failed = ref(false)

async function save() {
  busy.value = true
  message.value = ''
  failed.value = false
  try {
    const values = Object.fromEntries(changed.value.map((k) => [k, form[k]]))
    await $fetch('/api/admin/settings', { method: 'PUT', body: { values } })
    await refresh()
    message.value = 'تغییرها ذخیره شد'
  } catch (e: any) {
    failed.value = true
    message.value = e?.data?.message || 'ذخیره نشد، دوباره تلاش کنید'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <h1>متنهای سایت</h1>
    <form @submit.prevent="save">
      <section v-for="g in groups" :key="g.id" class="card group">
        <h2>{{ g.title }}</h2>
        <div v-for="key in g.keys" :key="key" class="field">
          <label :for="`s-${key}`">{{ settingLabel(key) }}</label>
          <textarea
            v-if="isLong(key)"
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

      <div class="savebar">
        <button class="abtn" type="submit" :disabled="busy || !changed.length">
          {{ busy ? 'در حال ذخیره...' : 'ذخیره تغییرها' }}
        </button>
        <span role="status" :class="failed ? 'err-text' : 'ok-text'">{{ message }}</span>
      </div>
    </form>
  </div>
</template>