<script setup lang="ts">
import { useAdmin, useDraft } from '~/admin-ui'
const { notify, ask } = useAdmin()
definePageMeta({ layout: "admin", middleware: "admin" });
useHead({ title: "تصاویر" });

type Img = { id: number; alt: string; width: number; height: number };
const { data: images, refresh, error, status } = await useFetch<Img[]>("/api/admin/images");

const picker = ref<HTMLInputElement>();
const edits = reactive<Record<number, string>>({})
const busy = ref(false)
const { dirty } = useDraft(edits, busy);
const message = ref("");
const failed = ref(false);

async function onPick(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = "";
  if (!files.length) return;

  busy.value = true;
  failed.value = false;
  let done = 0;
  try {
    for (const file of files) {
      message.value = `در حال تبدیل و آپلود ${faNum(done + 1)} از ${faNum(files.length)} ...`;
      const webp = await convertToWebp(file);
      await $fetch("/api/admin/images", {
        method: "POST",
        body: { ...webp, alt: "" },
      });
      done++;
    }
    message.value = `${faNum(done)} تصویر آپلود شد`;
  } catch (e: any) {
    failed.value = true;
    message.value = e?.data?.message || e?.message || "آپلود انجام نشد";
  } finally {
    notify(message.value, failed.value)
    busy.value = false;
    await refresh();
  }
}

function updateAlt(img: Img, event: Event) {
  const alt = (event.target as HTMLInputElement).value
  if (alt === img.alt) delete edits[img.id]
  else edits[img.id] = alt
}
async function saveAlt(img: Img) {
  const alt = edits[img.id]
  if (alt === undefined || busy.value) return
  busy.value = true
  try {
    await $fetch(`/api/admin/images/${img.id}`, { method: 'PATCH', body: { alt } })
    img.alt = alt
    delete edits[img.id]
    notify('متن جایگزین ذخیره شد')
  } catch { notify('ذخیره متن انجام نشد', true) }
  finally { busy.value = false }
}

async function remove(img: Img) {
  if (
    !await ask(
      "این تصویر حذف شود؟ از تنظیمات، دسته بندیها و محصولات هم برداشته می شود.",
    )
  )
    return;
  try {
    await $fetch(`/api/admin/images/${img.id}`, { method: "DELETE" });
    delete edits[img.id]
    notify('تصویر حذف شد')
    await refresh();
  } catch {
    notify("حذف انجام نشد", true)
  }
}
</script>

<template>
  <div>
    <h1>تصاویر</h1>
    <p v-if="error" role="alert" class="err">دریافت اطلاعات انجام نشد. صفحه را دوباره بارگذاری کنید.</p>
    <div v-else-if="status === 'pending'" class="skeleton" role="status">در حال دریافت...</div>
    <div class="card">
      <p>
        تصویرها پیش از آپلود در مرورگر شما به WebP فشرده می شوند. می توانید چند
        تصویر را یکجا انتخاب کنید.
      </p>
      <input
        ref="picker"
        type="file"
        accept="image/*"
        multiple
        hidden
        @change="onPick"
      />
      <button
        class="abtn"
        type="button"
        :aria-busy="busy" :disabled="busy"
        @click="picker?.click()"
      >
        انتخاب و آپلود تصویر
      </button>
      <p role="status" :class="failed ? 'err-text' : 'ok-text'">
        {{ message }}
      </p>
    </div>

    <p v-if="dirty" class="badge section-gap">تغییرهای ذخیره نشده</p>
    <ul v-if="images?.length" class="thumbs">
      <li v-for="img in images" :key="img.id" class="card">
        <img
          :src="`/img/${img.id}-440.webp`"
          :alt="img.alt"
          width="220"
          height="220"
          loading="lazy"
        />
        <input
          class="input"
          :value="edits[img.id] ?? img.alt" :disabled="busy" aria-label="متن جایگزین"
          placeholder="متن جایگزین (alt)"
          @input="updateAlt(img, $event)" @keydown.enter="saveAlt(img)"
        />
        <button v-if="dirty && img.id in edits" class="abtn" :disabled="busy" @click="saveAlt(img)">ذخیره تغییرها</button>
        <button :disabled="busy" class="linkbtn" type="button" @click="remove(img)">حذف</button>
      </li>
    </ul>
    <p v-else-if="!error && status === 'success'" class="empty">هنوز تصویری ندارید.</p>
  </div>
</template>
