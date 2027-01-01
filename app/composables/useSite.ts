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
      phoneDisplay: `\u2066${fa(display)}\u2069`,
        whatsapp: wa ? `https://wa.me/98${wa.replace(/^0/, '')}` : '',
        instagram: v.instagram || '',
        city: v.city || 'مشهد',
        province: v.province || 'خراسان رضوی',
        address: v.address || '',
        mapsUrl: v.maps_url || '',
        latitude: v.latitude || '',
        longitude: v.longitude || '',
        businessDescription: v.business_description || '',
        hours: v.hours || '',
        text: (key: string, fallback = '') => v[key] || fallback,
        image: (key: keyof typeof IMAGE_SETTINGS) => /^[1-9]\d*$/.test(v[key] ?? '') ? Number(v[key]) : null,
        nav: [
            {to: '/', label: 'خانه'},
            {to: '/products', label: 'محصولات'},
            {to: '/about', label: 'درباره ما'},
            {to: '/faq', label: 'سوالات متداول'},
            {to: '/contact', label: 'تماس با ما'}
        ]
    }
}