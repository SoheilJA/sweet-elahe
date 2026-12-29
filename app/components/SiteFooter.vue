<script setup lang="ts">
const site = useSite()
const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date())
</script>

<template>
  <footer class="site-footer">
    <div class="foot-wave" aria-hidden="true">
      <svg class="w2" viewBox="0 0 2880 80" preserveAspectRatio="none">
        <path d="M0 36Q180 76 360 36T720 36T1080 36T1440 36T1800 36T2160 36T2520 36T2880 36V80H0Z" />
      </svg>
      <svg class="w1" viewBox="0 0 2880 80" preserveAspectRatio="none">
        <path d="M0 44Q180 4 360 44T720 44T1080 44T1440 44T1800 44T2160 44T2520 44T2880 44V80H0Z" />
      </svg>
    </div>

    <div class="wrap">
      <div class="foot-cta">
        <div>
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
          <NuxtLink class="brand" to="/">
            <BrandLogo />
            <span>{{ site.name }}</span>
          </NuxtLink>
          <p>کیک، دسر و شیرینی دست ساز، با دقت و عشق برای لحظه های شیرین شما.</p>
        </section>

        <nav aria-label="پیوندهای پایین صفحه">
          <h3 class="foot-title">دسترسی سریع</h3>
          <ul class="foot-links">
            <li v-for="item in site.nav" :key="item.to">
              <NuxtLink :to="item.to">{{ item.label }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <section>
          <h3 class="foot-title">تماس با ما</h3>
          <ul class="foot-list">
            <li><a :href="`tel:${site.phoneTel}`">{{ site.phoneDisplay }}</a></li>
            <li v-if="site.hours">{{ site.hours }}</li>
            <li v-if="site.address">{{ site.address }}</li>
          </ul>
          <div v-if="site.whatsapp || site.instagram" class="foot-social">
            <a v-if="site.whatsapp" :href="site.whatsapp" target="_blank" rel="noopener">واتساپ</a>
            <a v-if="site.instagram" :href="site.instagram" target="_blank" rel="noopener">اینستاگرام</a>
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
        <a class="to-top" href="#top">بازگشت به بالا<AppIcon name="arrow" /></a>
      </div>
    </div>
  </footer>
</template>