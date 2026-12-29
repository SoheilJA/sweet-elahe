export default defineEventHandler((event) => {
  if (!getRequestHost(event).startsWith('admin.')) return

  setResponseHeader(event, 'x-robots-tag', 'noindex, nofollow')

  const url = getRequestURL(event)

  if (url.pathname === '/') {
    return sendRedirect(event, '/admin', 302)
  }

  if (/^\/(products|product|about|faq|contact)(\/|$)/.test(url.pathname)) {
    const { siteUrl } = useRuntimeConfig(event).public
    return sendRedirect(event, siteUrl + url.pathname + url.search, 301)
  }
})