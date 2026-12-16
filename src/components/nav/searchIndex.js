import { BookOpen, Film, History, Library, Video } from 'lucide-react'
import { NAV } from './navConfig.js'
import { videos } from '../../data/videos.js'
import { reviews } from '../../data/reviews.js'
import { articles } from '../../data/articles.js'
import { stories } from '../../data/stories.js'
import { books } from '../../data/books.js'

/* ══ فهرس البحث: الأقسام والفيديوهات والأحكام والمقالات والحكايات والكتب ══
   بيستخدمه شريط البحث في النافبار، وقاسم الافتراضي لما يدوّر لك على حاجة. */

export const normalizeAr = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')

export function buildSearchIndex() {
  const sections = NAV.flatMap((n) => (n.children ? n.children : [n])).map((n) => ({
    group: 'الأقسام',
    title: n.label,
    sub: n.sub ?? 'قسم رئيسي في منصة قاسمز',
    to: n.to,
    icon: n.icon,
  }))
  return [
    ...sections,
    ...videos.map((v) => ({
      group: 'الفيديوهات',
      title: v.title,
      sub: `${v.category} · ${v.summary ?? ''}`,
      thumb: `https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`,
      video: v,
      icon: Video,
    })),
    ...reviews.map((r) => ({
      group: 'الفِردِكت',
      title: r.titleAr || r.title,
      sub: `${r.title} · ${r.mediaType} · ${r.rating}/10`,
      extra: (r.tags ?? []).join(' '),
      thumb: `https://i.ytimg.com/vi/${r.youtubeId}/mqdefault.jpg`,
      to: r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies',
      icon: Film,
    })),
    ...articles.map((a) => ({
      group: 'المقالات',
      title: a.title,
      sub: `${a.category} · ${a.excerpt}`,
      to: `/articles/${a.slug}`,
      icon: BookOpen,
    })),
    ...stories.map((s) => ({
      group: 'الحكايات',
      title: s.title,
      sub: `${s.year} · ${s.location}`,
      to: '/stories',
      icon: History,
    })),
    ...books.map((b) => ({
      group: 'الكتب',
      title: b.title,
      sub: b.author,
      to: '/masaha/books',
      icon: Library,
    })),
  ].map((item) => ({ ...item, key: normalizeAr(`${item.title} ${item.sub} ${item.extra ?? ''}`) }))
}
