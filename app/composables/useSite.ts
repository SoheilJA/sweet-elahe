export const useSite = () => {
  const phone = '09151141845'
  return {
    name: 'شیرینی الهه',
    phone,
    phoneTel: '+98' + phone.slice(1),
    phoneDisplay: '۰۹۱۵ ۱۱۴ ۱۸۴۵',
    instagram: 'https://www.instagram.com/sweet.elahe/',
    whatsapp: 'https://wa.me/989151141845',
    nav: [
      { to: '/', label: 'خانه' },
      { to: '/products', label: 'محصولات' },
      { to: '/about', label: 'درباره ما' },
      { to: '/faq', label: 'پرسش های متداول' },
      { to: '/contact', label: 'تماس با ما' }
    ]
  }
}