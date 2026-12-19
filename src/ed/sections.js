import { BookOpen, Compass, Film, History, Home, Library, Lightbulb, Radio, User, Video } from 'lucide-react'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { stories } from '../data/stories.js'
import { articles } from '../data/articles.js'
import { books } from '../data/books.js'

/* ══ أقسام قاسمز بنظام EffectDraft ═══════════════════════════════════════
   كل قسم ليه لونه زي كل برنامج في EffectDraft: الحركات في صفحته بتاخد لونه،
   وعلى الصفحات العامة الأقسام بتلف على الألوان دي. */

export const SECTIONS = [
  { k: 'videos', n: 'الفيديوهات', to: '/videos', c: '#F0A34A', icon: Video, d: 'وثائقيات وحلقات ولقطات قصيرة' },
  { k: 'verdict', n: 'الفِردِكت', to: '/verdict/movies', c: '#D65BFF', icon: Film, d: 'مراجعات الأفلام والمسلسلات' },
  { k: 'stories', n: 'الحكايات', to: '/stories', c: '#39C9D6', icon: History, d: 'صور قديمة وحكايتها' },
  { k: 'articles', n: 'المقالات', to: '/articles', c: '#2FB983', icon: BookOpen, d: 'قراءات عن الصورة والسينما' },
  { k: 'ideas', n: 'قاع الأفكار', to: '/ideas', c: '#74AAFF', icon: Lightbulb, d: 'دفاتر المسودات والتجارب' },
  { k: 'onair', n: 'أون إير', to: '/masaha/on-air', c: '#F3743F', icon: Radio, d: 'آخر ما نزل على الهوا' },
  { k: 'books', n: 'الكتب', to: '/masaha/books', c: '#E86DB1', icon: Library, d: 'قراءات وقصص' },
  { k: 'ahmed', n: 'عن أحمد', to: '/masaha/ahmed', c: '#9EEB50', icon: User, d: 'الحكاية ورا الصورة' },
]
export const SK = Object.fromEntries(SECTIONS.map((s) => [s.k, s]))
export const HOME = { k: 'home', n: 'الرئيسية', to: '/', c: '#f4f4f5', icon: Home }
export const MASAHA_ICON = Compass

/* ألوان التحديد (selection) بتلف على عنصر بعد عنصر، زي EffectDraft */
export const SEL = [
  ['#F0A34A', '#0b0b0d'], ['#D65BFF', '#fff'], ['#39C9D6', '#0b0b0d'], ['#2FB983', '#0b0b0d'], ['#F3743F', '#0b0b0d'],
  ['#E86DB1', '#0b0b0d'], ['#978DA7', '#0b0b0d'], ['#9EEB50', '#0b0b0d'], ['#D2BC8E', '#0b0b0d'], ['#C98B6B', '#0b0b0d'],
  ['#A5A34C', '#0b0b0d'], ['#FAB7F3', '#0b0b0d'], ['#F2CF24', '#0b0b0d'], ['#62E8C0', '#0b0b0d'], ['#F8D5CF', '#0b0b0d'],
  ['#FF5A4E', '#fff'], ['#E4F25A', '#0b0b0d'],
]
export const PALETTE = SECTIONS.map((s) => s.c)

/* الصور */
export const yt = (id, q = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`
export const unsplash = (id, w = 1600, h = 1000) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=75&auto=format`
export const reviewImg = (r, w, h) => (r.imageId ? unsplash(r.imageId, w, h) : yt(r.youtubeId, 'hqdefault'))
export const shot = (name) => `/images/ed/shots/${name}`

/* كل المحتوى في مكان واحد (للحيطة والشريط والشبكة) */
export const ALL = [
  ...videos.map((v) => ({ id: v.id, kind: 'videos', title: v.title, sub: v.summary, cat: v.category, img: yt(v.youtubeId, 'mqdefault'), video: v })),
  ...reviews.map((r) => ({ id: r.id, kind: 'verdict', title: r.titleAr || r.title, sub: r.verdict, cat: r.mediaType, img: reviewImg(r, 480, 480), to: r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies' })),
  ...stories.map((s) => ({ id: s.id, kind: 'stories', title: s.title, sub: `${s.year} · ${s.location}`, cat: s.year, img: s.image, to: '/stories' })),
  ...articles.map((a) => ({ id: a.slug, kind: 'articles', title: a.title, sub: a.excerpt, cat: a.category, img: a.cover, to: `/articles/${a.slug}` })),
  ...books.map((b) => ({ id: b.id, kind: 'books', title: b.title, sub: b.author, cat: b.category, img: b.cover, to: '/masaha/books' })),
]

/* صورة unsplash بمقاس تاني */
export const sized = (url, w, h) => (/images\.unsplash\.com/.test(url) ? url.replace(/([?&])w=\d+/, `$1w=${w}`).replace(/&h=\d+/, '') + `&h=${h}&fit=crop` : url)

/* صور الحيطة في الافتتاحية: صور الحلقات والمراجعات والحكايات */
export const WALL = [
  ...videos.map((v) => yt(v.youtubeId, 'mqdefault')),
  ...reviews.filter((r) => r.imageId).map((r) => unsplash(r.imageId, 360, 360)),
  ...stories.map((s) => sized(s.image, 360, 360)),
]
