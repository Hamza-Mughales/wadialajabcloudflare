import type { RouteLocationNormalized } from 'vue-router'

const SITE = 'https://wadialajab.org'

function upsertMeta(selector: string, attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(selector)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

export function applyRouteMeta(route: RouteLocationNormalized): void {
  const title = typeof route.meta.title === 'string' ? route.meta.title : 'صندوق وادي العجب الخيري'
  const description =
    typeof route.meta.description === 'string'
      ? route.meta.description
      : 'صندوق وادي العجب الخيري يساعد المرضى المحتاجين في تكاليف العلاج والأدوية والعمليات الجراحية'
  const path = route.path === '/' ? '/' : route.path
  const canonical = `${SITE}${path}`

  document.title = title
  upsertMeta('meta[name="description"]', 'name', 'description', description)
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', description)

  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')

  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }

  link.href = canonical
}
