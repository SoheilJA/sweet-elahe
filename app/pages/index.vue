<script setup lang="ts">
import "~/assets/css/home.css";

const site = useSite();
const t = site.text;
const {
  public: { siteUrl },
} = useRuntimeConfig();
const { data, error } = await useFetch("/api/home", { ...useApi() });
if (import.meta.dev && error.value) {
  console.error("[homepage] Failed to load /api/home:", error.value);
}

const cats = computed(() => data.value?.categories ?? []);
const featured = computed(() => data.value?.featured ?? []);
const faqs = computed(() => data.value?.faqs ?? []);
const sections = computed(() => data.value?.sections ?? []);
const heroImage = computed(() => site.image('hero_image') ?? featured.value[0]?.imageId ?? null);
const storyImage = computed(
  () => site.image('story_image') ?? featured.value[3]?.imageId ?? featured.value[1]?.imageId ?? null,
);
const shareImage = site.image('seo_image') ?? heroImage.value;
const igHandle = site.instagram.split("/").filter(Boolean).pop() || "";

const title = t("seo_home_title", "کیک، دسر و شیرینی خانگی | شیرینی الهه");
const description = t("seo_home_description");
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogLocale: "fa_IR",
  ogImage: shareImage
    ? `${siteUrl}/img/${shareImage}-850.webp`
    : undefined,
  twitterCard: "summary_large_image",
});

useHead({
  link: [{ rel: "canonical", href: `${siteUrl}/` }],
  script: [
    jsonLdScript({
      "@context": "https://schema.org",
      "@type": "Bakery",
      name: site.name,
      url: siteUrl,
      ...(heroImage.value
        ? { image: `${siteUrl}/img/${heroImage.value}-850.webp` }
        : {}),
      ...(site.phone ? { telephone: site.phone.replace(/^0/, "+98") } : {}),
      ...(site.instagram ? { sameAs: [site.instagram] } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: site.city,
        addressRegion: site.province,
        streetAddress: site.address,
        addressCountry: "IR",
      },
      ...(site.latitude && site.longitude
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: site.latitude,
              longitude: site.longitude,
            },
          }
        : {}),
    }),
    jsonLdScript({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      url: siteUrl,
      inLanguage: "fa",
    }),
  ],
});
</script>

<template>
  <div>
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <div class="label">
            <i class="star" aria-hidden="true" />{{ t("hero_label") }}
          </div>
          <h1>
            {{ t("hero_title") }} <em>{{ t("hero_title_em") }}</em>
          </h1>
          <p class="hero-text">{{ t("hero_text") }}</p>
          <div class="actions">
            <a class="btn" :href="`tel:${site.phoneTel}`"
              ><AppIcon name="phone" />{{ site.phoneDisplay }}</a
            >
            <NuxtLink class="textlink" to="/products"
              >مشاهده محصولات<AppIcon name="arrow"
            /></NuxtLink>
          </div>
        </div>
        <div class="arch">
          <AppImg
            :id="heroImage"
            :alt="featured[0]?.name || site.name"
            priority
            sizes="(max-width:700px) 80vw, 440px"
          />
          <div class="seal">
            <BrandLogo /><span>{{ t("hero_badge") }}</span>
          </div>
          <i class="star s1" aria-hidden="true" />
          <i class="star s2" aria-hidden="true" />
        </div>
      </div>
    </section>

    <div class="wrap feats">
      <h2 class="sr-only">چرا {{ site.name }}؟</h2>
      <div v-for="n in 3" :key="n" class="feat">
        <i class="star" aria-hidden="true" />
        <div>
          <h3>{{ t(`feat${n}_title`) }}</h3>
          <p>{{ t(`feat${n}_text`) }}</p>
        </div>
      </div>
    </div>

    <div v-if="cats.length" class="blush">
      <section class="wrap section">
        <div class="sec-head">
          <h2>{{ t("cats_title", "دسته بندی محصولات") }}</h2>
          <NuxtLink class="textlink" to="/products"
            >همه محصولات<AppIcon name="arrow"
          /></NuxtLink>
        </div>
        <div class="cats">
          <NuxtLink
            v-for="c in cats"
            :key="c.slug"
            class="cat"
            :to="`/products/${c.slug}`"
          >
            <AppImg :id="c.imageId" :alt="c.name" />
            {{ c.name }}
          </NuxtLink>
        </div>
      </section>
    </div>

    <section v-if="featured.length" class="wrap section">
      <div class="sec-head">
        <div>
          <h2>{{ t("featured_title", "محصولات ویژه الهه") }}</h2>
          <p>
            {{
              t(
                "featured_text",
                "چند انتخاب محبوب برای شروع. هر کدام را باز کنید و با یک تماس سفارش بدهید.",
              )
            }}
          </p>
        </div>
        <NuxtLink class="textlink" to="/products"
          >دیدن همه<AppIcon name="arrow"
        /></NuxtLink>
      </div>
      <div class="product-grid">
        <ProductCard v-for="p in featured" :key="p.slug" :product="p" />
      </div>
    </section>

    <section
      v-for="(section, index) in sections"
      :key="section.key"
      class="wrap section dynamic-section"
      :class="{ 'dynamic-section-alt': index % 2 === 1 }"
      :style="{ '--section-index': index }"
    >
      <div class="dynamic-section-grid" :class="{ 'has-image': section.imageId }">
        <AppImg
          v-if="section.imageId"
          :id="section.imageId"
          :alt="section.imageAlt || section.title"
          sizes="(max-width: 800px) 100vw, 440px"
        />
        <div class="dynamic-section-copy">
          <span class="dynamic-section-number" aria-hidden="true">{{ faNum(index + 1) }}</span>
          <p v-if="section.subtitle" class="label">{{ section.subtitle }}</p>
          <h2>{{ section.title }}</h2>
          <p v-if="section.content" class="dynamic-copy">{{ section.content }}</p>
          <NuxtLink
            v-if="section.buttonText && section.buttonUrl && section.buttonUrl !== 'whatsapp'"
            class="textlink"
            :to="section.buttonUrl"
          >
            {{ section.buttonText }}<AppIcon name="arrow" />
          </NuxtLink>
          <a
            v-else-if="section.buttonText && section.buttonUrl === 'whatsapp' && site.whatsapp"
            class="textlink"
            :href="site.whatsapp"
            target="_blank"
            rel="noopener"
          >
            {{ section.buttonText }}<AppIcon name="arrow" />
          </a>
        </div>
      </div>
    </section>

    <section class="wrap section">
      <h2>{{ t("steps_title") }}</h2>
      <div class="steps">
        <div v-for="n in 3" :key="n" class="step">
          <span class="step-num">{{ faNum(n) }}</span>
          <h3>{{ t(`step${n}_title`) }}</h3>
          <p>{{ t(`step${n}_text`) }}</p>
        </div>
      </div>
    </section>

    <section class="story section">
      <div class="wrap story-grid">
        <AppImg :id="storyImage" :alt="t('story_title')" />
        <div>
          <div class="label">
            <i class="star" aria-hidden="true" />{{ t("story_label") }}
          </div>
          <h2>{{ t("story_title") }}</h2>
          <p>{{ t("story_text") }}</p>
          <NuxtLink class="textlink" to="/about"
            >داستان {{ site.name }}<AppIcon name="arrow"
          /></NuxtLink>
        </div>
      </div>
    </section>

    <section class="wrap section">
      <div class="contact-card">
        <div>
          <h2>{{ t("contact_title", "با ما در تماس باشید") }}</h2>
          <p>
            {{
              t(
                "contact_text",
                "برای سفارش، پرسش درباره یک محصول یا هماهنگی طرح دلخواه، تماس بگیرید یا در واتساپ پیام بدهید.",
              )
            }}
          </p>
          <div class="actions">
            <a class="btn" :href="`tel:${site.phoneTel}`"
              ><AppIcon name="phone" />{{ site.phoneDisplay }}</a
            >
            <a
              v-if="site.whatsapp"
              class="textlink"
              :href="site.whatsapp"
              target="_blank"
              rel="noopener"
              >پیام در واتساپ<AppIcon name="arrow"
            /></a>
          </div>
        </div>
        <dl class="info">
          <div>
            <dt>تلفن</dt>
            <dd>
              <a :href="`tel:${site.phoneTel}`">{{ site.phoneDisplay }}</a>
            </dd>
          </div>
          <div v-if="site.whatsapp">
            <dt>واتساپ</dt>
            <dd>
              <a :href="site.whatsapp" target="_blank" rel="noopener"
                >ارسال پیام</a
              >
            </dd>
          </div>
          <div v-if="site.instagram">
            <dt>اینستاگرام</dt>
            <dd>
              <a :href="site.instagram" target="_blank" rel="noopener"
                ><bdi>@{{ igHandle }}</bdi></a
              >
            </dd>
          </div>
          <div v-if="site.address">
            <dt>نشانی</dt>
            <dd>{{ site.address }}</dd>
          </div>
          <div v-if="site.hours">
            <dt>ساعت پاسخگویی</dt>
            <dd>{{ site.hours }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section v-if="faqs.length" class="wrap section faq-wrap">
      <div>
        <h2>{{ t("faq_title", "پرسشهای متداول") }}</h2>
        <NuxtLink class="textlink" to="/faq"
          >همه پرسشها<AppIcon name="arrow"
        /></NuxtLink>
      </div>
      <FaqList :items="faqs" />
    </section>
  </div>
</template>
