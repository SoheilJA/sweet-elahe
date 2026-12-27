// ساخت ثابت برای GitHub Pages با دستور npm run build:static فعال می شود
const isStatic = process.env.STATIC_BUILD === "1";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  runtimeConfig: {
    adminPassword: "",
    githubToken: "",
    githubRepo: "",
    public: { siteUrl: "https://sweet-elahe.ir", apiBase: "" },
  },
  routeRules: { "/admin/**": { ssr: false } },
  modules: ["nitro-cloudflare-dev", "nuxt-auth-utils"],
  nitro: isStatic
    ? {
        preset: "static",
        prerender: {
          crawlLinks: true,
          routes: ["/", "/products", "/about", "/faq", "/contact"],
          autoSubfolderIndex: false,
          failOnError: true,
        },
      }
    : {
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
