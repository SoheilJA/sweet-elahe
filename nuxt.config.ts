export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
    runtimeConfig: { public: { siteUrl: 'https://sweet-elahe.ir' } },
  modules: ['nitro-cloudflare-dev', 'nuxt-auth-utils'],
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: { deployConfig: false, nodeCompat: true }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'fa', dir: 'rtl' },
      link: [
        { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' },
        { rel: 'preload', href: '/fonts/vazirmatn.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }
      ],
      meta: [{ name: 'theme-color', content: '#963548' }]
    }
  }
})