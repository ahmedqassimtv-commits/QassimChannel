import { videos } from '../../data/videos.js'
import { reviews } from '../../data/reviews.js'
import { articles } from '../../data/articles.js'
import { stories } from '../../data/stories.js'
import { books } from '../../data/books.js'

/* ══ عقل قاسم الافتراضي ═════════════════════════════════════════════
   وضعان متكاملان:
   1. محلي فوري: يفهم السؤال بكلمات مفتاحية مرنة ويرد من محتوى منصة قاسمز
      الحقيقي (أحدث حلقة، آخر حُكم، مقال، حكاية، قاع الأفكار، الكتب، عن أحمد)
      مع رابط مباشر للقسم أو المقال.
   2. ذكاء اصطناعي (Workers AI على /api/host، worker/index.js): بيفهم أي كلام،
      بيرد بالمصري، وبيدير الصفحة بأوامر. لو السيرفر مش متاح بيرجع للمحلي. */

export const AI_ENDPOINT = import.meta.env.VITE_QZ_AI_ENDPOINT ?? '/api/host'

/* الصوت: الرد بيتقري بصوت مصري من /api/speak (ElevenLabs على Workers AI).
   بيرجّع عنصر صوت جاهز، أو null لو الصوت مش متاح (الكلام بيفضل مكتوب). */
const SPEAK_ENDPOINT = AI_ENDPOINT.replace(/\/api\/host$/, '/api/speak')
export async function speakText(text) {
  try {
    const res = await fetch(SPEAK_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) return null
    const src = URL.createObjectURL(await res.blob())
    const audio = new Audio(src)
    audio.preload = 'auto'
    return { audio, src }
  } catch {
    return null
  }
}

/* تسجيلات أحمد بصوته (public/avatar/voice). times = بداية كل كلمة في التسجيل
   بالثانية (متاخدة من تفريغ التسجيل)، عشان الكلام يظهر على الشاشة مع الصوت. */
export const VOICES = {
  bubble: { name: 'qassim-01-bubble', times: [0.0, 1.45, 1.8, 2.0] },
  welcome: {
    name: 'qassim-02-welcome',
    times: [
      0.0, 0.95, 1.4, 2.0, 2.4, 3.0, 3.85, 4.2, 4.4, 5.3, 5.75, 5.9, 6.2, 6.5, 6.65, 7.3, 7.85, 8.1,
      8.3, 8.6, 8.8, 9.25, 9.9, 10.25, 10.7, 11.5, 11.8,
    ],
  },
  about: {
    name: 'qassim-03-about',
    times: [
      0.0, 0.5, 0.85, 1.4, 1.95, 2.45, 2.8, 3.25, 3.8, 4.55, 5.0, 5.1, 5.6, 6.2, 6.7, 7.2, 7.6,
      8.25, 8.45, 8.9, 9.4,
    ],
  },
  ideas: {
    name: 'qassim-04-ideafloor',
    times: [
      0.0, 0.5, 1.15, 1.95, 2.4, 3.15, 3.8, 4.4, 5.1, 5.2, 5.65, 6.25, 7.3, 7.75, 8.4, 9.2, 9.65,
      10.15,
    ],
  },
  onair: {
    name: 'qassim-05-onair',
    times: [0.0, 0.55, 0.9, 1.25, 1.8, 2.3, 2.95, 3.45, 4.05, 4.5, 5.15, 5.5, 5.8, 6.0],
  },
  fallback: {
    name: 'qassim-06-fallback',
    times: [
      0.0, 0.6, 1.1, 1.35, 1.9, 2.4, 3.3, 3.6, 3.75, 4.4, 5.15, 5.3, 5.6, 6.2, 7.0, 7.55, 8.25,
      8.55, 8.75,
    ],
  },
}

const longVideos = videos.filter((v) => v.type !== 'short')
const shorts = videos.filter((v) => v.type === 'short')
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export const GREETING = {
  text: 'أهلاً! أنا قاسم — النسخة الافتراضية. أقدر أرشّحلك حلقة، أقولك آخر حُكم في الفِردِكت، أو أفتحلك فصل من معرض الحكايات وقاع الأفكار. تحب تبدأ بإيه؟',
  voice: VOICES.welcome,
}

export const SUGGESTIONS = [
  { id: 'about', label: 'عن أحمد' },
  { id: 'story', label: 'حكاية من المعرض' },
  { id: 'verdict', label: 'آخر حُكم' },
  { id: 'ideas', label: 'قاع الأفكار' },
  { id: 'article', label: 'مقال أقراه' },
  { id: 'video', label: 'أحدث حلقة' },
]

const INTENTS = [
  { id: 'about', re: /(مين|عرف|عرّف|انت|إنت|نفسك|أحمد|احمد|قاسم|القناة|عن)/ },
  { id: 'ideas', re: /(فكر|افكار|أفكار|قاع|قلع|دفتر|مسود|ملاحظ)/ },
  { id: 'verdict', re: /(حكم|حُكم|فيلم|افلام|أفلام|مسلسل|سينما|مراجع|تقييم|فردكت|فِردِكت)/ },
  { id: 'story', re: /(حكاي|أرشيف|ارشيف|معرض|قديم|زمان|صور)/ },
  { id: 'article', re: /(مقال|اقرا|أقرا|قراء|جريد|صحيف|اكتب)/ },
  { id: 'books', re: /(كتاب|كتب|قصص|قصه|قصة|مكتب|رف)/ },
  { id: 'short', re: /(شورت|قصير|سريع)/ },
  { id: 'video', re: /(فيديو|حلق|جديد|اتفرج|شوف|يوتيوب)/ },
  { id: 'onair', re: /(اون|أون|بث|لايف|مباشر|اير|إير|موسيق)/ },
]

export function intentOf(text) {
  const t = String(text || '')
  return INTENTS.find((i) => i.re.test(t))?.id || null
}

export function localReply(intent) {
  switch (intent) {
    case 'about':
      return {
        text: 'أنا أحمد قاسم، صانع محتوى بيحب الصورة والحكاية. في صفحة «عن أحمد» هتلاقي تجربة تفاعلية كاملة بتعرّفك على العالم البصري للقناة.',
        link: { to: '/masaha/ahmed', label: 'افتح قسم عن أحمد' },
        voice: VOICES.about,
      }
    case 'ideas':
      return {
        text: 'قاع الأفكار هو دفتر المسودات والتجارب البصرية قبل ما تتحوّل لحلقات — تقدر تتصفّح الدفاتر وتضيف شرارة فكرتك بنفسك.',
        link: { to: '/ideas', label: 'ادخل قاع الأفكار' },
        voice: VOICES.ideas,
      }
    case 'video': {
      const v = longVideos[0]
      return v
        ? {
            text: `آخر حلقة نزلت: «${v.title}». ${v.summary}`,
            link: { to: '/videos', label: 'شوف الحلقة' },
          }
        : { text: 'الحلقات كلها في صفحة الفيديوهات.', link: { to: '/videos', label: 'الفيديوهات' } }
    }
    case 'short': {
      const s = shorts[0]
      return {
        text: s ? `خد دي سريعة: «${s.title}». ${s.summary}` : 'المقاطع القصيرة في صفحة الفيديوهات.',
        link: { to: '/videos/shorts', label: 'الشورتس' },
      }
    }
    case 'verdict': {
      const r = reviews[0]
      if (!r) {
        return {
          text: 'الأحكام السينمائية كلها في الفِردِكت.',
          link: { to: '/verdict/movies', label: 'الفِردِكت' },
        }
      }
      return {
        text: `آخر حُكم في الفِردِكت: «${r.titleAr || r.title}» — ${r.rating} من 10. ${r.verdict}`,
        link: {
          to: r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies',
          label: 'اقرا الحُكم',
        },
      }
    }
    case 'article': {
      const a = articles[0]
      return a
        ? {
            text: `اقرا في الجريدة المصوّرة: «${a.title}». ${a.excerpt}`,
            link: { to: `/articles/${a.slug}`, label: 'افتح المقال' },
          }
        : {
            text: 'المقالات المصوّرة كلها في قسم المقالات.',
            link: { to: '/articles', label: 'المقالات' },
          }
    }
    case 'story': {
      const s = pick(stories)
      return {
        text: `من معرض الحكايات الكلاسيكي: ${s.year}، ${s.location}. «${s.title}» — ${s.caption}`,
        link: { to: '/stories', label: 'ادخل معرض الحكايات' },
      }
    }
    case 'books': {
      const b = books[0]
      return b
        ? {
            text: `من رف المكتبة: «${b.title}» لـ ${b.author}. ${b.excerpt}`,
            link: { to: '/masaha/books', label: 'الكتب والقصص' },
          }
        : {
            text: 'مكتبة الكتب والقصص في قسم مساحة.',
            link: { to: '/masaha/books', label: 'الكتب والقصص' },
          }
    }
    case 'onair':
      return {
        text: 'أون إير هو مساحة البث والموسيقى الهادئة والتحديثات الحية. تعالى نسمع إيه شغّال دلوقتي.',
        link: { to: '/masaha/on-air', label: 'افتح أون إير' },
        voice: VOICES.onair,
      }
    default:
      return {
        text: 'جرّب تسألني عن حلقة جديدة، حُكم فيلم في الفِردِكت، فصل من معرض الحكايات، قاع الأفكار، أو قسم عن أحمد.',
        voice: VOICES.fallback,
      }
  }
}

/* فهرس مختصر للمحتوى بيتبعت مع السؤال، عشان النموذج يعرف الموقع فيه إيه
   (بالـ id عشان يقدر يفتح الحاجة نفسها). */
export function catalog() {
  const cut = (v = '', n = 100) => String(v).replace(/\s+/g, ' ').trim().slice(0, n)
  return {
    videos: videos.slice(0, 12).map((v) => ({
      id: v.id,
      title: v.title,
      type: v.type,
      category: v.category,
      summary: cut(v.summary),
    })),
    reviews: reviews.slice(0, 12).map((r) => ({
      id: r.id,
      title: r.titleAr || r.title,
      original: r.title,
      kind: r.mediaType,
      rating: r.rating,
      year: r.year,
    })),
    articles: articles.slice(0, 12).map((a) => ({ slug: a.slug, title: a.title, category: a.category })),
    stories: stories.slice(0, 10).map((s) => ({ title: s.title, year: s.year, place: s.location })),
    books: books.slice(0, 10).map((b) => ({ title: b.title, author: b.author })),
  }
}

/* بيبعت المحادثة للنموذج (/api/host). الرد: { text, actions } — الأوامر
   بتتنفّذ في AiHost بعد ما تتراجع (actions.js). لو السيرفر مش متاح، بيرجع
   للعقل المحلي (رد بكلمات مفتاحية ورابط). */
export async function ask(text, history = [], page = {}) {
  const intent = intentOf(text)
  if (!AI_ENDPOINT) return localReply(intent)
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), 20000)
  try {
    const res = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [...history.slice(-7), { role: 'user', content: text }],
        catalog: catalog(),
        page,
      }),
      signal: ctrl.signal,
    })
    const data = await res.json().catch(() => null)
    if (res.status === 429 && typeof data?.reply === 'string' && data.reply.trim()) {
      return { text: data.reply }
    }
    if (!res.ok || typeof data?.reply !== 'string' || !data.reply.trim()) {
      throw new Error(String(res.status))
    }
    return { text: data.reply, actions: Array.isArray(data.actions) ? data.actions : [] }
  } catch {
    return { ...localReply(intent), offline: true }
  } finally {
    window.clearTimeout(timer)
  }
}
