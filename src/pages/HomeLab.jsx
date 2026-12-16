import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { ArrowUpLeft, Play, Star } from 'lucide-react'
import { useCinema } from '../components/qz/CinemaPlayer.jsx'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { articles } from '../data/articles.js'
import { stories } from '../data/stories.js'
import { playGlassTap } from '../utils/glassSound.js'

/* ══ الرئيسية الجديدة (وضع التجربة) ══════════════════════════════════════
   ١. الشاشة: شرايط سينما سودا بتتفتح، الخلفية بتقرّب بهدوء وبتتحرك مع الماوس،
      والعنوان بيطلع كلمة كلمة من ضباب. بالسكرول الشاشة بتصغر لكارت والشرايط بتقفل.
   ٢. شريط الحلقات: بيمشي بالعرض وانت نازل (زي بكرة فيلم)، والكروت بتلف 3D وهي
      بتعدّي النص، وتحت شريط تقدّم بخروم زي الفيلم.
   ٣. الفِردِكت: قايمة عناوين كبيرة؛ الماوس على عنوان = البوستر بتاعه بيطير ورا
      المؤشر وبيميل مع سرعته، والتقييمات بتعدّ لحد رقمها.
   ٤. الحكايات: صور قديمة متكوّمة بتتفرد زي ورق الكوتشينة مع السكرول.
   ٥. المقالات: صفحة جرنال، العناوين بتطلع سطر سطر والصور بتتفتح بمسحة.
   ٦. الختام: شريط كلام عملاق بيسرّع ويميل مع سرعة السكرول، وزرار اشتراك بيتشد للماوس.
   كله framer-motion و CSS: شغال على كل المتصفحات. */

const EASE = [0.16, 1, 0.3, 1]
const yt = (id, q = 'maxresdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`
const ytFallback = (e) => {
  const img = e.currentTarget
  if (img.naturalWidth > 120 || img.dataset.fallback) return
  img.dataset.fallback = '1'
  img.src = img.src.replace('maxresdefault', 'hqdefault')
  img.style.scale = '1.34'
}
const poster = (r, w = 520, h = 700) =>
  r.imageId ? `https://images.unsplash.com/photo-${r.imageId}?w=${w}&h=${h}&fit=crop&q=75&auto=format` : yt(r.youtubeId, 'hqdefault')
const CHANNEL = 'https://www.youtube.com/@AhmedQassimTV'

/* كلام بيطلع كلمة كلمة من ضباب وتحت قناع */
function Words({ text, delay = 0, className = '', stagger = 0.07, inView = false }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '-10% 0px' })
  const reduce = useReducedMotion()
  const go = inView ? seen : true
  return (
    <span ref={ref} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="hl-word-mask">
          <motion.span
            className="hl-word"
            initial={reduce ? false : { y: '105%', filter: 'blur(10px)', opacity: 0 }}
            animate={go ? { y: '0%', filter: 'blur(0px)', opacity: 1 } : undefined}
            transition={{ duration: 1.05, delay: delay + i * stagger, ease: EASE }}
          >
            {w}
          </motion.span>{' '}
        </span>
      ))}
    </span>
  )
}

/* عنوان قسم موحّد برقم */
function Head({ n, eyebrow, title, to, label = 'عرض الكل' }) {
  return (
    <div className="hl-head">
      <div>
        <p className="hl-eyebrow">
          <span className="hl-num">{n}</span>
          {eyebrow}
        </p>
        <h2 className="hl-title">
          <Words text={title} inView stagger={0.06} />
        </h2>
      </div>
      {to && (
        <Link to={to} className="hl-more" onClick={() => playGlassTap()}>
          {label}
          <ArrowUpLeft aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

/* ── ١. الشاشة ── */
function Screen() {
  const featured = videos[0]
  const cinema = useCinema()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 32, restDelta: 0.0005 })
  const inset = useTransform(p, [0, 0.7], ['0% 0% 0% 0% round 0px', '6% 7% 10% 7% round 36px'])
  const bars = useTransform(p, [0, 0.6], ['9vh', '16vh'])
  const textY = useTransform(p, [0, 0.6], ['0vh', '-12vh'])
  const textO = useTransform(p, [0, 0.45], [1, 0])
  const imgScale = useTransform(p, [0, 1], [1.08, 1.22])

  // الخلفية بتتحرك عكس الماوس بنعومة (عمق)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const imgX = useTransform(sx, (v) => `${v * -18}px`)
  const imgY = useTransform(sy, (v) => `${v * -12}px`)
  const onMove = (e) => {
    if (reduce) return
    mx.set(e.clientX / window.innerWidth - 0.5)
    my.set(e.clientY / window.innerHeight - 0.5)
  }

  return (
    <section ref={ref} className="hl-screen-track" onPointerMove={onMove}>
      <div className="hl-screen-sticky">
        <motion.div className="hl-screen" style={reduce ? undefined : { clipPath: inset }}>
          <motion.div className="hl-screen-media" style={reduce ? undefined : { scale: imgScale, x: imgX, y: imgY }}>
            <motion.img
              src={yt(featured.youtubeId)}
              onLoad={ytFallback}
              alt=""
              initial={reduce ? false : { scale: 1.18, filter: 'blur(14px) brightness(0.4)' }}
              animate={{ scale: 1, filter: 'blur(0px) brightness(1)' }}
              transition={{ duration: 2.2, ease: EASE }}
            />
          </motion.div>
          <span className="hl-screen-shade" aria-hidden="true" />
          <span className="hl-grain" aria-hidden="true" />

          {/* شرايط السينما: مقفولة عالآخر وبتتفتح */}
          <motion.span
            className="hl-bar hl-bar-top"
            initial={reduce ? false : { height: '50.5vh' }}
            animate={{ height: '9vh' }}
            transition={{ duration: 1.5, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}
            style={reduce ? undefined : { height: bars }}
          />
          <motion.span
            className="hl-bar hl-bar-bottom"
            initial={reduce ? false : { height: '50.5vh' }}
            animate={{ height: '9vh' }}
            transition={{ duration: 1.5, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}
            style={reduce ? undefined : { height: bars }}
          />

          <motion.div className="hl-screen-text" style={reduce ? undefined : { y: textY, opacity: textO }}>
            <motion.p
              className="hl-kicker"
              initial={reduce ? false : { opacity: 0, letterSpacing: '0.6em' }}
              animate={{ opacity: 1, letterSpacing: '0.28em' }}
              transition={{ duration: 1.6, delay: 1.1, ease: EASE }}
            >
              QASSIMZ · قاسمز
            </motion.p>
            <h1 className="hl-h1">
              <Words text="مساحة للصورة،" delay={1.2} />
              <br />
              <Words text="والحكاية التي وراءها." delay={1.45} className="hl-accent" />
            </h1>
            <motion.div
              className="hl-screen-cta"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 2, ease: EASE }}
            >
              <button type="button" className="hl-play" onClick={() => cinema?.open?.(featured)}>
                <span className="hl-play-ring">
                  <Play aria-hidden="true" />
                </span>
                <span>
                  <small>يُعرض الآن · {featured.category}</small>
                  <b>{featured.title}</b>
                </span>
              </button>
              <Link to="/videos" className="hl-ghost-btn">
                كل الحلقات
                <ArrowUpLeft aria-hidden="true" />
              </Link>
            </motion.div>
          </motion.div>

          <motion.span
            className="hl-scroll-cue"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.6, duration: 1 }}
          >
            <i />
          </motion.span>
        </motion.div>
      </div>
    </section>
  )
}

/* ── ٢. شريط الحلقات: سكرول بالعرض ── */
function Reel() {
  const ref = useRef(null)
  const trackRef = useRef(null)
  const reduce = useReducedMotion()
  const items = useMemo(
    () => [
      ...videos.map((v) => ({ id: v.id, kind: v.type === 'short' ? 'شورت' : 'حلقة', title: v.title, sub: v.summary, img: yt(v.youtubeId), video: v })),
      ...reviews.slice(0, 4).map((r) => ({ id: r.id, kind: `حُكم · ${r.rating}`, title: r.titleAr || r.title, sub: r.verdict ?? r.description ?? '', img: yt(r.youtubeId), to: `/verdict/${r.mediaType === 'مسلسل' ? 'series' : 'movies'}?review=${r.id}` })),
    ],
    [],
  )
  const [span, setSpan] = useState(0)
  useEffect(() => {
    const measure = () => {
      const t = trackRef.current
      if (t) setSpan(Math.max(0, t.scrollWidth - window.innerWidth))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.0005 })
  // RTL: الشريط بيمشي لليمين عشان يكشف اللي على الشمال
  const x = useTransform(p, [0, 1], [0, span])
  const cinema = useCinema()

  return (
    <section ref={ref} className="hl-reel-track" style={{ height: reduce ? 'auto' : `calc(100vh + ${span}px)` }}>
      <div className={reduce ? '' : 'hl-reel-sticky'}>
        <div className="hl-wrap">
          <Head n="01" eyebrow="على الشاشة" title="شريط الحلقات." to="/videos" />
        </div>
        <motion.div ref={trackRef} className="hl-reel" style={reduce ? undefined : { x }}>
          {items.map((it, i) => (
            <ReelCard key={it.id} item={it} index={i} x={x} onPlay={() => cinema?.open?.(it.video)} />
          ))}
        </motion.div>
        <div className="hl-wrap">
          <div className="hl-film" aria-hidden="true">
            <motion.span className="hl-film-fill" style={{ scaleX: p }} />
            <span className="hl-film-holes" />
          </div>
        </div>
      </div>
    </section>
  )
}
const CARD = 380
function ReelCard({ item, index, x, onPlay }) {
  const reduce = useReducedMotion()
  // مكان الكارت من نص الشاشة: بيلف ويصغر وهو بعيد، ومفرود في النص
  const offset = useTransform(x, (v) => {
    const center = typeof window !== 'undefined' ? window.innerWidth / 2 : 600
    const cardCenter = window.innerWidth - 40 - (index * (CARD + 28) + CARD / 2) + v
    return (cardCenter - center) / (window.innerWidth / 2)
  })
  const rotateY = useTransform(offset, [-1.4, 0, 1.4], [-28, 0, 28])
  const scale = useTransform(offset, [-1.4, 0, 1.4], [0.86, 1, 0.86])
  const bright = useTransform(offset, [-1.4, 0, 1.4], ['brightness(0.55)', 'brightness(1)', 'brightness(0.55)'])
  const Wrap = item.to ? Link : 'button'
  const props = item.to ? { to: item.to } : { type: 'button', onClick: onPlay }
  return (
    <motion.div className="hl-reel-card" style={reduce ? undefined : { rotateY, scale, filter: bright }}>
      <Wrap className="hl-reel-link" {...props}>
        <span className="hl-reel-media">
          <img src={item.img} onLoad={ytFallback} alt="" loading="lazy" />
          <span className="hl-reel-play">
            <Play aria-hidden="true" />
          </span>
        </span>
        <span className="hl-reel-meta">
          <small>{item.kind}</small>
          <b>{item.title}</b>
          <span>{item.sub}</span>
        </span>
      </Wrap>
    </motion.div>
  )
}

/* ── ٣. الفِردِكت: البوستر بيطير ورا الماوس ── */
function Verdict() {
  const list = reviews.slice(0, 6)
  const reduce = useReducedMotion()
  const boxRef = useRef(null)
  const [hot, setHot] = useState(-1)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 220, damping: 22, mass: 0.6 })
  const sy = useSpring(py, { stiffness: 220, damping: 22, mass: 0.6 })
  const vx = useVelocity(sx)
  const rot = useTransform(vx, [-1600, 0, 1600], [-14, 0, 14], { clamp: true })
  const rotS = useSpring(rot, { stiffness: 300, damping: 30 })

  const onMove = (e) => {
    const r = boxRef.current?.getBoundingClientRect()
    if (!r) return
    px.set(e.clientX - r.left)
    py.set(e.clientY - r.top)
  }

  return (
    <section className="hl-wrap">
      <Head n="02" eyebrow="الفِردِكت" title="أحكام بتعيش." to="/verdict/movies" label="كل الأحكام" />
      <div ref={boxRef} className="hl-verdict" onPointerMove={onMove} onPointerLeave={() => setHot(-1)}>
        {list.map((r, i) => (
          <VerdictRow key={r.id} r={r} i={i} onEnter={() => setHot(i)} active={hot === i} />
        ))}
        {!reduce && (
          <motion.div
            className="hl-float"
            style={{ x: sx, y: sy, rotate: rotS }}
            animate={{ scale: hot >= 0 ? 1 : 0.4, opacity: hot >= 0 ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            aria-hidden="true"
          >
            {list.map((r, i) => (
              <img
                key={r.id}
                src={poster(r)}
                alt=""
                loading="lazy"
                style={{ opacity: hot === i ? 1 : 0, transform: hot === i ? 'scale(1)' : 'scale(1.12)' }}
              />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  )
}
function VerdictRow({ r, i, onEnter, active }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '-12% 0px' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return undefined
    let raf = 0
    const t0 = performance.now() + i * 90
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 1100))
      setN(r.rating * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, r.rating, i])
  return (
    <Link
      ref={ref}
      to={`/verdict/${r.mediaType === 'مسلسل' ? 'series' : 'movies'}?review=${r.id}`}
      className="hl-vrow"
      data-active={active ? 'true' : undefined}
      onPointerEnter={onEnter}
      onFocus={onEnter}
    >
      <motion.span
        className="hl-vline"
        initial={{ scaleX: 0 }}
        animate={seen ? { scaleX: 1 } : undefined}
        transition={{ duration: 1.1, delay: i * 0.08, ease: EASE }}
      />
      <span className="hl-vidx qz-num">{String(i + 1).padStart(2, '0')}</span>
      <span className="hl-vtitle">
        <span className="hl-word-mask">
          <motion.span
            className="hl-word"
            initial={{ y: '105%' }}
            animate={seen ? { y: '0%' } : undefined}
            transition={{ duration: 1, delay: 0.1 + i * 0.08, ease: EASE }}
          >
            {r.titleAr || r.title}
          </motion.span>
        </span>
        <small>
          {r.title} · {r.mediaType} · {r.year}
        </small>
      </span>
      <span className="hl-vrate">
        <Star aria-hidden="true" />
        <b className="qz-num">{n.toFixed(1)}</b>
      </span>
      <img className="hl-vthumb" src={poster(r, 160, 220)} alt="" loading="lazy" />
    </Link>
  )
}

/* ── ٤. الحكايات: ورق كوتشينة بيتفرد ── */
function StoriesFan() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 })
  const list = stories.slice(0, 4)
  const angles = [-14, -5, 5, 14]
  const shifts = [-1.5, -0.5, 0.5, 1.5]
  return (
    <section className="hl-wrap" ref={ref}>
      <Head n="03" eyebrow="أرشيف الحكايات" title="صور من زمن تاني." to="/stories" label="ادخل المعرض" />
      <div className="hl-fan">
        {list.map((s, i) => (
          <FanCard key={s.id} s={s} p={p} angle={angles[i]} shift={shifts[i]} i={i} />
        ))}
      </div>
    </section>
  )
}
function FanCard({ s, p, angle, shift, i }) {
  const reduce = useReducedMotion()
  const rotate = useTransform(p, [0, 1], [angle * 0.15 + (i - 1.5) * 2, angle])
  const x = useTransform(p, [0, 1], ['0%', `${shift * 62}%`])
  const y = useTransform(p, [0, 1], [`${(i % 2 ? -6 : 6)}%`, `${Math.abs(shift) * 7}%`])
  return (
    <motion.div className="hl-fan-card" style={reduce ? { rotate: angle } : { rotate, x, y, zIndex: 10 - Math.abs(Math.round(shift * 2)) }}>
      <Link to="/stories" className="hl-fan-link">
        <span className="hl-fan-img">
          <img src={s.image} alt="" loading="lazy" />
        </span>
        <span className="hl-fan-cap">
          <small className="qz-num">{s.year}</small>
          <b>{s.title}</b>
          <span>{s.location}</span>
        </span>
      </Link>
    </motion.div>
  )
}

/* ── ٥. المقالات: صفحة جرنال ── */
function Paper() {
  const [lead, ...rest] = articles.slice(0, 4)
  return (
    <section className="hl-wrap">
      <Head n="04" eyebrow="دفتر الملاحظات" title="من المقالات." to="/articles" label="كل المقالات" />
      <div className="hl-paper">
        {lead && <PaperItem a={lead} lead />}
        <div className="hl-paper-side">
          {rest.map((a, i) => (
            <PaperItem key={a.slug} a={a} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
function PaperItem({ a, lead = false, i = 0 }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '-10% 0px' })
  return (
    <Link ref={ref} to={`/articles/${a.slug}`} className={`hl-pitem ${lead ? 'hl-pitem-lead' : ''}`}>
      <motion.span
        className="hl-pimg"
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={seen ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ duration: 1.2, delay: i * 0.12, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.img
          src={a.cover}
          alt=""
          loading="lazy"
          initial={{ scale: 1.25 }}
          animate={seen ? { scale: 1 } : undefined}
          transition={{ duration: 1.6, delay: i * 0.12, ease: EASE }}
        />
      </motion.span>
      <span className="hl-pmeta">
        {a.category} · {a.date}
      </span>
      <span className="hl-ptitle">
        <Words text={a.title} inView stagger={0.03} />
      </span>
      {lead && <span className="hl-pexcerpt">{a.excerpt}</span>}
    </Link>
  )
}

/* ── ٦. الختام: كلام عملاق بيميل مع السرعة + زرار مغناطيس ── */
function Finale() {
  const reduce = useReducedMotion()
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useVelocity(scrollY)
  const smooth = useSpring(vel, { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [-1500, 0, 1500], [-4, 0, 4], { clamp: false })
  const skew = useTransform(smooth, [-2000, 0, 2000], [8, 0, -8], { clamp: true })
  const dir = useRef(1)
  useAnimationFrame((_, delta) => {
    if (reduce) return
    let move = dir.current * 3 * (delta / 1000)
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    move += dir.current * move * Math.abs(f)
    base.set((((base.get() + move) % 50) + 50) % 50)
  })
  const x = useTransform(base, (v) => `-${v}%`)

  const btnRef = useRef(null)
  const bx = useSpring(0, { stiffness: 200, damping: 14 })
  const by = useSpring(0, { stiffness: 200, damping: 14 })
  const onMove = (e) => {
    const r = btnRef.current?.getBoundingClientRect()
    if (!r) return
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy)
    if (d < 200) {
      bx.set(dx * 0.35)
      by.set(dy * 0.35)
    } else {
      bx.set(0)
      by.set(0)
    }
  }

  const line = 'كل أسبوع حكاية جديدة · اشترك في القناة · '
  return (
    <section className="hl-finale" onPointerMove={onMove} onPointerLeave={() => (bx.set(0), by.set(0))}>
      <div className="hl-marquee" aria-hidden="true">
        <motion.div className="hl-marquee-row" style={reduce ? undefined : { x, skewX: skew }}>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>{line}</span>
          ))}
        </motion.div>
      </div>
      <motion.a
        ref={btnRef}
        href={CHANNEL}
        target="_blank"
        rel="noreferrer"
        className="hl-magnet"
        style={reduce ? undefined : { x: bx, y: by }}
        onClick={() => playGlassTap()}
      >
        <span>اشترك على يوتيوب</span>
        <ArrowUpLeft aria-hidden="true" />
      </motion.a>
    </section>
  )
}

export default function HomeLab() {
  return (
    <div className="hl" dir="rtl">
      <Screen />
      <div className="hl-flow">
        <Reel />
        <Verdict />
        <StoriesFan />
        <Paper />
      </div>
      <Finale />
    </div>
  )
}
