/* خريطة المسارات: كل صفحة اتعملت جديدة ليها مكان جوه /v3. اللي مش هنا
   («عن أحمد» و«الفِردِكت» و«قاع الأفكار») بيفتح الصفحة الحالية زي ما هي. */
const MAP = {
  '/': '/v3',
  '/videos': '/v3/videos',
  '/videos/shorts': '/v3/videos/shorts',
  '/stories': '/v3/stories',
  '/articles': '/v3/articles',
  '/masaha/on-air': '/v3/masaha/on-air',
  '/on-air': '/v3/masaha/on-air',
  '/masaha/books': '/v3/masaha/books',
}

export function toV3(to) {
  const [path, query] = String(to ?? '').split('?')
  const q = query ? `?${query}` : ''
  if (MAP[path]) return MAP[path] + q
  const art = path.match(/^\/articles\/(.+)$/)
  if (art) return `/v3/articles/${art[1]}${q}`
  return null
}

/* القسم النشط في النافبار من مسار /v3 */
export function activeFromV3(pathname) {
  const p = pathname.replace(/^\/v3/, '') || '/'
  if (p.startsWith('/videos')) return '/videos'
  if (p.startsWith('/stories')) return '/stories'
  if (p.startsWith('/articles')) return '/articles'
  if (p.startsWith('/masaha')) return 'masaha'
  return '/'
}
