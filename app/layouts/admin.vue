<script setup lang="ts">
import "~/assets/css/admin.css";

useHead({
  title: "پنل مدیریت",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});

const { clear } = useUserSession();
async function logout() {
  await clear();
  await navigateTo("/admin/login");
}

const publishing = ref(false);
const publishMessage = ref("");

async function publish() {
  if (
    !confirm("تغییرها در سایت عمومی منتشر شود؟ حدود ۲ تا ۳ دقیقه طول می کشد.")
  )
    return;
  publishing.value = true;
  publishMessage.value = "";
  try {
    await $fetch("/api/admin/publish", { method: "POST" });
    publishMessage.value =
      "درخواست انتشار ارسال شد. حدود ۲ تا ۳ دقیقه دیگر در سایت دیده می شود.";
  } catch (e: any) {
    publishMessage.value = e?.data?.message || "انتشار انجام نشد";
  } finally {
    publishing.value = false;
  }
}
</script>

<template>
  <div class="adm">
    <aside class="adm-side">
      <strong class="adm-brand">پنل شیرینی الهه</strong>
      <nav aria-label="منوی مدیریت">
        <NuxtLink to="/admin">داشبورد</NuxtLink>
        <NuxtLink to="/admin/settings">متن های سایت</NuxtLink>
        <NuxtLink to="/admin/images">تصاویر</NuxtLink>
        <NuxtLink to="/admin/categories">دسته بندی ها</NuxtLink>
        <NuxtLink to="/admin/products">محصولات</NuxtLink>
        <NuxtLink to="/admin/faqs">پرسشهای متداول</NuxtLink>
      </nav>
      <div class="adm-foot">
        <button
          type="button"
          class="pub"
          :disabled="publishing"
          @click="publish"
        >
          انتشار تغییرها
        </button>
        <p v-if="publishMessage" class="pub-msg" role="status">
          {{ publishMessage }}
        </p>
        <a href="/" target="_blank" rel="noopener">دیدن سایت</a>
        <button type="button" @click="logout">خروج</button>
      </div>
    </aside>
    <main class="adm-main">
      <slot />
    </main>
  </div>
</template>
