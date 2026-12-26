export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  runtimeConfig: {
    adminPassword: "",
    public: { siteUrl: "https://sweet-elahe.ir" },
  },
  routeRules: { "/admin/**": { ssr: false } },
  modules: ["nitro-cloudflare-dev", "nuxt-auth-utils"],
  nitro: {
    preset: "cloudflare_module",
    cloudflare: { deployConfig: false, nodeCompat: true },
  },
  app: {
    head: {
      htmlAttrs: { lang: "fa", dir: "rtl" },
      link: [
        { rel: "icon", href: "/favicon.ico" },
        {
          rel: "preload",
          href: "/fonts/vazirmatn.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
      ],
      meta: [{ name: "theme-color", content: "#963548" }],
    },
  },
});
