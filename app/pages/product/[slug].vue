<script setup lang="ts">
import "~/assets/css/catalog.css";

const route = useRoute();
const site = useSite();
const {
  public: { siteUrl },
} = useRuntimeConfig();

const { data, error } = await useFetch(`/api/product/${route.params.slug}`, {
  ...useApi(),
});
if (import.meta.dev && error.value && error.value.statusCode !== 404)
  throw error.value;
if (!data.value)
  throw createError({
    statusCode: 404,
    message: "این محصول پیدا نشد",
    fatal: true,
  });

const { product, images, related } = data.value;
const current = ref(0);
const hero = computed(() => images[current.value]);

const priceText = product.price
  ? `${new Intl.NumberFormat("fa-IR").format(product.price)} تومان`
  : "قیمت: تماس بگیرید";

const url = `${siteUrl}/product/${product.slug}`;
const title = `${product.name}${product.categoryName ? ` | ${product.categoryName}` : ""} | ${site.name}`;
const description = (
  product.summary ||
  product.description ||
  `${product.name} شیرینی الهه`
)
  .replace(/\s+/g, " ")
  .slice(0, 160);
const imageUrls = images.map((i) => `${siteUrl}/img/${i.id}-850.webp`);

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogLocale: "fa_IR",
  ...(imageUrls.length ? { ogImage: imageUrls[0] } : {}),
  twitterCard: "summary_large_image",
});

const crumbs = [
  { name: "خانه", url: `${siteUrl}/` },
  { name: "محصولات", url: `${siteUrl}/products` },
  ...(product.categorySlug
    ? [
        {
          name: product.categoryName!,
          url: `${siteUrl}/products/${product.categorySlug}`,
        },
      ]
    : []),
  { name: product.name, url },
];

useHead({
  link: [{ rel: "canonical", href: url }],
  script: [
    jsonLdScript({
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description,
      url,
      image: imageUrls,
      brand: { "@type": "Brand", name: site.name },
      ...(product.price
        ? {
            offers: {
              "@type": "Offer",
              priceCurrency: "IRR",
              price: product.price * 10,
              availability: "https://schema.org/InStock",
              url,
            },
          }
        : {}),
    }),
    jsonLdScript({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: c.url,
      })),
    }),
  ],
});
</script>

<template>
  <article class="wrap catalog">
    <nav class="crumbs" aria-label="مسیر صفحه">
      <ol>
        <li><NuxtLink to="/">خانه</NuxtLink></li>
        <li><NuxtLink to="/products">محصولات</NuxtLink></li>
        <li v-if="product.categorySlug">
          <NuxtLink :to="`/products/${product.categorySlug}`">{{
            product.categoryName
          }}</NuxtLink>
        </li>
        <li aria-current="page">{{ product.name }}</li>
      </ol>
    </nav>

    <div class="pd">
      <div>
        <div class="pd-main">
          <img
            v-if="hero"
            :key="hero.id"
            :src="`/img/${hero.id}-850.webp`"
            :srcset="`/img/${hero.id}-440.webp 440w, /img/${hero.id}-850.webp 850w`"
            sizes="(max-width: 800px) 100vw, 560px"
            :width="hero.width"
            :height="hero.height"
            :alt="hero.alt || product.name"
            fetchpriority="high"
            decoding="async"
          />
          <BrandLogo v-else />
        </div>
        <ul v-if="images.length > 1" class="pd-thumbs">
          <li v-for="(img, i) in images" :key="img.id">
            <button
              type="button"
              :aria-current="i === current"
              :aria-label="`نمایش تصویر ${faNum(i + 1)}`"
              @click="current = i"
            >
              <img
                :src="`/img/${img.id}-440.webp`"
                alt=""
                width="74"
                height="74"
                loading="lazy"
              />
            </button>
          </li>
        </ul>
      </div>

      <div class="pd-info">
        <p v-if="product.categoryName" class="label">
          {{ product.categoryName }}
        </p>
        <h1>{{ product.name }}</h1>
        <p class="pd-price">{{ priceText }}</p>
        <p v-if="product.summary" class="pd-sum">{{ product.summary }}</p>
        <p v-if="product.description" class="pd-desc">
          {{ product.description }}
        </p>

        <div v-if="site.phone" class="pd-cta">
          <a class="btn" :href="`tel:${site.phone}`">
            <AppIcon name="phone" />
            تماس برای سفارش: {{ site.phoneDisplay }}
          </a>
          <a
            v-if="site.whatsapp"
            class="btn outline"
            :href="site.whatsapp"
            target="_blank"
            rel="noopener"
          >
            پیام در واتساپ
          </a>
        </div>
        <p class="pd-note">
          سفارش شما با یک تماس ثبت می شود. زمان تحویل و جزئیات کیک را با هم
          هماهنگ می کنیم.
        </p>
      </div>
    </div>

    <section v-if="related.length" class="pd-related">
      <h2>شاید اینها را هم دوست داشته باشید</h2>
      <div class="product-grid">
        <ProductCard v-for="p in related" :key="p.slug" :product="p" />
      </div>
    </section>
  </article>
</template>
