<script setup lang="ts">
import '~/assets/css/admin.css'

definePageMeta({ layout: false })
useHead({ title: 'ورود مدیر', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { fetch: refresh, loggedIn } = useUserSession()
if (loggedIn.value) await navigateTo('/admin')

const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { password: password.value } })
    await refresh()
    await navigateTo('/admin')
  } catch (e: any) {
    error.value = e?.data?.message || 'خطایی رخ داد، دوباره تلاش کنید'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="login">
    <form class="card" @submit.prevent="submit">
      <h1>ورود مدیر</h1>
      <p>برای ورود به پنل، رمز عبور را وارد کنید.</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="field">
        <label for="pw">رمز عبور</label>
        <input id="pw" v-model="password" class="input" type="password" autocomplete="current-password" required autofocus>
      </div>
      <button class="abtn" type="submit" :disabled="busy">{{ busy ? 'در حال ورود...' : 'ورود' }}</button>
    </form>
  </div>
</template>