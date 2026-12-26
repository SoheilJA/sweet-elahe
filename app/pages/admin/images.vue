<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin" });
useHead({ title: "تصاویر" });

type Img = { id: number; alt: string; width: number; height: number };
const { data: images, refresh } = await useFetch<Img[]>("/api/admin/images");

const picker = ref<HTMLInputElement>();
const busy = ref(false);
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
    busy.value = false;
    await refresh();
  }
}

async function saveAlt(img: Img, e: Event) {
  const alt = (e.target as HTMLInputElement).value;
  await $fetch(`/api/admin/images/${img.id}`, {
    method: "PATCH",
    body: { alt },
  });
}

async function remove(img: Img) {
  if (
    !confirm(
      "این تصویر حذف شود؟ از دسته ها و محصولاتی که از آن استفاده می کنند هم برداشته می شود.",
    )
  )
    return;
  try {
    await $fetch(`/api/admin/images/${img.id}`, { method: "DELETE" });
    await refresh();
  } catch {
    failed.value = true;
    message.value = "حذف انجام نشد";
  }
}
</script>

<template>
  <div>
    <h1>تصاویر</h1>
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
        :disabled="busy"
        @click="picker?.click()"
      >
        انتخاب و آپلود تصویر
      </button>
      <p role="status" :class="failed ? 'err-text' : 'ok-text'">
        {{ message }}
      </p>
    </div>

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
          :value="img.alt"
          placeholder="متن جایگزین (alt)"
          @change="saveAlt(img, $event)"
        />
        <button class="linkbtn" type="button" @click="remove(img)">حذف</button>
      </li>
    </ul>
  </div>
</template>
