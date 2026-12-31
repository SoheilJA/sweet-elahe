<script setup lang="ts">
definePageMeta({ layout: 'admin' })
useHead({ title: 'ورود مدیر', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { fetch: refresh, loggedIn } = useUserSession()
if (loggedIn.value) await navigateTo('/admin')

const password = ref('')
const error = ref('')
const busy = ref(false)
const visible = ref(false)

async function submit() {
  if (busy.value) return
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
    <div class="login-panel">
      <div class="login-art" aria-hidden="true">
        <div class="arch" />
        <svg class="pastry" viewBox="0 0 360 340" fill="none">
          <defs>
            <linearGradient id="sponge"><stop stop-color="#c87560"/><stop offset=".38" stop-color="#ffca99"/><stop offset="1" stop-color="#d88168"/></linearGradient>
            <linearGradient id="cream"><stop stop-color="#ffd5bd"/><stop offset=".5" stop-color="#fff6e0"/><stop offset="1" stop-color="#ffb5ac"/></linearGradient>
            <radialGradient id="berry" cx=".3" cy=".25" r=".8"><stop stop-color="#ff8090"/><stop offset=".5" stop-color="#e93358"/><stop offset="1" stop-color="#930f36"/></radialGradient>
          </defs>
          <ellipse cx="180" cy="305" rx="110" ry="11" fill="#36071c" opacity=".32"/>
          <g fill="url(#cream)">
            <path d="M163 240h34q-12 44 30 54c18 6 9 13-47 13s-65-7-47-13q42-10 30-54"/>
            <ellipse cx="180" cy="228" rx="134" ry="30"/>
            <ellipse cx="180" cy="222" rx="136" ry="28" fill="#fff1d9"/>
          </g>
          <g class="cake-body">
            <path d="M77 130h206v85c0 35-206 35-206 0Z" fill="url(#sponge)"/>
            <path d="M77 166c0 35 206 35 206 0v29c0 35-206 35-206 0Z" fill="url(#cream)"/>
            <path d="M77 177c0 35 206 35 206 0v9c0 35-206 35-206 0Z" fill="#bc3154"/>
            <path d="M71 129c0-42 218-42 218 0v22c0 22-18 22-18 5s-23-10-23 3v17c0 18-24 18-24 0v-8c0-20-29-16-29 0 0 23-28 23-28-1 0-16-25-19-25 0v16c0 18-23 18-23 0v-26c0-16-23-19-23-4 0 24-25 20-25-1Z" fill="url(#cream)"/>
            <ellipse cx="180" cy="127" rx="109" ry="29" fill="#fff2dd"/>
            <ellipse cx="180" cy="126" rx="82" ry="18" fill="#ffccbc"/>
            <g stroke="#b5314e" stroke-width="4" stroke-linecap="round"><path d="m117 124 7 4m20-11 4-3m64 24 7-5m19-15 5 5m-91 12 5 2"/></g>
          </g>
          <g class="cherries">
            <path d="M162 100Q188 78 195 40q-1 30 7 57" stroke="#562436" stroke-width="5" stroke-linecap="round"/>
            <path d="M192 61Q155 66 141 33q44-8 51 28" fill="#eeb66f"/>
            <circle cx="161" cy="105" r="23" fill="url(#berry)"/><circle cx="203" cy="101" r="21" fill="url(#berry)"/>
            <path d="M148 103q1-7 9-10m34 5q2-6 8-8" stroke="#ffcfbf" stroke-width="5" stroke-linecap="round"/>
          </g>
          <g fill="#ffe1a3">
            <g v-for="(point,i) in ['56 90','286 60','324 187','29 199','238 27']" :key="point" :transform="'translate('+point+')'">
              <path class="glint" :style="{ animationDelay: i * -.7 + 's' }" d="M0-15Q1-1 11 0Q1 1 0 15Q-1 1-11 0Q-1-1 0-15" />
            </g>
          </g>
        </svg>
        <strong>شیرینی الهه</strong>
        <span lang="en" dir="ltr">SWEET ELAHE</span>
      </div>
      <form @submit.prevent="submit">
        <span class="login-mark"><BrandLogo /> مدیریت شیرینی الهه</span>
        <h1>خوش آمدید</h1>
        <p>برای ورود به پنل مدیریت، رمز عبور را وارد کنید.</p>
        <div class="field">
          <label for="pw">رمز عبور</label>
          <div class="secret">
            <AdminIcon name="lock" />
            <input id="pw" v-model="password" dir="ltr" :type="visible ? 'text' : 'password'" autocomplete="current-password" required autofocus :readonly="busy" :aria-invalid="!!error" :aria-describedby="error ? 'login-error' : undefined" @input="error = ''">
            <button type="button" class="icon" :aria-label="visible ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'" @click="visible = !visible"><AdminIcon :name="visible ? 'hide' : 'eye'" /></button>
          </div>
        </div>
        <p v-if="error" id="login-error" class="err" role="alert">{{ error }}</p>
        <button class="abtn" type="submit" :disabled="busy" :aria-busy="busy">
          {{ busy ? 'در حال ورود...' : 'ورود به پنل' }} <AdminIcon v-if="!busy" name="arrow" />
        </button>
      </form>
    </div>
  </div>
</template>

<style>
.admin-root.login-screen {
  background: radial-gradient(ellipse at 86% 15%, var(--tint), transparent 57%),
    radial-gradient(ellipse at 0 95%, var(--tint), transparent 48%), var(--background);
}
.admin-root.login-screen .adm-head { justify-content: space-between; background: transparent; border: 0; padding: 18px 5% }
.admin-root.login-screen .adm-head a, .admin-root .login-mark { display: flex; gap: 9px; align-items: center; color: var(--accent) }
.admin-root.login-screen .adm-main { padding: 10px 5% clamp(24px, 8vh, 80px) }
.admin-root .login { display: grid; place-items: center; min-height: 100% }
.admin-root .login-panel {
  display: grid; grid-template-columns: 46% 54%; align-items: center;
  width: min(100%, 916px); padding: 10px; border-radius: 34px;
  background: var(--card); border: 1px solid var(--border); box-shadow: 0 30px 85px -32px #57152c55;
}
.admin-root .login-art {
  position: relative; isolation: isolate; overflow: hidden; align-self: stretch;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 46px 15px; min-height: 486px; border-radius: 25px; color: #fff0db;
  background: radial-gradient(ellipse at 50% 30%, #cb6375, #963548 56%, #681a33);
}
.admin-root .login-art::before {
  content: ''; position: absolute; inset: -80px; z-index: -2; opacity: .28;
  background: radial-gradient(#ffd9aa 1px, transparent 1.5px) 0 0 / 32px 32px;
}
.admin-root .arch {
  position: absolute; inset: 7% 10% 6%; z-index: -1; border-radius: 230px 230px 20px 20px;
  border: 1px solid #ffe5bc85; outline: 1px solid #ffe5bc40; outline-offset: 7px;
  background: linear-gradient(#fff2d914, #57092455);
}
.admin-root .pastry { width: min(92%, 330px); filter: drop-shadow(0 14px 10px #43072030) }
.admin-root .login-art strong { font-size: 26px }
.admin-root .login-art span { font: 500 11px/2.5 Arial,sans-serif; letter-spacing: .32em; color: #ffdfb0 }
.admin-root .login form { padding: clamp(26px, 5vw, 68px); min-width: 0 }
.admin-root .login-mark { font-weight: 600; margin-bottom: 32px }
.admin-root .login-mark svg { width: 42px; height: 42px }
.admin-root .login h1 { font-size: clamp(26px, 3vw, 34px); margin: 0 0 6px }
.admin-root .login h1 + p { color: var(--muted-foreground) }
.admin-root .login .field { margin-top: 30px; gap: 8px }
.admin-root .secret {
  display: flex; align-items: center; gap: 10px; padding: 5px 15px 5px 6px; min-height: 52px;
  color: var(--muted-foreground); background: var(--background); border: 1px solid var(--input); border-radius: 15px;
}
.admin-root .secret:focus-within { border-color: var(--ring); box-shadow: 0 0 0 4px var(--tint); color: var(--accent) }
.admin-root .secret input { flex: 1; width: 0; font-size: 16px; color: var(--foreground); border: 0; outline: none; background: transparent }
.admin-root .secret input[type=password] { letter-spacing: .18em }
.admin-root .login .err { margin-top: 10px }
.admin-root .login .abtn { width: 100%; margin-top: 24px; height: 52px; border-radius: 15px; font-size: 16px; gap: 12px; box-shadow: 0 10px 24px -10px #ac355e99 }
@media (max-width: 720px) {
  .admin-root .login-panel { grid-template-columns: 100%; max-width: 440px; padding: 7px; border-radius: 26px }
  .admin-root .login-art { min-height: 0; height: clamp(120px, 24vh, 200px); padding: 0; border-radius: 20px }
  .admin-root .login-art :is(strong,span) { display: none }
  .admin-root .arch { inset: 12% 16% -40% }
  .admin-root .pastry { height: 95% }
  .admin-root .login form { padding: 20px 16px 24px }
  .admin-root .login-mark, .admin-root .login h1 { margin-bottom: 4px }
  .admin-root .login .field { margin-top: 18px }
  .admin-root .login-mark svg { width: 30px; height: 30px }
}
@media (prefers-reduced-motion: no-preference) {
  .admin-root .login-panel { animation: login-rise .65s cubic-bezier(.2,.8,.2,1) both }
  .admin-root .login form { animation: login-rise .65s .14s both }
  .admin-root .cake-body { animation: login-drop .85s .15s both }
  .admin-root .cherries { animation: login-drop .85s .5s both }
  .admin-root .pastry { animation: login-float 5s 1.3s ease-in-out infinite }
  .admin-root .glint { animation: login-spark 3s ease-in-out infinite }
  .admin-root .login-art::before { animation: login-drift 16s linear infinite }
  .admin-root .login .abtn, .admin-root .login .abtn svg, .admin-root .secret { transition: transform .25s, box-shadow .25s, border-color .25s }
  .admin-root .login .abtn:hover:not(:disabled) { transform: translateY(-2px) }
  .admin-root .login .abtn:hover svg { transform: translateX(-6px) }
  .admin-root .login .err { animation: login-rise .25s both }
}
@keyframes login-rise { from { opacity: 0; transform: translateY(18px) } }
@keyframes login-drop {
  0% { opacity: 0; transform: translateY(-65px) }
  58% { opacity: 1; transform: translateY(5px) }
  78% { transform: translateY(-3px) }
  100% { transform: translateY(0) }
}
@keyframes login-float { 50% { transform: translateY(-8px) } }
@keyframes login-spark { 50% { transform: scale(.4) rotate(45deg); opacity: .42 } }
@keyframes login-drift { to { transform: translate(32px, 64px) } }
</style>
