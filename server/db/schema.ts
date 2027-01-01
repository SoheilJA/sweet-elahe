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
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  showOnHome: integer('show_on_home', { mode: 'boolean' }).notNull().default(false),
  sort: integer('sort').notNull().default(0)
})

export const homepageSections = sqliteTable('homepage_sections', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  content: text('content').notNull().default(''),
  imageId: integer('image_id').references(() => images.id, { onDelete: 'set null' }),
  imageAlt: text('image_alt').notNull().default(''),
  buttonText: text('button_text').notNull().default(''),
  buttonUrl: text('button_url').notNull().default(''),
  sort: integer('sort').notNull().default(0),
  active: integer('active', { mode: 'boolean' }).notNull().default(true)
})

// متن ها و تنظیمات سایت: شماره تماس، عنوان صفحه اول، درباره ما و غیره
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull().default('')
})