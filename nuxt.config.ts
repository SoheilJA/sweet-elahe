// ساخت ثابت برای GitHub Pages با دستور npm run build:static فعال می شود
const isStatic = process.env.STATIC_BUILD === "1";

export default defineNuxtConfig({
    compatibilityDate: "2025-07-15",
    css: ["~/assets/css/preloader.css", "~/assets/css/motion.css"],
    runtimeConfig: {
        adminPassword: "",
        githubToken: "",
        githubRepo: "",
        public: {siteUrl: "https://sweet-elahe.ir", apiBase: ""},
    },
    routeRules: isStatic ? {} : {"/admin/**": {ssr: false}},
    vite: { define: { 'import.meta.env.STATIC_BUILD': JSON.stringify(isStatic) } },
    modules: isStatic ? [] : ["nitro-cloudflare-dev", "nuxt-auth-utils"],
    ignore: isStatic
        ? [
            "**/pages/admin/**",
            "**/layouts/admin.vue",
            "**/admin-ui.ts",
            "**/components/admin/**",
            "**/middleware/admin.ts",
        ]
        : [],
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
            cloudflare: {deployConfig: false, nodeCompat: true},
        },
    app: {
        head: {
            htmlAttrs: {lang: "fa", dir: "rtl"},
            link: [
                {rel: "icon", type: "image/x-icon", sizes: "16x16 32x32 48x48", href: "/favicon.ico?v=2"},
                {rel: "icon", type: "image/svg+xml", sizes: "any", href: "/favicon.svg?v=2"},
                {
                    rel: "preload",
                    href: "/fonts/vazirmatn.woff2",
                    as: "font",
                    type: "font/woff2",
                    crossorigin: "anonymous",
                },
                {
                    rel: "preload",
                    href: "/fonts/lalezar.woff2",
                    as: "font",
                    type: "font/woff2",
                    crossorigin: "anonymous",
                },
            ],
            meta: [{name: "theme-color", content: "#963548"}],
            script: [
                {
                    innerHTML:
                        `(function(){try{${isStatic ? '' : `if(location.pathname.startsWith('/admin')){
                          var theme=localStorage.getItem('admin-theme');
                          var meta=document.createElement('meta');meta.name='color-scheme';meta.id='admin-scheme';
                          meta.content=theme==='dark'||theme==='light'?theme:'light dark';
                          document.head.appendChild(meta);return;
                        }`}if(!sessionStorage.getItem('pl')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var h=document.documentElement;h.classList.add('pl-on');setTimeout(function(){h.classList.remove('pl-on')},7000)}}catch(e){}})()`,
                    tagPosition: "head",
                },
            ],
        },
    },
});
