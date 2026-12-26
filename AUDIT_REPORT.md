# Shirini Elahe Nuxt 4 Audit

## Summary

- The homepage API failed with SQLite `ambiguous column name: id`; its empty `useFetch` result hid the categories, featured products and FAQs.
- Qualified the correlated SQL identifiers, gave empty image frames an explicit width, and made homepage/settings fetch failures visible in development instead of silently swallowing them.
- The corrected local D1 API returns 5 categories, 6 featured products and 4 FAQs; all three sections render in server HTML.
- The Cloudflare Module production build succeeds and emits `.output/server/index.mjs`. Runtime console errors are gone, but build-time warnings remain for unfinished routes and a deprecated sourcemap option.
- This is not yet a complete public-site deployment: product/content routes and the D1-backed image-serving route are absent.

## Environment

| Component | Version / value |
| --- | --- |
| Node.js | 26.15.1 |
| npm | 11.21.3 |
| Nuxt framework | 4.7.1 |
| Nuxt CLI (`nuxt --version`) | 4.2.0 |
| Nitro | 2.14.0 |
| Vite | 8.4.6 |
| Wrangler | 4.177.0 |
| Drizzle ORM / Drizzle Kit | 0.45.4 / 0.31.11 |
| `nitro-cloudflare-dev` | 0.2.2 |
| `nuxt-auth-utils` | 0.6.5 |
| Local database | D1 binding `DB`, database `sweet-elahe-db` |

`npm ls --depth=0` completed successfully. No dependency was installed or changed.

## Files reviewed

- Root/configuration: `package.json`, `package-lock.json`, `nuxt.config.ts`, `wrangler.jsonc`, `.gitignore`, `drizzle.config.ts`, `tsconfig.json`, `README.md`.
- App shell and layout: `app/app.vue`, `app/layouts/default.vue`.
- Components: `app/components/AppIcon.vue`, `AppImg.vue`, `BrandLogo.vue`, `FaqList.vue`, `ProductCard.vue`, `SiteFooter.vue`, `SiteHeader.vue`.
- Homepage and app logic: `app/pages/index.vue`, `app/composables/useSite.ts`, `app/plugins/settings.ts`, `app/utils/format.ts`.
- Styles: `app/assets/css/base.css`, `app/assets/css/home.css`, and the unscoped style blocks in `AppImg.vue`, `FaqList.vue`, and `ProductCard.vue`.
- Server: `server/api/home.get.ts`, `server/api/settings.get.ts`, `server/utils/db.ts`, `server/utils/settings.ts`, `server/db/schema.ts`, `server/db/seed.sql`.
- D1 migrations: `server/db/migrations/0000_fast_shockwave.sql`, `server/db/migrations/meta/0000_snapshot.json`, `server/db/migrations/meta/_journal.json`.
- Public assets: `public/robots.txt`, `public/favicon.ico`, `public/fonts/vazirmatn.woff2`, `public/fonts/noto-naskh-arabic.woff2`. `public/logo.svg` is not present.

## Issues found

| ID | Severity | File:line | Cause | Fix | Status |
| --- | --- | --- | --- | --- | --- |
| A1 | major | `server/api/home.get.ts:12-15,25-26` | Drizzle emitted bare `"image_id"` and `"id"` for the single-table query. In the category subquery, `id` is ambiguous between the joined tables; the product-image correlation also referred to an unqualified id and could bind to the wrong table. The endpoint returned 500, making all `v-if`-guarded homepage sections empty. | Use explicit table-qualified SQL identifiers for both correlated subqueries. | fixed |
| A2 | major | `app/assets/css/home.css:33,46` | The category/story `.frame` elements had `max-width` and auto margins but no in-flow content when `imageId` was null. Their auto size could collapse to zero. | Set `width:100%` while retaining each frame's aspect ratio and max width. | fixed |
| A3 | minor | `app/plugins/settings.ts:4`, `app/pages/index.vue:6-9` | The settings plugin converted every fetch failure to `{}`; the homepage also hid API failures behind empty computed arrays. This concealed operational errors. | Let settings failures propagate and log homepage fetch errors in development only; production still avoids exposing internals in the page. | fixed |
| A4 | minor | `nuxt.config.ts:13` | The configured `/logo.svg` favicon did not exist, producing router warnings and a broken icon. | Point to the existing local `/favicon.ico`. | fixed |
| A5 | minor | `app/composables/useSite.ts:25` | The FAQ navigation label read `سوالات های متداول`, an incorrect plural construction. | Corrected it to `سوالات متداول`. | fixed |
| A6 | minor | `app/pages/index.vue:44,71,88,113,141`; `app/components/SiteHeader.vue:39` | Six Nuxt `NUXT_B4025` warnings reference routes without page files: `/products` (three links), `/about`, `/faq`, and `/products#search`. They are not browser-console or hydration errors, but those links do not yet lead to implemented pages. | No route or link behavior was guessed or changed. See **Needs decision**. | needs decision |
| A7 | major | `app/components/AppImg.vue:20-21`; no corresponding `server/routes` file | `AppImg` requests `/img/{id}-440.webp` and `/img/{id}-850.webp`, but no image-serving endpoint exists. It will fail once image IDs are populated, even though null-ID placeholders now render. | Not implemented because the image route's response/cache behavior is outside the immediate display fix. See **Needs decision**. | needs decision |
| A8 | minor | `server/db/schema.ts:12,29`; `server/db/migrations/0000_fast_shockwave.sql` | `created_at` is `NOT NULL` without a SQL default. Drizzle's `$defaultFn(() => Date.now())` is application-side only; direct SQL inserts must provide the value. Seeded product inserts do provide it; there are no image seed inserts. | Schema and migration are consistent; retain the current app-side default, but direct SQL/admin inserts must supply `created_at`. | not fixed |
| A9 | minor | `.gitignore:1-26` | `.wrangler/` local D1 state is not ignored. | Not changed because the request explicitly said not to touch Git. Avoid adding local D1 state to commits; consider ignoring `.wrangler/` in a separately authorized change. | not fixed |
| A10 | minor | `nuxt.config.ts:5` / build toolchain | Dev and production builds emit `The css.devSourcemap option is deprecated. Please use dev.sourcemap.css instead.` No direct `css.devSourcemap` setting exists in the reviewed project files; the warning is emitted by the current Nuxt/module build toolchain. | No speculative module/config workaround was applied. Revisit when the supplying module exposes a compatible setting or is upgraded. | not fixed |
| A11 | minor | `public/` | There is no sitemap. The home page has canonical and localized SEO metadata, but the site currently has no implemented product/content pages to index. | Listed as an SEO/deployment recommendation below. | not fixed |

### Schema, migration and seed consistency

- Table and column names, nullability, FK targets, delete actions and unique indexes in `schema.ts` agree with the generated migration and snapshot.
- `featured`, `published` and `show_on_home` use integer storage with Drizzle boolean mode; SQL defaults and seed values use SQLite-compatible boolean/0/1 forms.
- Required fields without SQL defaults are supplied by seed inserts where used. In particular, products seeded with `created_at` include it explicitly. Drizzle's `$defaultFn` does not create a database-level default.
- The seed remains unchanged. It contains five categories, six published featured products and four home FAQs.

### Cloudflare configuration

- `wrangler.jsonc` declares D1 with binding `DB`, a populated `database_id`, and assets at `.output/public` using binding `ASSETS`.
- The Wrangler and Nitro compatibility dates are both `2025-07-15`; Wrangler has `nodejs_compat`, and Nitro has `nodeCompat: true`.
- `nuxt.config.ts` selects `cloudflare_module`; the build reports `cloudflare-module` as the deploy target.
- `npm run build` succeeded and `.output/server/index.mjs` exists (4,994 bytes). No deploy and no remote D1 command was run.
- `.gitignore` does not currently exclude `.wrangler/`; this is a local-state hygiene risk noted above.

### Nitro handlers and SSR/hydration

- `useDB`, `schema`, and `getSettings` are exported from Nuxt auto-import locations and resolve in the successful build.
- `/api/settings` returns a `Record<string,string>` with 29 settings. `/api/home` returns `{ categories, featured, faqs }`, matching the page and component props.
- Settings are initialized through request-scoped `useState` on SSR and serialized for hydration. The homepage uses `useFetch`, whose response is included in the Nuxt payload; browser request instrumentation observed no client-side `/api/*` requests during hydration. The plugin's populated-state guard also avoids another settings fetch on client navigation.
- The homepage has one heading level 1, section headings use level 2/3, FAQ uses native `details/summary`, the menu exposes `aria-expanded` and `aria-controls`, and no nested interactive elements were found.
- Styles remain imported from the layout/page and component style blocks; no global Nuxt CSS entry was added. Font files are local.

### Responsive and visual checks

Measured after the fix with the viewport widths requested. Both placeholder frames had nonzero dimensions; document width did not exceed the viewport.

| Viewport | Story frame (width × height) | Category frame (width × height) | Document scroll width |
| ---: | ---: | ---: | ---: |
| 375 | 326 × 326 | 154 × 154 | 367 |
| 768 | 460 × 460 | 157 × 157 | 753 |
| 1024 | 426 × 426 | 169 × 169 | 1009 |
| 1440 | 460 × 460 | 170 × 170 | 1425 |

The hero/product/category/story frame arrangements remain governed by their existing aspect ratios and breakpoints. Decorative physical positioning is retained where it defines the existing artwork. No broad CSS or visual redesign was made.

## Reproduction and verification

### Before the fix

- `GET /api/home` returned HTTP 500. Exact query message:

```text
Failed query: select "slug", "name", "description", coalesce("image_id", (
        select pi.image_id from product_images pi
        join products p on p.id = pi.product_id
        where p.category_id = "id" and p.published = 1
        order by p.sort, pi.sort limit 1)) from "categories" order by "categories"."sort" asc, "categories"."id" asc
params:
```

- Exact underlying D1 failure from the dev terminal:

```text
Caused by: Error: D1_ERROR: ambiguous column name: id at offset 189:
  SQLITE_ERROR
```

- The server-rendered `/` response was HTTP 200, but did not contain the category title, featured-products title, FAQ title, or seeded product title. The DevTools overlay displayed one error and six warnings.
- The six warnings were `NUXT_B4025` for three `/products` links in `app/pages/index.vue`, `/about`, `/faq`, and `/products#search` in `app/components/SiteHeader.vue`. These warnings were unrelated to the SQL failure and remain because those route files do not exist.
- The dev terminal also reported `No match found for location "/logo.svg"` twice; fixed by using the existing favicon.
- `/api/settings` returned HTTP 200 before the fix.

### After the fix

- `GET /api/home`: HTTP 200; counts are `categories: 5`, `featured: 6`, `faqs: 4`.
- `GET /api/settings`: HTTP 200; 29 settings.
- `GET /`: HTTP 200; UTF-8 SSR HTML contains the category heading, featured-products heading, FAQ heading, and a seeded product name.
- Browser check after a stable fresh navigation: no console errors, warnings, or page errors; no hydration mismatch was observed. DevTools continues to report the six build-time missing-route warnings described above.
- Local D1 records were read-only checked: categories 5, published featured products 6, home FAQs 4. No seed, migration, or remote database command was run.
- `npm run build`: **passed**; Cloudflare Module client, server, and Nitro bundles produced.
- `.output/server/index.mjs`: **exists**.
- `npm ls --depth=0` and workspace Problems check: **passed / no errors found**.
- Source scan for U+200C: **0 occurrences** after the comment and label corrections.

## Changes made

The following are the complete final contents of modified blocks. `server/db/schema.ts`, `server/api/home.get.ts`, `app/plugins/settings.ts`, `app/composables/useSite.ts`, and `nuxt.config.ts` are shown in full; the larger page and stylesheet are represented by their complete changed blocks.

### `server/api/home.get.ts` (whole file)

```ts
import { and, asc, desc, eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const { categories, products, faqs } = schema

  const [cats, featured, homeFaqs] = await Promise.all([
    db.select({
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      imageId: sql<number | null>`coalesce(categories.image_id, (
        select pi.image_id from product_images pi
        join products p on p.id = pi.product_id
        where p.category_id = categories.id and p.published = 1
        order by p.sort, pi.sort limit 1))`
    }).from(categories).orderBy(asc(categories.sort), asc(categories.id)),

    db.select({
      slug: products.slug,
      name: products.name,
      summary: products.summary,
      price: products.price,
      categoryName: categories.name,
      imageId: sql<number | null>`(select pi.image_id from product_images pi
        where pi.product_id = products.id order by pi.sort, pi.id limit 1)`
    }).from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.published, true), eq(products.featured, true)))
      .orderBy(asc(products.sort), desc(products.id))
      .limit(6),

    db.select({ question: faqs.question, answer: faqs.answer })
      .from(faqs)
      .where(eq(faqs.showOnHome, true))
      .orderBy(asc(faqs.sort), asc(faqs.id))
      .limit(4)
  ])

  return { categories: cats, featured, faqs: homeFaqs }
})
```

### `app/assets/css/home.css` (changed blocks)

```css
/* دسته ها */
.cats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:24px 18px;margin-top:28px}
.cat{font-weight:600;text-align:center}
.cat .frame{width:100%;aspect-ratio:1;max-width:170px;margin:0 auto 14px;border-radius:50%;outline:1px solid #be8c6994;outline-offset:5px}

/* داستان */
.story{background:linear-gradient(115deg,#49271f,#621f2f);color:var(--cream)}
.story .label,.story p,.story .textlink{color:#f5d3b6}
.story-grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:7%}
.story .frame{width:100%;aspect-ratio:1;max-width:460px;margin-inline:auto;border-radius:50% 50% 18px 18px}
```

### `app/pages/index.vue` (changed script block)

```ts
import '~/assets/css/home.css'

const site = useSite()
const t = site.text
const { public: { siteUrl } } = useRuntimeConfig()
const { data, error } = await useFetch('/api/home')
if (import.meta.dev && error.value) {
  console.error('[homepage] Failed to load /api/home:', error.value)
}

const cats = computed(() => data.value?.categories ?? [])
const featured = computed(() => data.value?.featured ?? [])
const faqs = computed(() => data.value?.faqs ?? [])
const heroImage = computed(() => featured.value[0]?.imageId ?? null)
const storyImage = computed(() => featured.value[3]?.imageId ?? featured.value[1]?.imageId ?? null)
const igHandle = site.instagram.split('/').filter(Boolean).pop() || ''

const title = t('seo_home_title', 'کیک، دسر و شیرینی خانگی | شیرینی الهه')
const description = t('seo_home_description')
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogLocale: 'fa_IR',
  ogImage: heroImage.value ? `${siteUrl}/img/${heroImage.value}-850.webp` : undefined,
  twitterCard: 'summary_large_image'
})
useHead({ link: [{ rel: 'canonical', href: `${siteUrl}/` }] })
```

### `app/plugins/settings.ts` (whole file)

```ts
export default defineNuxtPlugin(async () => {
  const settings = useState<Record<string, string>>('settings', () => ({}))
  if (!Object.keys(settings.value).length) {
    settings.value = await $fetch<Record<string, string>>('/api/settings')
  }
})
```

### `app/composables/useSite.ts` (whole file)

```ts
const fa = (s: string) => s.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]!)

export const useSite = () => {
  const v = useState<Record<string, string>>('settings', () => ({})).value
  const phone = (v.phone || '').replace(/\s/g, '')
  const wa = (v.whatsapp || '').replace(/\s/g, '')
  const display = /^09\d{9}$/.test(phone)
    ? `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`
    : phone

  return {
    name: v.site_name || 'شیرینی الهه',
    phone,
    phoneTel: phone.startsWith('0') ? '+98' + phone.slice(1) : phone,
    phoneDisplay: fa(display),
    whatsapp: wa ? `https://wa.me/98${wa.replace(/^0/, '')}` : '',
    instagram: v.instagram || '',
    address: v.address || '',
    hours: v.hours || '',
    text: (key: string, fallback = '') => v[key] || fallback,
    nav: [
      { to: '/', label: 'خانه' },
      { to: '/products', label: 'محصولات' },
      { to: '/about', label: 'درباره ما' },
      { to: '/faq', label: 'سوالات متداول' },
      { to: '/contact', label: 'تماس با ما' }
    ]
  }
}
```

### `server/db/schema.ts` (whole file)

```ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

// تصاویر آپلودشده: دو سایز WebP به صورت base64
export const images = sqliteTable('images', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  alt: text('alt').notNull().default(''),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  small: text('small').notNull(),   // ۴۴۰ پیکسل
  large: text('large').notNull(),   // ۸۵۰ پیکسل
  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now())
})

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  imageId: integer('image_id').references(() => images.id, { onDelete: 'set null' }),
  sort: integer('sort').notNull().default(0)
})

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
  summary: text('summary').notNull().default(''),
  description: text('description').notNull().default(''),
  price: integer('price'),                          // تومان؛ خالی یعنی تماس بگیرید
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  published: integer('published', { mode: 'boolean' }).notNull().default(true),
  sort: integer('sort').notNull().default(0),
  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now())
})

// گالری هر محصول؛ اولین تصویر (کمترین sort) تصویر اصلی است
export const productImages = sqliteTable('product_images', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  imageId: integer('image_id').notNull().references(() => images.id, { onDelete: 'cascade' }),
  sort: integer('sort').notNull().default(0)
})

export const faqs = sqliteTable('faqs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  showOnHome: integer('show_on_home', { mode: 'boolean' }).notNull().default(false),
  sort: integer('sort').notNull().default(0)
})

// متن ها و تنظیمات سایت: شماره تماس، عنوان صفحه اول، درباره ما و غیره
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull().default('')
})
```

### `nuxt.config.ts` (whole file)

```ts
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
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'preload', href: '/fonts/vazirmatn.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }
      ],
      meta: [{ name: 'theme-color', content: '#963548' }]
    }
  }
})
```

## Remaining risks and recommendations

### Cloudflare Workers CPU and D1

- A homepage SSR request currently makes four D1 statements: one settings query from the plugin and three parallel statements in `/api/home` (categories, featured products, FAQs). The category/product image lookups are correlated subqueries inside those statements, not extra round trips.
- Keep work bounded and avoid image/base64 transformations or large serialization on the Worker. Check actual production CPU and D1 metrics against the Workers Free 10 ms CPU limit; a local build cannot certify that limit.
- Consider edge caching for the public homepage/API responses after defining invalidation for future admin writes. Keep private/admin responses uncached. With no KV, use supported Cloudflare caching or HTTP cache controls; verify region/TTL behavior rather than adding a new storage binding.

### SEO and deployment readiness

- Good baseline: Persian language/RTL metadata, canonical home URL, local fonts, `robots.txt`, responsive `srcset`, image dimensions, self-hosted assets, and no runtime CDN dependencies.
- Recommendations: add a sitemap when the public routes exist; give product pages unique canonical/title/description and social images; consider structured data for the bakery/products/FAQs. The home Open Graph image is currently omitted when no hero image is configured.
- The site is buildable for Cloudflare Module + D1, but route links currently point to pages that do not exist, and database-backed image URLs have no serving route. Do not consider the public showcase complete until those behaviors are implemented or intentionally deferred.
- The local build does not test a deployed Worker binding. Before deployment, confirm the same `DB` binding and migration state on the target environment using the project's authorized deployment workflow. No remote database was accessed in this audit.
- Add `.wrangler/` to `.gitignore` only in a separately authorized Git hygiene change; it was left untouched here.

### Needs decision

1. Should the next step implement `/products`, category/product detail, `/about`, `/faq`, and `/contact` pages, or should any navigation links be removed until then? This resolves the six `NUXT_B4025` build warnings without disguising real missing routes.
2. Should image serving read the WebP variants from D1 at `/img/{id}-{440|850}.webp`? Decide cache headers and behavior for missing IDs before adding the endpoint.
3. When can the current build-tool/module combination be upgraded or configured to remove the `css.devSourcemap` deprecation warning?

## U+200C scan

Scanned repository text files while excluding `node_modules`, `.nuxt`, `.output`, `.wrangler`, and `.git`: **0 U+200C (ZERO WIDTH NON-JOINER) occurrences** after changes. The two previous occurrences were in Persian source comments in `server/db/schema.ts` and `app/assets/css/home.css`; both were changed to ordinary spaces. No seed text was changed.

## CDN / external URL scan

- No external CDN font, script, stylesheet, icon, or image URL was found in application code. Both font files and the favicon are self-hosted.
- Runtime external links are limited to the Instagram URL from settings and the generated WhatsApp link. The site canonical uses `https://sweet-elahe.ir`.
- Other repository URL text is documentation (`README.md`, `tsconfig.json`) or npm registry metadata in `package-lock.json`; none is loaded as a runtime asset.
