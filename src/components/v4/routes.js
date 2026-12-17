/* مسارات التصميم الجديد (/v4). الصفحات اللي اتعملت جديدة جوه /v4،
   و«الفِردِكت» و«قاع الأفكار» و«عن أحمد» بيفتحوا الصفحات الحالية زي ما هي. */
const MAP = {
  '/': '/v4',
  '/videos': '/v4/videos',
  '/videos/shorts': '/v4/videos',
  '/stories': '/v4/stories',
  '/articles': '/v4/articles',
  '/masaha/on-air': '/v4/on-air',
  '/on-air': '/v4/on-air',
  '/masaha/books': '/v4/books',
}

export function toV4(to) {
  const [path, query] = String(to ?? '').split('?')
  const q = query ? `?${query}` : ''
  if (MAP[path]) return MAP[path] + q
  const art = path.match(/^\/articles\/(.+)$/)
  if (art) return `/v4/articles/${art[1]}${q}`
  return null
}

export function sectionOf(pathname) {
  const p = pathname.replace(/^\/v4/, '') || '/'
  if (p.startsWith('/videos')) return '/videos'
  if (p.startsWith('/stories')) return '/stories'
  if (p.startsWith('/articles')) return '/articles'
  if (p.startsWith('/on-air') || p.startsWith('/books')) return 'masaha'
  return '/'
}
