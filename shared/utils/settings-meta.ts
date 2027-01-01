// گروه بندی و برچسب فیلدهای تنظیمات (هم در پنل و هم در سرور استفاده می شود)
export const SETTING_GROUPS = [
  { id: "general", title: "عمومی", match: /^site_name$/ },
  {
    id: "contact",
    title: "تماس و آدرس",
    match: /^(phone|whatsapp|instagram|city|province|address|maps_url|latitude|longitude|business_description|hours)$/,
  },
  { id: "hero", title: "بالای صفحه اول", match: /^hero_/ },
  { id: "feats", title: "ویژگیهای فروشگاه", match: /^feat/ },
  { id: "steps", title: "مراحل سفارش", match: /^step/ },
  { id: "story", title: "داستان برند", match: /^story_/ },
  { id: "about", title: "صفحه ی درباره ما", match: /^about_/ },
  { id: "faqpage", title: "صفحه ی پرسشهای متداول", match: /^faq_/ },
  { id: "contactpage", title: "صفحه ی تماس با ما", match: /^contact_/ },
  { id: "seo", title: "سئو و نمایش در گوگل", match: /^seo_/ },
  { id: "other", title: "سایر", match: /./ },
];

export const IMAGE_SETTINGS = {
  hero_image: { type: 'image', label: 'تصویر بالای صفحه اول' },
  story_image: { type: 'image', label: 'تصویر داستان برند' },
  about_image: { type: 'image', label: 'تصویر درباره ما' },
  seo_image: { type: 'image', label: 'تصویر اشتراک گذاری در شبکه های اجتماعی' },
} as const

export function isImageSetting(key: string): key is keyof typeof IMAGE_SETTINGS {
  return Object.hasOwn(IMAGE_SETTINGS, key)
}

export const SETTING_LABELS: Record<string, string> = {
  site_name: "نام فروشگاه",
  phone: "شماره تماس",
  whatsapp: "شماره واتساپ با کد کشور (مثلا 989151141845)",
  instagram: "آدرس صفحه اینستاگرام",
  city: "شهر",
  province: "استان",
  address: "آدرس",
  maps_url: "آدرس گوگل مپس",
  latitude: "عرض جغرافیایی",
  longitude: "طول جغرافیایی",
  business_description: "معرفی کوتاه کسب و کار",
  hours: "ساعت کاری",
  steps_title: "عنوان بخش مراحل سفارش",
  seo_home_title: "عنوان صفحه اول در گوگل",
  seo_home_description: "توضیح صفحه اول در گوگل",
  about_title: "عنوان صفحه ی درباره ما",
  about_intro: "متن آغازین درباره ما",
  about_body: "متن اصلی درباره ما (پاراگرافها را با یک خط خالی جدا کنید)",
  about_v1_title: "ویژگی اول: عنوان",
  about_v1_text: "ویژگی اول: توضیح",
  about_v2_title: "ویژگی دوم: عنوان",
  about_v2_text: "ویژگی دوم: توضیح",
  about_v3_title: "ویژگی سوم: عنوان",
  about_v3_text: "ویژگی سوم: توضیح",
  faq_title: "عنوان صفحه ی پرسشها",
  faq_intro: "متن زیر عنوان صفحه ی پرسشها",
  contact_title: "عنوان صفحه ی تماس",
  contact_intro: "متن آغازین صفحه ی تماس",
  contact_note: "یادداشت پایین دکمه های تماس",
  seo_about_title: "عنوان صفحه ی درباره ما در گوگل",
  seo_about_description: "توضیح صفحه ی درباره ما در گوگل",
  seo_faq_title: "عنوان صفحه ی پرسشها در گوگل",
  seo_faq_description: "توضیح صفحه ی پرسشها در گوگل",
  seo_contact_title: "عنوان صفحه ی تماس در گوگل",
  seo_contact_description: "توضیح صفحه ی تماس در گوگل",
};

export const SYSTEM_SETTING_KEYS = ["content_updated_at", "last_publish_at"] as const;
export const PRODUCT_UPDATED_PREFIX = "product_updated_at:";

export function isSystemSetting(key: string) {
  return SYSTEM_SETTING_KEYS.some((item) => item === key) || key.startsWith(PRODUCT_UPDATED_PREFIX);
}

export function settingGroupId(key: string) {
  return SETTING_GROUPS.find((g) => g.match.test(key))!.id;
}

export function settingLabel(key: string) {
  if (isImageSetting(key)) return IMAGE_SETTINGS[key].label
  return SETTING_LABELS[key] ?? key;
}

// این فیلدها انگلیسی و چپ به راست هستند
export function isLtrSetting(key: string) {
  return /^(phone|whatsapp|instagram|maps_url|latitude|longitude)$/.test(key);
}
