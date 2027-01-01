# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

The public layout uses Lenis for wheel scrolling and the back-to-top button. Touch scrolling remains native. Reduced motion disables Lenis and FAQ animations.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Admin image settings

After the existing D1 schema and content seeds, run `npm run db:images:local` for development. For production, run `npm run db:images:remote` once before using the new controls. Both execute [seed-images.sql](./server/db/seed-images.sql) without replacing existing values. No schema migration is required.

Select the hero, story, about and social images under **متنها و تصاویر سایت**. Save, then publish. The dashboard records a successful publish request, not the completion of the Pages deployment (usually 2–3 minutes). `npm run build:static` generates the public site and downloads both WebP sizes for every referenced image.

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## مدیریت محتوای صفحه اصلی

- بخشهای قابل ویرایش صفحه اول در جدول `homepage_sections` ذخیره می شوند و از مسیر **پنل مدیریت > بخشهای صفحه اول** مدیریت می شوند.
- هر بخش عنوان، زیرعنوان، متن، تصویر و متن جایگزین، متن و نشانی دکمه، ترتیب و وضعیت فعال دارد.
- اطلاعات فروشگاه شامل آدرس، شهر، استان، شمارهها، شبکه های اجتماعی، نقشه و معرفی کسب و کار در تنظیمات مشترک سایت نگهداری می شوند.
- پرسشهای متداول از جدول موجود مدیریت می شوند؛ وضعیت فعال بودن، نمایش در صفحه اول و ترتیب نیز قابل تنظیم است.
- مهاجرت جدید: `server/db/migrations/0001_homepage_sections.sql`
