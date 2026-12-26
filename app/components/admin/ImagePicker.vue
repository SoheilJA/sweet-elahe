<script setup lang="ts">
type Img = { id: number; alt: string }

const emit = defineEmits<{ pick: [id: number] }>()
const dialog = ref<HTMLDialogElement>()
const fileInput = ref<HTMLInputElement>()
const images = ref<Img[]>([])
const busy = ref(false)
const message = ref('')

async function load() {
  images.value = await $fetch<Img[]>('/api/admin/images')
}

async function open() {
  message.value = ''
  await load()
  dialog.value?.showModal()
}

function choose(id: number) {
  emit('pick', id)
  dialog.value?.close()
}

async function upload(e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (!files.length) return
  busy.value = true
  message.value = ''
  try {
    for (const file of files) {
      const webp = await convertToWebp(file)
      await $fetch('/api/admin/images', { method: 'POST', body: { ...webp, alt: '' } })
    }
    await load()
  } catch (err: any) {
    message.value = err?.data?.message || err?.message || 'آپلود انجام نشد'
  } finally {
    busy.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="picker">
    <div class="picker-head">
      <strong>انتخاب تصویر</strong>
      <button type="button" class="linkbtn" @click="dialog?.close()">بستن</button>
    </div>
    <input ref="fileInput" type="file" accept="image/*" multiple hidden @change="upload">
    <button class="abtn" type="button" :disabled="busy" @click="fileInput?.click()">
      {{ busy ? 'در حال آپلود...' : 'آپلود تصویر جدید' }}
    </button>
    <span v-if="message" class="err-text">{{ message }}</span>
    <ul v-if="images.length" class="thumbs">
      <li v-for="img in images" :key="img.id">
        <button type="button" class="pick" @click="choose(img.id)">
          <img :src="`/img/${img.id}-440.webp`" :alt="img.alt" width="160" height="160" loading="lazy">
        </button>
      </li>
    </ul>
    <p v-else>هنوز تصویری آپلود نشده است.</p>
  </dialog>
</template>