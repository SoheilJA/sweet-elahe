<script setup lang="ts">
import '~/assets/css/catalog.css'

const site = useSite()
const t = site.text
const { public: { siteUrl } } = useRuntimeConfig()

const heading = t('about_title', 'درباره شیرینی الهه')
const intro = t('about_intro')
const body = paragraphs(t('about_body'))
const values = [1, 2, 3]
  .map((n) => ({ title: t(`about_v${n}_title`), text: t(`about_v${n}_text`) }))
  .filter((v) => v.title)

const title = t('seo_about_title', `درباره ${site.name} | کیک و دسر خانگی سفارشی`)
const description = t('seo_about_description')
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogLocale: 'fa_IR' })
useHead({ link: [{ rel: 'canonical', href: `${siteUrl}/about` }] })
</script>

<template>
  <div>
    <header class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="مسیر صفحه">
          <ol>
            <li><NuxtLink to="/">خانه</NuxtLink></li>
            <li aria-current="page">درباره ما</li>
          </ol>
        </nav>
        <h1>{{ heading }}</h1>
        <p v-if="intro">{{ intro }}</p>
      </div>
    </header>

    <section class="wrap catalog">
      <AppImg class="about-photo" :id="site.image('about_image')" :alt="heading" sizes="(max-width: 850px) 100vw, 850px" />
      <div v-if="body.length" class="prose">
        <p v-for="(text, i) in body" :key="i">{{ text }}</p>
      </div>
      <ul v-if="values.length" class="vals">
        <li v-for="v in values" :key="v.title">
          <h3>{{ v.title }}</h3>
          <p>{{ v.text }}</p>
        </li>
      </ul>
      <section v-if="site.address" class="about-address" aria-label="آدرس شیرینی الهه">
        <div class="about-address-icon" aria-hidden="true">
          <AppIcon name="location" />
        </div>
        <div>
          <p>نشانی فروشگاه</p>
          <h2>{{ site.address }}</h2>
        </div>
        <a
          v-if="site.mapsUrl"
          class="textlink"
          :href="site.mapsUrl"
          target="_blank"
          rel="noopener"
        >
          مسیریابی در نقشه<AppIcon name="arrow" />
        </a>
      </section>
      <CallCta />
    </section>
  </div>
</template>

<style scoped>
.about-photo { width: min(100%, 850px); aspect-ratio: 16 / 9; margin: 0 auto 28px; }
</style>