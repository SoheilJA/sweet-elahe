<script setup lang="ts">
import "~/assets/css/catalog.css";

const site = useSite();
const t = site.text;
const {
  public: { siteUrl },
} = useRuntimeConfig();

const { data } = await useFetch("/api/faqs", { ...useApi() });
const faqs = computed(() => data.value ?? []);

const title = t("seo_faq_title", `پرسشهای متداول | ${site.name}`);
const description = t("seo_faq_description");
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogLocale: "fa_IR",
});
useHead({
  link: [{ rel: "canonical", href: `${siteUrl}/faq` }],
  script: faqs.value.length
    ? [
        jsonLdScript({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.value.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }),
      ]
    : [],
});
</script>

<template>
  <div>
    <header class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <ol>
            <li><NuxtLink to="/">خانه</NuxtLink></li>
            <li aria-current="page">پرسشهای متداول</li>
          </ol>
        </nav>
        <h1>{{ t("faq_title", "پرسشهای متداول") }}</h1>
        <p>{{ t("faq_intro") }}</p>
      </div>
    </header>

    <section class="wrap catalog">
      <div class="prose">
        <FaqList v-if="faqs.length" :items="faqs" />
        <p v-else>هنوز پرسشی ثبت نشده است.</p>
      </div>
      <CallCta title="پاسخ خود را پیدا نکردید؟" />
    </section>
  </div>
</template>
