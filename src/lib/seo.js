import { useEffect } from 'react'
import { articles } from '../data/articles.js'

/* ══ عنوان ووصف كل صفحة (SEO + المشاركة) ═════════════════════════════
   مكان واحد بيحدد عنوان التاب، ووصف جوجل، ووسوم المشاركة، والرابط الأساسي
   (canonical) لكل صفحة حسب المسار. جوجل بيشغّل الجافاسكربت فبيشوف القيم دي.
   واتساب وفيسبوك مش بيشغّلوه، فبيشوفوا القيم الافتراضية اللي في index.html. */

export const SITE_URL = 'https://qassimz.com'
export const SITE_NAME = 'قاسمز'
const DEFAULT_TITLE = 'قاسم | مساحة للصورة والحكاية'
const DEFAULT_DESCRIPTION = 'منصة قاسم للأفلام والوثائقيات والمراجعات والمقالات.'
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`

const page = (name) => `${name} | قاسم`

/* المسارات الثابتة. canonical: لو الصفحة ليها أكتر من رابط، الرابط الأساسي. */
export const ROUTE_META = {
  '/': { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  '/videos': {
    title: page('الفيديوهات'),
    description: 'أفلام وثائقية، حلقات تحليلية، ولقطات قصيرة من قناة أحمد قاسم على يوتيوب.',
  },
  '/videos/shorts': {
    title: page('اللقطات القصيرة'),
    description: 'لقطات قصيرة من قناة أحمد قاسم: تفاصيل صغيرة تتشاف في أقل من دقيقة.',
  },
  '/verdict/movies': {
    title: page('الفِردِكت: حُكم السينما'),
    description: 'مراجعات وتقييمات الأفلام على طاولة النقد في منصة قاسم.',
  },
  '/verdict/series': {
    title: page('الفِردِكت: حُكم المسلسلات'),
    description: 'قراءات وتقييمات للمسلسلات، موسم موسم وحلقة حلقة.',
  },
  '/stories': {
    title: page('الحكايات'),
    description: 'حكايات حقيقية على ورق الزمن: أرشيف مصوّر من الصورة والذاكرة.',
  },
  '/articles': {
    title: page('المقالات'),
    description: 'مقالات مصوّرة عن الصورة والسينما والمدن والذاكرة.',
  },
  '/ideas': {
    title: page('قاع الأفكار'),
    description: 'قاع الأفكار ودفتر المسودات: الأفكار الخام قبل ما تتحول لحلقات ومراجعات.',
  },
  '/masaha/ideas': { same: '/ideas' },
  // روابط قديمة بتتحوّل تلقائياً
  '/reviews': { same: '/verdict/movies' },
  '/on-air': { same: '/masaha/on-air' },
  '/about': { same: '/masaha/ahmed' },
  '/ahmed': { same: '/masaha/ahmed' },
  '/masaha/about': { same: '/masaha/ahmed' },
  '/masaha/on-air': {
    title: page('أون إير'),
    description: 'منشورات قاسم اليومية ومقتطفات من آخر الحلقات.',
  },
  '/masaha/books': {
    title: page('الكتب والقصص'),
    description: 'قراءات غيّرت طريقة الشوف، وقصص مكتوبة بلغة الصورة قبل ما تبقى كلام.',
  },
  '/masaha/ahmed': {
    title: page('عن أحمد'),
    description:
      'أحمد قاسم، صانع محتوى بيحب الصورة والحكاية: تجربة تفاعلية عن العالم البصري للقناة.',
  },
}

// صفحة التجربة: مخفية عن جوجل ومش في الـ sitemap
ROUTE_META['/lab/nav'] = {
  title: page('تجربة النافبار'),
  description: 'صفحة تجربة للنافبار السائل.',
  noindex: true,
}
ROUTE_META['/lab'] = {
  title: page('مختبر الزجاج'),
  description: 'صفحة تجربة لمكوّنات Liquid Glass UI.',
  noindex: true,
}

export const NOT_FOUND_META = {
  title: page('الصفحة مش موجودة'),
  description: DEFAULT_DESCRIPTION,
  noindex: true,
}

const stripSlash = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

function decode(s) {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

/* بيرجّع بيانات الصفحة لأي مسار، أو بيانات 404 لو المسار مش معروف */
export function metaForPath(rawPath) {
  const path = stripSlash(rawPath || '/')
  // الموقع الجديد (تجربة): نفس بيانات الصفحة الأصلية بس مخفية عن جوجل
  if (/^\/v[34](\/|$)/.test(path)) {
    const rest = path.slice(3) || '/'
    const base = metaForPath(rest === '/on-air' ? '/masaha/on-air' : rest === '/books' ? '/masaha/books' : rest)
    return { ...base, noindex: true, canonical: undefined }
  }
  const known = ROUTE_META[path]
  if (known) {
    if (known.same) return { ...ROUTE_META[known.same], canonical: known.same }
    return known.noindex ? known : { ...known, canonical: path }
  }
  const m = path.match(/^\/articles\/([^/]+)$/)
  if (m) {
    const slug = decode(m[1])
    const article = articles.find((a) => a.slug === slug || a.slug === m[1])
    if (article) {
      return {
        title: page(article.title),
        description: article.excerpt || DEFAULT_DESCRIPTION,
        image: article.cover,
        type: 'article',
        canonical: `/articles/${encodeURIComponent(article.slug)}`,
      }
    }
  }
  return NOT_FOUND_META
}

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applyMeta(meta) {
  const title = meta.title || DEFAULT_TITLE
  const description = meta.description || DEFAULT_DESCRIPTION
  const rawImage = meta.image || DEFAULT_IMAGE
  const image = /^https?:\/\//i.test(rawImage)
    ? rawImage
    : `${SITE_URL}${rawImage.startsWith('/') ? rawImage : `/${rawImage}`}`
  const url = meta.canonical ? `${SITE_URL}${meta.canonical === '/' ? '/' : meta.canonical}` : null

  document.title = title
  setMeta('name', 'description', description)
  // أي نسخة برا الدومين الأساسي (روابط المعاينة) مخفية عن جوجل
  const offSite = typeof window !== 'undefined' && !/(^|\.)qassimz\.com$/.test(window.location.hostname)
  setMeta('name', 'robots', meta.noindex || offSite ? 'noindex, follow' : 'index, follow')
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:type', meta.type || 'website')
  setMeta('property', 'og:image', image)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)
  if (url) {
    setMeta('property', 'og:url', url)
    setCanonical(url)
  } else {
    document.head.querySelector('link[rel="canonical"]')?.remove()
    document.head.querySelector('meta[property="og:url"]')?.remove()
  }
}

/* بيتنادى مرة واحدة في التطبيق، وبيحدّث كل الوسوم مع كل تنقّل */
export function useRouteMeta(pathname) {
  useEffect(() => {
    applyMeta(metaForPath(pathname))
  }, [pathname])
}
