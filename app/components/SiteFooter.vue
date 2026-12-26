<script setup lang="ts">
const site = useSite();
const year = new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(
  new Date(),
);
</script>

<template>
  <footer class="site-footer">
    <div class="wrap">
      <h2>شیرینی دلخواهتان را پیدا کردید؟</h2>
      <p>
        برای هماهنگی سفارش و پرسش درباره هر محصول، با ما تماس بگیرید. خوشحال می
        شویم کنارتان باشیم.
      </p>
      <a class="btn" :href="`tel:${site.phoneTel}`">
        <AppIcon name="phone" />
        {{ site.phoneDisplay }}
      </a>

      <div class="foot">
        <NuxtLink class="brand" to="/">
          <BrandLogo />
          <span>{{ site.name }}</span>
        </NuxtLink>
        <nav class="foot-nav" aria-label="پیوندهای پایین صفحه">
          <NuxtLink v-for="item in site.nav" :key="item.to" :to="item.to">{{
            item.label
          }}</NuxtLink>
        </nav>
        <a class="to-top" href="#top">بازگشت به بالا<AppIcon name="arrow" /></a>
      </div>

      <div class="foot-contact">
        <a :href="`tel:${site.phoneTel}`">تماس تلفنی</a>
        <a
          v-if="site.whatsapp"
          :href="site.whatsapp"
          target="_blank"
          rel="noopener"
          >واتساپ</a
        >
        <a
          v-if="site.instagram"
          :href="site.instagram"
          target="_blank"
          rel="noopener"
          >اینستاگرام</a
        >
      </div>
      <small class="copy-line"
        >© {{ year }} {{ site.name }}. همه حقوق محفوظ است.</small
      >
    </div>
  </footer>
</template>
