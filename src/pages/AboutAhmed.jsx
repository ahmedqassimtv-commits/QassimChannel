import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpLeft,
  BookOpen,
  Clapperboard,
  History,
  Library,
  Lightbulb,
  Play,
  Scale,
} from 'lucide-react'
import Reveal from '../components/motion/Reveal.jsx'
import { entrySprings } from '../lib/motionTokens.js'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { articles } from '../data/articles.js'
import { assetUrl } from '../utils/assets.js'
import { playGlassTap } from '../utils/glassSound.js'

/* ══ عن أحمد ═══════════════════════════════════════════════════════════
   صفحة أصلية بهوية قاسمز: بورتريه أحمد، حكايته، وجهين للكادر (البروفايلين
   بيبصّوا لبعض)، أقسام الموقع، وفي الآخر صورة الختام بالكاب والنضارة.
   الصور مقصوصة من غير خلفية في public/images/ahmed/about. */

const CHANNEL = 'https://www.youtube.com/@AhmedQassimTV'
const IMG = (name, w) => assetUrl(`/images/ahmed/about/${name}-${w}.webp`)
const srcSet = (name, a, b) => `${IMG(name, a)} ${a}w, ${IMG(name, b)} ${b}w`

const rise = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { ...entrySprings.editorial, delay },
})

const SECTIONS = [
  { to: '/videos', icon: Clapperboard, title: 'الفيديوهات', text: 'أفلام ووثائقيات قصيرة وحلقات القناة.' },
  { to: '/verdict/movies', icon: Scale, title: 'الفِردِكت', text: 'أحكامي على الأفلام والمسلسلات، بصراحة.' },
  { to: '/stories', icon: History, title: 'الحكايات', text: 'معرض لحكايات مصوّرة من زمن وأماكن مختلفة.' },
  { to: '/articles', icon: BookOpen, title: 'المقالات', text: 'كتابة عن الصورة والسينما وما وراءهما.' },
  { to: '/ideas', icon: Lightbulb, title: 'قاع الأفكار', text: 'المسودات والهوامش قبل ما تبقى حلقات.' },
  { to: '/masaha/books', icon: Library, title: 'الكتب', text: 'قراءات غيّرت طريقة شوفي للحاجات.' },
]

function Eyebrow({ children }) {
  return (
    <span className="qz-origin-eyebrow-pill text-xs text-[color:var(--qz-mint)]">
      <span className="size-1.5 rounded-full bg-[color:var(--qz-accent)]" />
      <span>{children}</span>
    </span>
  )
}

function ChannelButton({ label = 'قناتي على يوتيوب' }) {
  return (
    <a
      href={CHANNEL}
      target="_blank"
      rel="noreferrer"
      onClick={() => playGlassTap()}
      className="group inline-flex items-center gap-2 rounded-full bg-[color:var(--qz-mint)] px-6 py-3 text-sm font-bold text-[color:var(--qz-ink)] transition duration-200 hover:bg-white"
    >
      <Play className="size-4 fill-current" aria-hidden="true" />
      <span>{label}</span>
      <ArrowUpLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
    </a>
  )
}

/* ── ١. الواجهة: الاسم + البورتريه ── */
function AboutHero() {
  const reduce = useReducedMotion()
  return (
    <section className="qz-about-hero">
      <div className="relative z-10 flex flex-col justify-center py-4 lg:py-10">
        <motion.div {...rise(0)} className="mb-6">
          <Eyebrow>عن أحمد · وراء قاسمز</Eyebrow>
        </motion.div>
        <motion.h1
          {...rise(0.06)}
          className="font-[family-name:var(--font-display)] text-5xl font-black leading-[1.2] tracking-tight text-white sm:text-7xl"
        >
          أحمد قاسم
        </motion.h1>
        <motion.p
          {...rise(0.12)}
          className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold leading-[1.45] text-[color:var(--qz-accent)] sm:text-3xl"
        >
          بحكي الحكايات بالصورة والصوت.
        </motion.p>
        <motion.p
          {...rise(0.18)}
          className="mt-6 max-w-xl font-[family-name:var(--font-text)] text-base leading-8 text-neutral-300 sm:text-lg"
        >
          أهلاً، أنا أحمد. قاسمز هي المساحة اللي بجمع فيها كل اللي بحبه: الأفلام والوثائقيات،
          المراجعات الصادقة، والمقالات عن الحاجات اللي بتخلّي المشاهدة تجربة متتنسيش.
        </motion.p>
        <motion.div {...rise(0.24)} className="mt-8 flex flex-wrap gap-3">
          <ChannelButton />
          <Link
            to="/videos"
            className="rounded-full border border-white/12 bg-white/[0.04] px-6 py-3 text-sm text-white transition duration-200 hover:bg-white/[0.1]"
          >
            شوف الفيديوهات
          </Link>
        </motion.div>
      </div>

      <motion.figure
        initial={reduce ? false : { opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ ...entrySprings.atmospheric, delay: 0.14 }}
        className="qz-about-stage"
      >
        <span className="qz-about-stage-glow" aria-hidden="true" />
        <span className="qz-about-stage-ring" aria-hidden="true" />
        <img
          src={IMG('front', 1400)}
          srcSet={srcSet('front', 800, 1400)}
          sizes="(min-width: 1024px) 560px, 92vw"
          alt="أحمد قاسم"
          fetchPriority="high"
          className="qz-about-stage-img"
        />
        <figcaption className="qz-about-tag right-4 top-4">
          <span className="size-1.5 animate-pulse rounded-full bg-[color:var(--qz-accent)]" />
          QASSIMZ STUDIO
        </figcaption>
      </motion.figure>
    </section>
  )
}

/* ── ٢. الحكاية ── */
function AboutStory() {
  const stats = [
    { value: videos.length, label: 'فيديو' },
    { value: reviews.length, label: 'مراجعة' },
    { value: articles.length, label: 'مقال' },
  ]
  return (
    <section className="mt-24 grid gap-10 lg:mt-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
      <Reveal>
        <Eyebrow>الحكاية</Eyebrow>
        <h2 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-black leading-[1.35] text-white sm:text-5xl">
          كل حاجة بتبدأ <span className="text-[color:var(--qz-accent)]">بسؤال بصري.</span>
        </h2>
        <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
              <span className="qz-num block font-sans text-2xl font-bold text-white">{s.value}</span>
              <span className="mt-1 block text-xs text-neutral-400">{s.label}</span>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.1} className="space-y-6 font-[family-name:var(--font-text)] text-base leading-9 text-neutral-300 sm:text-lg">
        <p>
          قبل أي حلقة بسأل نفسي: إزاي أحكي الحكاية دي بالصورة قبل الكلام؟ من هنا بتبدأ الفكرة، ومن هنا
          بيتبني كل كادر.
        </p>
        <p>
          بحب السينما لأنها بتعلّمنا نبص على الحاجات بهدوء. عشان كده في{' '}
          <Link to="/verdict/movies" className="qz-about-link">الفِردِكت</Link> مش بكتفي بانطباع
          سريع؛ بحط الإخراج والمونتاج وبناء الشخصيات تحت العدسة، لحد ما أوصل لرأي صادق يعيش.
        </p>
        <p>
          وفي <Link to="/ideas" className="qz-about-link">قاع الأفكار</Link> بسيب المسودات مفتوحة:
          الأفكار قبل ما تكمل، الهوامش، والاقتباسات اللي في يوم من الأيام بتتحوّل لحلقة.
        </p>
      </Reveal>
    </section>
  )
}

/* ── ٣. وجهين للكادر: البروفايلين بيبصّوا لبعض ── */
function AboutTwoSides() {
  const sides = [
    {
      name: 'profile-l',
      side: 'right',
      title: 'قدّام الكاميرا',
      text: 'بحكي، بشرح، وبشارك اللي شفته.',
    },
    {
      name: 'profile-r',
      side: 'left',
      title: 'ورا الكاميرا',
      text: 'بكتب، بصوّر، وبقص لحد ما الحكاية تقف على رجليها.',
    },
  ]
  return (
    <section className="mt-24 lg:mt-32">
      <Reveal className="mb-10 text-center">
        <Eyebrow>وشّين للكادر</Eyebrow>
        <h2 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-black leading-[1.35] text-white sm:text-5xl">
          نفس الحكاية، <span className="text-[color:var(--qz-accent)]">من الناحيتين.</span>
        </h2>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2">
        {sides.map((s, i) => (
          <Reveal key={s.name} delay={i * 0.1} className={`qz-about-side qz-about-side--${s.side}`}>
            <img
              src={IMG(s.name, 900)}
              srcSet={srcSet(s.name, 560, 900)}
              sizes="(min-width: 640px) 46vw, 92vw"
              alt={`أحمد قاسم — ${s.title}`}
              loading="lazy"
              className="qz-about-side-img"
            />
            <span className="qz-about-side-shade" aria-hidden="true" />
            <div className="qz-about-side-cap">
              <span className="block text-[11px] tracking-[0.2em] text-[color:var(--qz-accent)]">
                {i === 0 ? 'ON CAMERA' : 'BEHIND THE CAMERA'}
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-black text-white sm:text-3xl">
                {s.title}
              </h3>
              <p className="mt-1 text-sm leading-7 text-neutral-300">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ── ٤. هتلاقي إيه هنا ── */
function AboutSections() {
  return (
    <section className="mt-24 lg:mt-32">
      <Reveal className="mb-10">
        <Eyebrow>جوّه قاسمز</Eyebrow>
        <h2 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-black leading-[1.35] text-white sm:text-5xl">
          هتلاقي إيه هنا؟
        </h2>
      </Reveal>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s, i) => {
          const Icon = s.icon
          return (
            <Reveal key={s.to} delay={(i % 3) * 0.06}>
              <Link to={s.to} onClick={() => playGlassTap()} className="qz-about-card group">
                <span className="grid size-11 place-items-center rounded-xl border border-[rgb(var(--qz-glow-rgb)/0.22)] bg-[rgb(var(--qz-glow-rgb)/0.08)] text-[color:var(--qz-accent)]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-[family-name:var(--font-display)] text-lg font-bold text-white">
                    {s.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-6 text-neutral-400">{s.text}</span>
                </span>
                <ArrowUpLeft
                  className="size-4 shrink-0 text-[color:var(--qz-accent)] transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

/* ── ٥. الختام: الصورة اللي تحت ── */
function AboutClosing() {
  return (
    <Reveal as="section" className="qz-about-closing">
      <span className="qz-about-stage-glow" aria-hidden="true" />
      <div className="relative z-10 px-6 pt-14 text-center sm:pt-16">
        <Eyebrow>يلا نبدأ</Eyebrow>
        <h2 className="mx-auto mt-5 max-w-2xl font-[family-name:var(--font-display)] text-4xl font-black leading-[1.3] text-white sm:text-6xl">
          كل كادر وراه <span className="text-[color:var(--qz-accent)]">حكاية.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base leading-8 text-neutral-300">
          تعالى شوفها معايا، حلقة بحلقة.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ChannelButton label="اشترك في القناة" />
          <Link
            to="/"
            className="rounded-full border border-white/12 bg-white/[0.04] px-6 py-3 text-sm text-white transition duration-200 hover:bg-white/[0.1]"
          >
            ارجع للرئيسية
          </Link>
        </div>
      </div>
      <img
        src={IMG('cap', 1400)}
        srcSet={srcSet('cap', 800, 1400)}
        sizes="(min-width: 1024px) 620px, 92vw"
        alt="أحمد قاسم بالكاب والنضارة"
        loading="lazy"
        className="qz-about-closing-img"
      />
    </Reveal>
  )
}

export default function AboutAhmed() {
  return (
    <div className="qz-about">
      <AboutHero />
      <AboutStory />
      <AboutTwoSides />
      <AboutSections />
      <AboutClosing />
    </div>
  )
}
