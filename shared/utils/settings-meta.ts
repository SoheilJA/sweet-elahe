// گروه بندی و برچسب فیلدهای تنظیمات (هم در پنل و هم در سرور استفاده می شود)
export const SETTING_GROUPS = [
  { id: 'general', title: 'عمومی', match: /^site_name$/ },
  { id: 'contact', title: 'تماس و آدرس', match: /^(phone|whatsapp|instagram|address|hours)$/ },
  { id: 'hero', title: 'بالای صفحه اول', match: /^hero_/ },
  { id: 'feats', title: 'ویژگیهای فروشگاه', match: /^feat/ },
  { id: 'steps', title: 'مراحل سفارش', match: /^step/ },
  { id: 'story', title: 'داستان برند', match: /^story_/ },
  { id: 'seo', title: 'سئو و نمایش در گوگل', match: /^seo_/ },
  { id: 'other', title: 'سایر', match: /./ }
]

export const SETTING_LABELS: Record<string, string> = {
  site_name: 'نام فروشگاه',
  phone: 'شماره تماس',
  whatsapp: 'شماره واتساپ با کد کشور (مثلا 989151141845)',
  instagram: 'آدرس صفحه اینستاگرام',
  address: 'آدرس',
  hours: 'ساعت کاری',
  steps_title: 'عنوان بخش مراحل سفارش',
  seo_home_title: 'عنوان صفحه اول در گوگل',
  seo_home_description: 'توضیح صفحه اول در گوگل'
}

export function settingGroupId(key: string) {
  return SETTING_GROUPS.find((g) => g.match.test(key))!.id
}

export function settingLabel(key: string) {
  return SETTING_LABELS[key] ?? key
}

// این فیلدها انگلیسی و چپ به راست هستند
export function isLtrSetting(key: string) {
  return /^(phone|whatsapp|instagram)$/.test(key)
}