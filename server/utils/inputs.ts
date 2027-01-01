import type { H3Event } from 'h3'

export function routeId(event: H3Event) {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw createError({ statusCode: 400, message: 'شناسه نامعتبر است' })
  return id
}

export function cleanText(value: unknown, max: number, label: string, required = false) {
  const v = typeof value === 'string' ? value.trim() : ''
  if (required && !v) throw createError({ statusCode: 400, message: `${label} را وارد کنید` })
  if (v.length > max) throw createError({ statusCode: 400, message: `${label} بیش از حد طولانی است` })
  return v
}

export function cleanSlug(value: unknown) {
  const v = cleanText(value, 80, 'نشانی انگلیسی', true).toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) {
    throw createError({ statusCode: 400, message: 'نشانی فقط می تواند شامل حروف کوچک انگلیسی، عدد و خط تیره باشد' })
  }
  return v
}

// عدد صحیح یا null؛ اعداد فارسی و جداکننده ی هزارگان را هم می فهمد
export function cleanInt(value: unknown) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(typeof value === 'string' ? toLatinDigits(value).replace(/[,٬،\s]/g, '') : value)
  return Number.isInteger(n) && n >= 0 ? n : null
}

export function handleWriteError(e: unknown): never {
  const msg = String((e as any)?.cause?.message ?? (e as any)?.message ?? '')
  if (msg.includes('UNIQUE')) {
    throw createError({ statusCode: 409, message: 'این نشانی انگلیسی قبلا برای مورد دیگری استفاده شده است' })
  }
  throw e
}

export function parseCategory(body: any) {
  return {
    slug: cleanSlug(body?.slug),
    name: cleanText(body?.name, 80, 'نام دسته', true),
    description: cleanText(body?.description, 300, 'توضیح دسته'),
    imageId: cleanInt(body?.imageId),
    sort: cleanInt(body?.sort) ?? 0
  }
}

export function parseProduct(body: any) {
  const images: number[] = Array.isArray(body?.images)
    ? [...new Set<number>(body.images.map(Number))].filter((n) => Number.isInteger(n) && n > 0).slice(0, 12)
    : []
  return {
    data: {
      slug: cleanSlug(body?.slug),
      name: cleanText(body?.name, 120, 'نام محصول', true),
      categoryId: cleanInt(body?.categoryId),
      summary: cleanText(body?.summary, 200, 'خلاصه'),
      description: cleanText(body?.description, 5000, 'توضیحات'),
      price: cleanInt(body?.price),
      featured: !!body?.featured,
      published: body?.published !== false,
      sort: cleanInt(body?.sort) ?? 0
    },
    images
  }
}
export function parseFaq(body: any) {
  return {
    question: cleanText(body?.question, 200, 'پرسش', true),
    answer: cleanText(body?.answer, 2000, 'پاسخ', true),
    active: body?.active !== false,
    showOnHome: !!body?.showOnHome,
    sort: cleanInt(body?.sort) ?? 0
  }
}

export function parseHomepageSection(body: any) {
  return {
    key: cleanSlug(body?.key),
    title: cleanText(body?.title, 200, 'عنوان بخش', true),
    subtitle: cleanText(body?.subtitle, 300, 'زیرعنوان'),
    content: cleanText(body?.content, 5000, 'متن اصلی'),
    imageId: cleanInt(body?.imageId),
    imageAlt: cleanText(body?.imageAlt, 300, 'متن جایگزین تصویر'),
    buttonText: cleanText(body?.buttonText, 100, 'متن دکمه'),
    buttonUrl: cleanText(body?.buttonUrl, 500, 'نشانی دکمه'),
    sort: cleanInt(body?.sort) ?? 0,
    active: body?.active !== false
  }
}