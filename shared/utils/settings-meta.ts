// گروه بندی و برچسب فیلدهای تنظیمات (هم در پنل و هم در سرور استفاده می شود)
export const SETTING_GROUPS = [
  { id: "general", title: "عمومی", match: /^site_name$/ },
  {
    id: "contact",
    title: "تماس و آدرس",
    match: /^(phone|whatsapp|instagram|address|hours)$/,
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

export const SETTING_LABELS: Record<string, string> = {
  site_name: "نام فروشگاه",
  phone: "شماره تماس",
  whatsapp: "شماره واتساپ با کد کشور (مثلا 989151141845)",
  instagram: "آدرس صفحه اینستاگرام",
  address: "آدرس",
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

export function settingGroupId(key: string) {
  return SETTING_GROUPS.find((g) => g.match.test(key))!.id;
}

export function settingLabel(key: string) {
  return SETTING_LABELS[key] ?? key;
}

// این فیلدها انگلیسی و چپ به راست هستند
export function isLtrSetting(key: string) {
  return /^(phone|whatsapp|instagram)$/.test(key);
}
