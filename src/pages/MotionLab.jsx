import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowUpLeft, BookOpen, Clapperboard, History, Play, Scale, Star } from 'lucide-react'
import NavProto from '../components/nav/NavProto.jsx'
import { buildSearchIndex } from '../components/nav/SiteNav.jsx'
import { GlassTabs } from '../components/liquid-glass/glass-tabs'
import StoriesSwipeDeck from '../components/home/StoriesSwipeDeck.jsx'
import { useCinema } from '../components/qz/CinemaPlayer.jsx'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { articles } from '../data/articles.js'
import { stories } from '../data/stories.js'
import { playGlassTap } from '../utils/glassSound.js'

/* ══ صفحة تجربة الحركات (/lab/motion — مخفية عن جوجل) ═════════════════
   نسخة مقترحة من الرئيسية: كل قسم عليه شارة برقم الحركة واسمها، عشان
   أحمد يختار يسيب إيه ويشيل إيه قبل ما يتطبق على الموقع. */

const EASE = [0.16, 1, 0.3, 1]
const yt = (id, q = 'maxresdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`

// maxresdefault مش موجودة لكل فيديو: يوتيوب بيرجّع صورة رمادية 120 بكسل
const ytFallback = (e) => {
  const img = e.currentTarget
  if (img.naturalWidth > 120 || img.dataset.fallback) return
  img.dataset.fallback = '1'
  img.src = img.src.replace('maxresdefault', 'hqdefault')
  img.style.scale = '1.34'
}

/* شارة الحركة: بتظهر في صفحة التجربة بس */
function MotionTag({ n, children }) {
  return (
    <span className="qz-lab-tag" dir="rtl">
      <b className="qz-num">{n}</b>
      {children}
    </span>
  )
}

/* ظهور موحّد لكل الأقسام: طلوع + وضوح من ضباب */
function Rise({ children, delay = 0, className = '', y = 28 }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/* عنوان قسم موحّد: نفس المقاس والمسافة في كل الصفحة */
function Heading({ eyebrow, title, to, tag }) {
  return (
    <div className="qz-lab-head">
      <Rise>
        {tag}
        <p className="qz-lab-eyebrow">{eyebrow}</p>
        <h2 className="qz-lab-title">{title}</h2>
      </Rise>
      {to && (
        <Rise delay={0.1}>
          <Link to={to} className="qz-lab-more" onClick={() => playGlassTap()}>
            عرض الكل
            <ArrowUpLeft className="size-4" aria-hidden="true" />
          </Link>
        </Rise>
      )}
    </div>
  )
}

/* ── ١. الواجهة: الشاشة بتكبر مع السكرول لحد ما تملا العرض ── */
function HeroScreen() {
  const featured = videos[0]
  const cinema = useCinema()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const scale = useTransform(p, [0, 0.85], [0.62, 1])
  // الشاشة بتبدأ تحت آخر الكلام بالظبط (أياً كان طول الشاشة)، وبتطلع لحد فوق
  const textRef = useRef(null)
  const startY = useRef(560)
  useLayoutEffect(() => {
    const measure = () => {
      const el = textRef.current
      if (!el) return
      startY.current = Math.round(el.offsetTop + el.offsetHeight + 36)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const screenY = useTransform(p, (v) => startY.current * (1 - Math.min(1, v / 0.85)))
  const radius = useTransform(p, [0, 0.85], [36, 0])
  const textY = useTransform(p, [0, 0.5], [0, -90])
  const textO = useTransform(p, [0, 0.42], [1, 0])
  const capO = useTransform(p, [0.6, 0.9], [0, 1])
  const lines = ['مساحة للصورة،', 'والحكاية التي وراءها.']

  return (
    <section ref={ref} className="relative" style={{ height: reduce ? 'auto' : '180vh' }}>
      <div className={reduce ? 'relative pt-36' : 'sticky top-0 h-svh overflow-hidden'}>
        <motion.div ref={textRef} style={reduce ? undefined : { y: textY, opacity: textO }} className="qz-lab-hero-text">
          <MotionTag n="1">الشاشة بتكبر مع السكرول + العنوان بيطلع سطر سطر</MotionTag>
          <h1 className="qz-lab-h1">
            {lines.map((line, i) => (
              <span key={line} className="-mb-[0.3em] block overflow-hidden pb-[0.42em]">
                <motion.span
                  className={`block ${i ? 'text-[color:var(--qz-accent)]' : ''}`}
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: EASE }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="qz-lab-lede"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
          >
            أفلام ووثائقيات، مراجعات صادقة، ومقالات عن الأشياء التي تجعل المشاهدة تجربة لا تُنسى.
          </motion.p>
          <motion.div
            className="mt-7 flex flex-wrap justify-center gap-3"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
          >
            <Link to="/videos" className="qz-lab-btn qz-lab-btn-main">
              اكتشف الفيديوهات
              <ArrowUpLeft className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/articles" className="qz-lab-btn">اقرأ المقالات</Link>
          </motion.div>
        </motion.div>

        {featured && (
          <motion.div
            className="qz-lab-screen"
            style={reduce ? undefined : { scale, y: screenY, borderRadius: radius }}
            initial={reduce ? false : { opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.3, ease: EASE }}
          >
            <img src={yt(featured.youtubeId)} onLoad={ytFallback} alt="" className="qz-lab-screen-img" />
            <span className="qz-lab-screen-shade" />
            <button
              type="button"
              className="qz-lab-play"
              aria-label={`شغّل: ${featured.title}`}
              onClick={() => cinema?.open?.(featured)}
            >
              <Play className="size-7 translate-x-[-2px] fill-current" aria-hidden="true" />
            </button>
            <motion.div className="qz-lab-screen-cap" style={reduce ? undefined : { opacity: capO }}>
              <span className="text-xs tracking-[0.2em] text-[color:var(--qz-accent)]">يُعرض الآن · {featured.category}</span>
              <span className="mt-2 block font-[family-name:var(--font-display)] text-3xl font-black text-white sm:text-5xl">
                {featured.title}
              </span>
              <span className="mt-2 block max-w-xl text-sm leading-7 text-neutral-300 sm:text-base">{featured.summary}</span>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  )
}

/* ── ٢. البيان: الكلام بينوّر كلمة كلمة وانت نازل ── */
function Manifesto() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const text =
    'قاسمز مساحة للي بيحب الصورة: كل حلقة بتبدأ بسؤال بصري، وكل مراجعة بتتكتب بعد ما الكادر يتشرّح، وكل حكاية بتتحكي بإيقاع يحترم عينك ووقتك.'
  const words = text.split(' ')
  return (
    <section className="qz-lab-wrap py-28 sm:py-40" ref={ref}>
      <MotionTag n="2">الكلام بينوّر كلمة كلمة مع السكرول</MotionTag>
      <p className="qz-lab-manifesto">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={reduce}>
            {w}
          </Word>
        ))}
      </p>
    </section>
  )
}
function Word({ children, progress, range, still }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={still ? undefined : { opacity }} className="inline-block pe-[0.28em]">
      {children}
    </motion.span>
  )
}

/* ── ٣. أقسام قاسمز: كروت بتتراص فوق بعض وانت نازل ── */
function StackCards() {
  const cards = [
    {
      n: '01',
      icon: Clapperboard,
      title: 'الفيديوهات',
      text: 'أفلام ووثائقيات قصيرة وحلقات القناة، بإيقاع هادي ومعالجة بصرية متأنية.',
      count: `${videos.length} فيديو`,
      to: '/videos',
      image: videos[1] ? yt(videos[1].youtubeId) : undefined,
    },
    {
      n: '02',
      icon: Scale,
      title: 'الفِردِكت',
      text: 'تشريح الإخراج والمونتاج وبناء الشخصيات قبل الحُكم النهائي على الفيلم أو المسلسل.',
      count: `${reviews.length} مراجعة`,
      to: '/verdict/movies',
      image: reviews[0] ? yt(reviews[0].youtubeId) : undefined,
    },
    {
      n: '03',
      icon: History,
      title: 'الحكايات',
      text: 'معرض لصور من زمن تاني، كل صورة وراها مدينة وناس ولحظة.',
      count: `${stories.length} حكاية`,
      to: '/stories',
      image: stories[0]?.image,
    },
    {
      n: '04',
      icon: BookOpen,
      title: 'المقالات',
      text: 'كتابة عن الصورة والسينما والأرشيف، للي بيحب يقرا قبل ما يشوف.',
      count: `${articles.length} مقال`,
      to: '/articles',
      image: articles[0]?.cover,
    },
  ]
  return (
    <section className="qz-lab-wrap">
      <Heading
        eyebrow="جوّه قاسمز"
        title="أربع مساحات، حكاية واحدة."
        tag={<MotionTag n="3">كروت بتتراص فوق بعض وانت نازل</MotionTag>}
      />
      <div className="relative">
        {cards.map((c, i) => (
          <StackCard key={c.n} card={c} index={i} total={cards.length} />
        ))}
      </div>
    </section>
  )
}
function StackCard({ card, index, total }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1 - (total - index) * 0.035])
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.45])
  const Icon = card.icon
  return (
    <div ref={ref} className="qz-lab-stack-slot" style={{ top: `calc(7rem + ${index * 18}px)` }}>
      <motion.article className="qz-lab-stack-card" style={reduce ? undefined : { scale }}>
        <div className="qz-lab-stack-text">
          <span className="qz-lab-stack-n qz-num">{card.n}</span>
          <span className="mt-6 grid size-12 place-items-center rounded-2xl border border-[rgb(var(--qz-glow-rgb)/0.25)] bg-[rgb(var(--qz-glow-rgb)/0.08)] text-[color:var(--qz-accent)]">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-black text-white sm:text-4xl">{card.title}</h3>
          <p className="mt-3 max-w-md text-base leading-8 text-neutral-300">{card.text}</p>
          <div className="mt-auto flex items-center gap-4 pt-8">
            <Link to={card.to} className="qz-lab-btn qz-lab-btn-main" onClick={() => playGlassTap()}>
              ادخل {card.title}
              <ArrowUpLeft className="size-4" aria-hidden="true" />
            </Link>
            <span className="text-sm text-neutral-400">{card.count}</span>
          </div>
        </div>
        <div className="qz-lab-stack-media">
          {card.image && <img src={card.image} onLoad={ytFallback} alt="" loading="lazy" />}
        </div>
        <motion.span className="qz-lab-stack-dim" style={reduce ? undefined : { opacity: dim }} aria-hidden="true" />
      </motion.article>
    </div>
  )
}

/* ── ٤. الأحدث: تبويب زجاج + كروت موحّدة بتظهر ورا بعض ── */
function Latest() {
  const [tab, setTab] = useState('videos')
  const items = useMemo(() => {
    if (tab === 'reviews')
      return reviews.slice(0, 3).map((r) => ({
        id: r.id,
        to: '/verdict/movies',
        image: yt(r.youtubeId),
        kicker: `${r.mediaType} · ${r.year}`,
        title: r.titleAr || r.title,
        meta: (
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5 fill-current text-[color:var(--qz-accent)]" aria-hidden="true" />
            <span className="qz-num">{r.rating}</span>/10
          </span>
        ),
      }))
    if (tab === 'articles')
      return articles.slice(0, 3).map((a) => ({
        id: a.slug,
        to: `/articles/${a.slug}`,
        image: a.cover,
        kicker: a.category,
        title: a.title,
        meta: a.date,
      }))
    return videos.slice(0, 3).map((v) => ({
      id: v.id,
      to: '/videos',
      image: yt(v.youtubeId),
      kicker: v.category,
      title: v.title,
      meta: v.date,
    }))
  }, [tab])

  return (
    <section className="qz-lab-wrap">
      <Heading
        eyebrow="الأحدث"
        title="آخر اللي نزل."
        to={tab === 'reviews' ? '/verdict/movies' : `/${tab}`}
        tag={<MotionTag n="4">تبويب زجاج + كروت بتظهر ورا بعض</MotionTag>}
      />
      <Rise className="mb-8 flex justify-start" y={12}>
        <div dir="rtl">
          <GlassTabs
            aria-label="نوع المحتوى"
            value={tab}
            onValueChange={(v) => {
              playGlassTap()
              setTab(v)
            }}
            size="lg"
            highlightClassName="qz-lab-tab-hl"
            className="qz-lab-tabs"
            options={[
              { value: 'videos', label: 'فيديوهات' },
              { value: 'reviews', label: 'مراجعات' },
              { value: 'articles', label: 'مقالات' },
            ]}
          />
        </div>
      </Rise>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((it, i) => (
            <motion.div
              key={`${tab}-${it.id}`}
              initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(6px)', transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
            >
              <Link to={it.to} className="qz-lab-card group" onClick={() => playGlassTap()}>
                <span className="qz-lab-card-media">
                  {it.image && <img src={it.image} onLoad={ytFallback} alt="" loading="lazy" />}
                </span>
                <span className="block p-5">
                  <span className="block text-xs text-[color:var(--qz-accent)]">{it.kicker}</span>
                  <span className="mt-2 line-clamp-2 block font-[family-name:var(--font-display)] text-xl font-bold leading-[1.45] text-white">
                    {it.title}
                  </span>
                  <span className="mt-3 flex items-center justify-between text-xs text-neutral-400">
                    <span>{it.meta}</span>
                    <ArrowUpLeft className="size-4 text-[color:var(--qz-accent)] transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ── ٥. الحكايات: نفس الكوتشينة بعنوان موحّد ── */
function StoriesBlock() {
  return (
    <section className="qz-lab-wrap">
      <Heading
        eyebrow="أرشيف الحكايات"
        title="اسحب، واتفرّج على زمن تاني."
        to="/stories"
        tag={<MotionTag n="5">نفس كروت السحب الحالية، بس بعنوان ومسافات موحّدة</MotionTag>}
      />
      <Rise>
        <StoriesSwipeDeck />
      </Rise>
    </section>
  )
}

/* ── ٦. الختام: شريط كبير بيتفتح من النص ── */
function Closing() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const clip = useTransform(scrollYProgress, [0, 1], ['inset(18% 22% 18% 22% round 40px)', 'inset(0% 0% 0% 0% round 32px)'])
  return (
    <section className="qz-lab-wrap pb-32" ref={ref}>
      <MotionTag n="6">الشريط بيتفتح من النص وانت داخل عليه</MotionTag>
      <motion.div className="qz-lab-closing" style={reduce ? undefined : { clipPath: clip }}>
        <p className="qz-lab-eyebrow">كل أسبوع</p>
        <h2 className="mx-auto max-w-3xl font-[family-name:var(--font-display)] text-4xl font-black leading-[1.3] text-white sm:text-6xl">
          حكاية جديدة <span className="text-[color:var(--qz-accent)]">بالصورة والصوت.</span>
        </h2>
        <a href="https://www.youtube.com/@AhmedQassimTV" target="_blank" rel="noreferrer" className="qz-lab-btn qz-lab-btn-main mt-8">
          اشترك على يوتيوب
          <ArrowUpLeft className="size-4" aria-hidden="true" />
        </a>
      </motion.div>
    </section>
  )
}

/* شريط صغير تحت يوضح إن دي صفحة تجربة */
function LabNote() {
  const { scrollYProgress } = useScroll()
  const [pct, setPct] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setPct(Math.round(v * 100)))
  return (
    <div className="qz-lab-note" dir="rtl">
      صفحة تجربة · كل قسم عليه رقم حركته · <span className="qz-num">{pct}%</span>
    </div>
  )
}

export default function MotionLab() {
  const searchIndex = useMemo(buildSearchIndex, [])
  return (
    <div className="qz-lab" dir="rtl">
      <NavProto searchIndex={searchIndex} />
      <HeroScreen />
      <Manifesto />
      <div className="space-y-32 sm:space-y-44">
        <StackCards />
        <Latest />
        <StoriesBlock />
      </div>
      <div className="mt-32 sm:mt-44">
        <Closing />
      </div>
      <LabNote />
    </div>
  )
}
