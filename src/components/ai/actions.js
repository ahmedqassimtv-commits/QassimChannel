import { videos } from '../../data/videos.js'
import { reviews } from '../../data/reviews.js'
import { articles } from '../../data/articles.js'
import { NAV } from '../nav/navConfig.js'

/* ══ تنفيذ أوامر قاسم الافتراضي ══════════════════════════════════════════
   النموذج بيرجّع أوامر (افتح صفحة، شغّل فيديو، افتح مراجعة...). كل أمر بيتراجع
   هنا على قايمة مسموحة من محتوى الموقع نفسه قبل ما يتنفّذ: مفيش روابط برا
   الموقع ولا حاجة مش موجودة. بيرجّع وصف قصير لكل أمر اتنفّذ (للشريحة تحت الرد). */

const ROUTES = new Set([
  '/',
  '/videos',
  '/videos/shorts',
  '/verdict/movies',
  '/verdict/series',
  ...NAV.flatMap((n) => (n.children ? n.children.map((c) => c.to) : [n.to])),
])

const LABELS = Object.fromEntries(
  NAV.flatMap((n) => (n.children ? n.children : [n])).map((n) => [n.to, n.label]),
)
LABELS['/videos/shorts'] = 'الشورتس'
LABELS['/verdict/movies'] = 'حُكم السينما'
LABELS['/verdict/series'] = 'حُكم المسلسلات'

export function runActions(actions, { navigate, cinema }) {
  const done = []
  for (const a of (actions ?? []).slice(0, 3)) {
    if (!a || typeof a !== 'object') continue

    if (a.type === 'navigate') {
      let to = String(a.to ?? '').trim()
      const article = to.match(/^\/articles\/([\w-]+)$/)
      if (article && !articles.some((x) => x.slug === article[1])) continue
      if (!article && !ROUTES.has(to)) continue
      navigate(to)
      done.push(article ? 'فتح المقال' : `فتح ${LABELS[to] ?? 'الصفحة'}`)
    } else if (a.type === 'play_video') {
      const v = videos.find((x) => x.id === a.id)
      if (!v || !cinema?.open) continue
      cinema.open(v)
      done.push(`شغّل «${v.title}»`)
    } else if (a.type === 'open_review') {
      const r = reviews.find((x) => x.id === a.id)
      if (!r) continue
      const base = r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies'
      navigate(`${base}?review=${encodeURIComponent(r.id)}`)
      done.push(`فتح حُكم «${r.titleAr || r.title}»`)
    } else if (a.type === 'open_article') {
      const x = articles.find((y) => y.slug === a.slug)
      if (!x) continue
      navigate(`/articles/${x.slug}`)
      done.push(`فتح «${x.title}»`)
    } else if (a.type === 'search') {
      const query = String(a.query ?? '').slice(0, 60)
      if (!query) continue
      window.dispatchEvent(new CustomEvent('qz:search', { detail: { query } }))
      done.push(`دوّر على «${query}»`)
    } else if (a.type === 'scroll') {
      const top = a.to !== 'bottom'
      const y = top ? 0 : document.documentElement.scrollHeight
      if (window.__qzLenis?.scrollTo) window.__qzLenis.scrollTo(y, { duration: 1.2 })
      else window.scrollTo({ top: y, behavior: 'smooth' })
      done.push(top ? 'طلع لأول الصفحة' : 'نزل لآخر الصفحة')
    }
  }
  return done
}
