export default defineEventHandler((event) => {
  if (!getRequestHost(event).startsWith('admin.')) return

  setResponseHeader(event, 'x-robots-tag', 'noindex, nofollow')

  const url = getRequestURL(event)
  const isPublicPage = url.pathname === '/' || /^\/(products|product|about|faq|contact)(\/|$)/.test(url.pathname)
  if (isPublicPage) {
    const { siteUrl } = useRuntimeConfig(event).public
    return sendRedirect(event, siteUrl + url.pathname + url.search, 301)
  }
})