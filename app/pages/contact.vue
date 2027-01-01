<script setup lang="ts">
import '~/assets/css/catalog.css'

const site = useSite()
const t = site.text
const { public: { siteUrl } } = useRuntimeConfig()

const igHandle = site.instagram.split('/').filter(Boolean).pop() || ''
const tel = site.phone ? site.phone.replace(/^0/, '+98') : ''

const title = t('seo_contact_title', `تماس با ${site.name} | سفارش تلفنی کیک و دسر`)
const description = t('seo_contact_description')
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogLocale: 'fa_IR' })
useHead({
  link: [{ rel: 'canonical', href: `${siteUrl}/contact` }],
  script: [
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'Bakery',
      name: site.name,
      url: siteUrl,
      ...(tel ? { telephone: tel } : {}),
      ...(site.instagram ? { sameAs: [site.instagram] } : {}),
      ...(site.address
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: site.address,
              addressLocality: site.city,
              addressRegion: site.province,
              addressCountry: 'IR'
            }
          }
        : {}),
      ...((site.latitude && site.longitude)
        ? {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: site.latitude,
              longitude: site.longitude
            }
          }
        : {}),
      ...(site.mapsUrl ? { hasMap: site.mapsUrl } : {})
    })
  ]
})
</script>

<template>
  <div>
    <header class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <ol>
            <li><NuxtLink to="/">خانه</NuxtLink></li>
            <li aria-current="page">تماس با ما</li>
          </ol>
        </nav>
        <h1>{{ t('contact_title', 'تماس با ما') }}</h1>
        <p>{{ t('contact_intro') }}</p>
      </div>
    </header>

    <section class="wrap catalog">
      <p v-if="site.businessDescription" class="contact-description">{{ site.businessDescription }}</p>
      <div class="contact-grid">
        <div class="contact-call">
          <a v-if="site.phone" class="btn" :href="`tel:${site.phone}`">
            <AppIcon name="phone" />
            تماس با {{ site.phoneDisplay }}
          </a>
          <a v-if="site.whatsapp" class="btn outline" :href="site.whatsapp" target="_blank" rel="noopener">
            پیام در واتساپ
          </a>
          <p class="pd-note">{{ t('contact_note') }}</p>
        </div>

        <dl class="contact-list">
          <div v-if="site.phone">
            <dt>تلفن</dt>
            <dd><a :href="`tel:${site.phone}`">{{ site.phoneDisplay }}</a></dd>
          </div>
          <div v-if="site.instagram">
            <dt>اینستاگرام</dt>
            <dd><a :href="site.instagram" target="_blank" rel="noopener" dir="ltr">@{{ igHandle }}</a></dd>
          </div>
          <div v-if="site.address">
            <dt>آدرس</dt>
            <dd>{{ site.address }}</dd>
          </div>
          <div v-if="site.mapsUrl">
            <dt>مسیریابی</dt>
            <dd><a :href="site.mapsUrl" target="_blank" rel="noopener">باز کردن در گوگل مپس</a></dd>
          </div>
          <div v-if="site.hours">
            <dt>ساعت کاری</dt>
            <dd>{{ site.hours }}</dd>
          </div>
        </dl>
      </div>
      <a
        v-if="site.address"
        class="contact-address"
        :href="site.mapsUrl || undefined"
        :target="site.mapsUrl ? '_blank' : undefined"
        :rel="site.mapsUrl ? 'noopener' : undefined"
        :aria-label="site.address"
      >
        <span class="contact-address-icon" aria-hidden="true">
          <AppIcon name="location" />
        </span>
        <span>
          <small>نشانی شیرینی الهه</small>
          <strong>{{ site.address }}</strong>
        </span>
        <AppIcon v-if="site.mapsUrl" name="arrow" />
      </a>
    </section>
  </div>
</template>