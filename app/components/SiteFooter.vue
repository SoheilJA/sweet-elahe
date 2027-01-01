<script setup lang="ts">
const site = useSite()
const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date())
const { data: catalog } = await useFetch('/api/catalog', { ...useApi() })
const categories = computed(() => catalog.value?.categories ?? [])
</script>

<template>
  <footer class="site-footer">
    <div class="foot-marquee" aria-hidden="true">
      <div class="foot-marquee-track">
        <span v-for="n in 2" :key="n">کیک <i>✦</i> شیرینی <i>✦</i> دسر <i>✦</i> سفارش با یک تماس <i>✦</i></span>
      </div>
    </div>

    <div class="wrap">
      <div class="foot-cta">
        <div>
          <span class="foot-eyebrow">یک تماس تا لحظه ای شیرین</span>
          <h2>شیرینی دلخواهتان را پیدا کردید؟</h2>
          <p>برای هماهنگی سفارش و پرسش درباره هر محصول، با ما تماس بگیرید. خوشحال می شویم کنارتان باشیم.</p>
        </div>
        <a class="btn" :href="`tel:${site.phoneTel}`">
          <AppIcon name="phone" />
          {{ site.phoneDisplay }}
        </a>
      </div>

      <div class="foot-grid">
        <section class="foot-about">
          <NuxtLink class="brand" to="/" :aria-label="`${site.name}، صفحه اصلی`">
            <BrandLogo />
            <span>{{ site.name }}</span>
          </NuxtLink>
          <p>{{ site.businessDescription || 'کیک، دسر و شیرینی دست ساز برای لحظه های شیرین شما در مشهد.' }}</p>
        </section>

        <nav aria-label="پیوندهای پایین صفحه">
          <h3 class="foot-title">دسترسی سریع</h3>
          <ul class="foot-links">
            <li v-for="item in site.nav" :key="item.to">
              <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <nav aria-label="دسته بندی محصولات">
          <h3 class="foot-title">دسته بندی محصولات</h3>
          <ul class="foot-links">
            <li v-for="category in categories" :key="category.slug">
              <NuxtLink :to="`/products/${category.slug}`">{{ category.name }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <section>
          <h3 class="foot-title">تماس با ما</h3>
          <ul class="foot-list">
            <li><a class="foot-phone" :href="`tel:${site.phoneTel}`"><AppIcon name="phone" /><bdi>{{ site.phoneDisplay }}</bdi></a></li>
            <li v-if="site.hours">{{ site.hours }}</li>
            <li v-if="site.address">{{ site.address }}</li>
            <li v-if="site.mapsUrl"><a :href="site.mapsUrl" target="_blank" rel="noopener">مسیریابی در گوگل مپس</a></li>
          </ul>
          <div v-if="site.whatsapp || site.instagram" class="foot-social">
            <a v-if="site.whatsapp" :href="site.whatsapp" target="_blank" rel="noopener" aria-label="واتساپ شیرینی الهه (پنجره جدید)">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5Z" /><path d="M8 7c0 5 4 9 9 9l1-3-3-1-1 1c-2-1-3-2-4-4l1-1-1-2Z" /></svg>
              واتساپ
            </a>
            <a v-if="site.instagram" :href="site.instagram" target="_blank" rel="noopener" aria-label="اینستاگرام شیرینی الهه (پنجره جدید)">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>
              اینستاگرام
            </a>
          </div>
        </section>
      </div>

      <div class="foot-bottom">
        <small class="copy-line">© {{ year }} {{ site.name }}. همه حقوق محفوظ است.</small>
        <a class="credit" href="https://pixoria.ir" target="_blank" rel="noopener">
          <svg class="credit-spark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C13 7 17 11 24 12 17 13 13 17 12 24 11 17 7 13 0 12 7 11 11 7 12 0Z" />
          </svg>
          <span class="credit-text">
            <b>طراحی و توسعه: پیکسوریا</b>
            <em>ایده ی شما را به تجربه ای دیدنی تبدیل می کنیم</em>
          </span>
          <AppIcon name="arrow" />
        </a>
      </div>
    </div>
  </footer>
</template>
