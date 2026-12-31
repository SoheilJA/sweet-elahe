export default defineNuxtPlugin((nuxtApp) => {
    const router = useRouter()
    const html = document.documentElement
    let safety: number | undefined

    function reveal() {
        window.clearTimeout(safety)
        if (!html.classList.contains('pt-cover')) return
        html.classList.remove('pt-cover')
        html.classList.add('pt-reveal')
        setTimeout(() => html.classList.remove('pt-on', 'pt-reveal'), 650)
    }

    router.beforeEach((to, from) => {
        if (from.matched.length === 0) return
        if (to.path === from.path) return
        if (/^\/products(?:\/[^/]+)?\/?$/.test(to.path) && /^\/products(?:\/[^/]+)?\/?$/.test(from.path)) return
        if (!import.meta.env.STATIC_BUILD && (to.path.startsWith('/admin') || from.path.startsWith('/admin'))) return
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

        html.classList.add('pt-on', 'pt-cover')
        window.clearTimeout(safety)
        safety = window.setTimeout(reveal, 5000)
        return new Promise<void>(resolve => setTimeout(resolve, 480))
    })

    router.afterEach((_to, _from, failure) => {
        setTimeout(reveal, failure ? 0 : 900)
    })
    router.onError(reveal)
    nuxtApp.hook('page:finish', () => setTimeout(reveal, 120))
})
