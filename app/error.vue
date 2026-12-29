<script setup lang="ts">
import type {NuxtError} from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = props.error.statusCode === 404

useHead({
  title: notFound ? 'صفحه پیدا نشد' : 'خطا در نمایش صفحه',
  meta: [{name: 'robots', content: 'noindex'}]
})
const goHome = () => clearError({redirect: '/'})
</script>

<template>
  <AppPreloader />
  <NuxtLayout>
    <section class="wrap section nf">
      <p class="label">{{ notFound ? 'خطای ۴۰۴' : 'خطای سرور' }}</p>
      <h1>{{ notFound ? 'این صفحه پیدا نشد' : 'مشکلی پیش آمد' }}</h1>
      <p>
        {{
          notFound
              ? 'شاید نشانی را اشتباه وارد کرده اید یا این صفحه جابجا شده است. از صفحه ی اول یا فهرست محصولات ادامه بدهید.'
              : 'در نمایش این صفحه خطایی رخ داد. چند لحظه ی دیگر دوباره تلاش کنید.'
        }}
      </p>
      <div class="nf-actions">
        <button class="btn" type="button" @click="goHome">بازگشت به صفحه اول</button>
        <NuxtLink class="btn outline" to="/products" @click="clearError()">دیدن محصولات</NuxtLink>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.nf {
  padding-block: clamp(60px, 9vw, 120px);
  text-align: center
}

.nf .label::after {
  display: none
}

.nf h1 {
  margin: 8px 0 12px;
  font-size: clamp(32px, 5vw, 54px)
}

.nf p {
  max-width: 520px;
  margin-inline: auto
}

.nf-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin-top: 26px
}
</style>