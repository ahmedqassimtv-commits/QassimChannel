import { BookOpen, Compass, Film, History, Home, Library, Lightbulb, Radio, User, Video } from 'lucide-react'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { stories } from '../data/stories.js'
import { articles } from '../data/articles.js'
import { books } from '../data/books.js'
import { assetUrl } from '../utils/assets.js'

/* ══ أقسام قاسمز ══════════════════════════════════════════════════════════
   أربع ألوان بس ماشية مع البني والذهبي: ذهبي، نحاسي، زيتوني، رملي. */
export const PALETTE4 = ['#E8C96A', '#D08A5A', '#A9B36E', '#EADBB8']

export const SECTIONS = [
  { k: 'videos', n: 'الفيديوهات', to: '/videos', c: '#E8C96A', icon: Video, d: 'وثائقيات وحلقات ولقطات قصيرة' },
  { k: 'verdict', n: 'الفِردِكت', to: '/verdict/movies', c: '#D08A5A', icon: Film, d: 'مراجعات الأفلام والمسلسلات' },
  { k: 'stories', n: 'الحكايات', to: '/stories', c: '#A9B36E', icon: History, d: 'صور قديمة وحكايتها' },
  { k: 'articles', n: 'المقالات', to: '/articles', c: '#EADBB8', icon: BookOpen, d: 'قراءات عن الصورة والسينما' },
  { k: 'ideas', n: 'قاع الأفكار', to: '/ideas', c: '#E8C96A', icon: Lightbulb, d: 'دفاتر المسودات والتجارب' },
  { k: 'onair', n: 'أون إير', to: '/masaha/on-air', c: '#D08A5A', icon: Radio, d: 'آخر ما نزل على الهوا' },
  { k: 'books', n: 'المكتبة', to: '/masaha/books', c: '#A9B36E', icon: Library, d: 'قراءات وقصص ومجلدات' },
  { k: 'ahmed', n: 'عن أحمد', to: '/masaha/ahmed', c: '#EADBB8', icon: User, d: 'الحكاية ورا الصورة' },
]
export const SK = Object.fromEntries(SECTIONS.map((s) => [s.k, s]))
export const HOME = { k: 'home', n: 'الرئيسية', to: '/', c: '#f4f4f5', icon: Home }
export const MASAHA_ICON = Compass

/* ألوان التحديد (selection) بتلف على عنصر بعد عنصر، زي EffectDraft */
export const SEL = [
  ['#E8C96A', '#1a1408'], ['#D08A5A', '#1a1408'], ['#A9B36E', '#1a1408'], ['#EADBB8', '#1a1408'],
]
export const PALETTE = SECTIONS.map((s) => s.c)

/* الصور */
export const yt = (id, q = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`
export const unsplash = (id, w = 1600, h = 1000) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=75&auto=format`
export const reviewImg = (r, w, h) => (r.imageId ? unsplash(r.imageId, w, h) : yt(r.youtubeId, 'hqdefault'))
export const shot = (name) => assetUrl(`/images/ed/shots/${name}`)
// صورة تجريبية للمكتب (كاميرا قديمة من Unsplash): نسخة أبيض وأسود ونسخة ملوّنة للتأثير السائل
const DESK_ID = '1483006117034-88fb35988047'
export const DESK = { mono: `${unsplash(DESK_ID, 1920, 1280)}&sat=-100`, color: unsplash(DESK_ID, 1920, 1280) }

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
