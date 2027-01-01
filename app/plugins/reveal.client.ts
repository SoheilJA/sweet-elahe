const MAP: [string, string][] = [
    ['.sec-head', 'up'],
    ['.section > h2', 'up'],
    ['.feat', 'up'],
    ['.cat', 'pop'],
    ['.product-grid:not(.catalog-grid) > *', 'tilt'],
    ['.step', 'up'],
    ['.story-grid > :first-child', 'wipe'],
    ['.story-grid > :last-child', 'left'],
    ['.contact-card', 'zoom'],
    ['.dynamic-section', 'up'],
    ['.dynamic-section-alt', 'right'],
    ['.info > div', 'left'],
    ['.faq-wrap > :first-child', 'right'],
    ['.faq-list details', 'up'],
    ['.vals > *', 'pop'],
    ['.prose > *', 'up'],
    ['.pd-related', 'up'],
    ['.foot-cta', 'zoom'],
    ['.foot-grid > *', 'up']
]

export default defineNuxtPlugin((nuxtApp) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    const seen = new WeakSet<Element>()

    const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const el = entry.target as HTMLElement
            io.unobserve(el)
            el.setAttribute('data-in', '')
            // بعد از پایان انیمیشن، عنصر به حالت عادی برمی گردد تا هاورها دست نخورند
            setTimeout(() => {
                el.removeAttribute('data-rv')
                el.removeAttribute('data-in')
                el.style.removeProperty('--d')
            }, 2000)
        }
    }, {rootMargin: '0px 0px -8% 0px', threshold: 0.06})

    function scan() {
        const vh = window.innerHeight
        for (const [selector, effect] of MAP) {
            document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
                if (seen.has(el)) return
                seen.add(el)
                // هر چه الان در صفحه دیده می شود همان لحظه نمایش داده می شود
                if (el.getBoundingClientRect().top < vh * 0.92) return
                const index = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0
                el.style.setProperty('--d', String(index % 4))
                el.setAttribute('data-rv', effect)
                io.observe(el)
            })
        }
    }

    const later = () => requestAnimationFrame(() => requestAnimationFrame(scan))
    nuxtApp.hook('app:mounted', later)
    nuxtApp.hook('page:finish', later)
})
