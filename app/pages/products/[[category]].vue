<script setup lang="ts">
import "~/assets/css/catalog.css";

definePageMeta({ key: "catalog" });

const route = useRoute();
const site = useSite();
const {
  public: { siteUrl },
} = useRuntimeConfig();
const slug = computed(() => (route.params.category as string) || "");

const { data, error, status } = await useFetch("/api/catalog", {
  query: { category: slug },
  ...useApi(),
});
if (error.value?.statusCode === 404) {
  throw createError({
    statusCode: 404,
    message: "این دسته پیدا نشد",
    fatal: true,
  });
}
if (import.meta.dev && error.value) throw error.value;

watch(error, (value) => {
  if (value?.statusCode === 404) {
    showError({ statusCode: 404, message: "این دسته پیدا نشد" });
  }
});

const cats = computed(() => data.value?.categories ?? []);
const category = computed(() => data.value?.category ?? null);
const all = computed(() => data.value?.products ?? []);

const q = ref("");
const norm = (s: string) =>
  s.replace(/ي/g, "ی").replace(/ك/g, "ک").toLowerCase();
const shown = computed(() => {
  const term = norm(q.value.trim());
  if (!term) return all.value;
  return all.value.filter((p) => norm(`${p.name} ${p.summary}`).includes(term));
});

const heading = computed(() => category.value?.name ?? "محصولات شیرینی الهه");
const intro = computed(() =>
  category.value
    ? category.value.description ||
      `${category.value.name} شیرینی الهه را ببینید و برای سفارش تماس بگیرید.`
    : "کیک، دسر و شیرینی خانگی را ببینید و هر کدام را که پسندیدید، با یک تماس سفارش بدهید.",
);
const title = computed(() =>
  category.value
    ? `${category.value.name} | ${site.name}`
    : `کیک، دسر و شیرینی خانگی؛ همه محصولات | ${site.name}`,
);

useSeoMeta({
  title,
  description: intro,
  ogTitle: title,
  ogDescription: intro,
  ogType: "website",
  ogLocale: "fa_IR",
});
useHead({
  link: [
    {
      rel: "canonical",
      href: computed(
        () => `${siteUrl}/products${slug.value ? `/${slug.value}` : ""}`,
      ),
    },
  ],
});

onMounted(() => {
  if (route.hash === "#search") document.getElementById("q")?.focus();
});
</script>

<template>
  <div>
    <header class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <ol>
            <li><NuxtLink to="/">خانه</NuxtLink></li>
            <li v-if="category"><NuxtLink to="/products">محصولات</NuxtLink></li>
            <li aria-current="page">{{ heading }}</li>
          </ol>
        </nav>
        <h1>{{ heading }}</h1>
        <p>{{ intro }}</p>

        <ul v-if="cats.length" class="chips" aria-label="دسته بندی محصولات">
          <li><NuxtLink to="/products">همه</NuxtLink></li>
          <li v-for="c in cats" :key="c.slug">
            <NuxtLink :to="`/products/${c.slug}`">{{ c.name }}</NuxtLink>
          </li>
        </ul>

        <div id="search">
          <label class="sr-only" for="q">جستجو در محصولات</label>
          <input
            id="q"
            v-model="q"
            type="search"
            class="search"
            placeholder="جستجوی نام کیک یا دسر ..."
          />
        </div>
      </div>
    </header>

    <section class="wrap catalog" :aria-busy="status === 'pending'">
      <h2 class="sr-only">فهرست محصولات</h2>
      <Transition name="catalog-swap" mode="out-in">
        <div :key="category?.slug || 'all'">
          <div v-if="shown.length" class="product-grid catalog-grid">
            <ProductCard
              v-for="(p, index) in shown"
              :key="p.slug"
              :product="p"
              :style="{ '--card-delay': `${Math.min(index, 5) * 35}ms` }"
            />
          </div>
          <p v-else class="empty">
            {{
              q
                ? "محصولی با این نام پیدا نشد."
                : "هنوز محصولی در این بخش ثبت نشده است."
            }}
            <template v-if="site.phone">
              برای سفارش خاص با {{ site.phoneDisplay }} تماس بگیرید.
            </template>
          </p>
        </div>
      </Transition>
    </section>
  </div>
</template>
