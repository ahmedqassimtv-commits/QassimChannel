import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HeroLogo from '../../components/v3/HeroLogo.jsx'
import HorizontalGallery from '../../components/motion3/HorizontalGallery.jsx'
import Marquee from '../../components/motion3/Marquee.jsx'
import WipeText from '../../components/motion3/WipeText.jsx'
import SlotText from '../../components/motion3/SlotText.jsx'
import { CutButton, Heading, SmartLink } from '../../components/v3/Bits.jsx'
import { useCinema } from '../../components/qz/CinemaPlayer.jsx'
import { revealCuts } from '../../engine/Reveal.js'
import { videos } from '../../data/videos.js'
import { reviews } from '../../data/reviews.js'
import { articles } from '../../data/articles.js'
import { stories } from '../../data/stories.js'

/* ══ الرئيسية الجديدة ═════════════════════════════════════════════════════
   ١. الهيرو: اللوجو (قطع بتتفرّق وتتجمع في كارت).
   ٢. جملة القناة بالمسحة سطر سطر.
   ٣. أربع مساحات في معرض أفقي متثبّت.
   ٤. «آخر اللي نزل» بتبويبات.
   ٥. شريط ماشي بسرعة السكرول.
   ٦. أرشيف الحكايات.
   ٧. الختام: كارت بيتفتح من القطعة المايلة للشاشة. */

const yt = (id, q = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`

const MANIFESTO =
  'قاسمز مساحة للي بيحب الصورة: كل حلقة بتبدأ بسؤال بصري، وكل مراجعة بتتكتب بعد ما الكادر يتشرّح، وكل حكاية بتتحكي بإيقاع يحترم عينك ووقتك.'

function Spaces() {
  const cards = [
    { n: '01', title: 'الفيديوهات', text: 'أفلام ووثائقيات قصيرة وحلقات القناة، بإيقاع هادي ومعالجة بصرية متأنية.', count: `${videos.length} فيديو`, to: '/videos', image: videos[1] ? yt(videos[1].youtubeId, 'maxresdefault') : undefined },
    { n: '02', title: 'الفِردِكت', text: 'تشريح الإخراج والمونتاج وبناء الشخصيات قبل الحُكم النهائي على الفيلم أو المسلسل.', count: `${reviews.length} مراجعة`, to: '/verdict/movies', image: reviews[0] ? yt(reviews[0].youtubeId, 'maxresdefault') : undefined },
    { n: '03', title: 'الحكايات', text: 'معرض لصور من زمن تاني، كل صورة وراها مدينة وناس ولحظة.', count: `${stories.length} حكاية`, to: '/stories', image: stories[0]?.image },
    { n: '04', title: 'المقالات', text: 'كتابة عن الصورة والسينما والأرشيف، للي بيحب يقرا قبل ما يشوف.', count: `${articles.length} مقال`, to: '/articles', image: articles[0]?.cover },
  ]
  return (
    <HorizontalGallery
      className="qz3-spaces"
      data-gl-bg="movies"
      data-section-theme="dark"
      head={
        <div className="qz3-wrap">
          <Heading eyebrow="جوّه قاسمز" title="أربع مساحات، حكاية واحدة." />
        </div>
      }
    >
      {cards.map((c) => (
        <SmartLink key={c.n} to={c.to} className="qz3-space qz-cut">
          <span className="qz3-space-media">
            {c.image && <img data-parallax src={c.image} alt="" loading="lazy" decoding="async" />}
          </span>
          <span className="qz3-space-body">
            <span className="qz3-space-n">{c.n}</span>
            <span className="qz3-space-title">
              <SlotText>{c.title}</SlotText>
            </span>
            <span className="qz3-space-text">{c.text}</span>
            <span className="qz3-space-count">{c.count}</span>
          </span>
        </SmartLink>
      ))}
    </HorizontalGallery>
  )
}

const TABS = [
  { id: 'videos', label: 'فيديوهات' },
  { id: 'reviews', label: 'أحكام' },
  { id: 'articles', label: 'مقالات' },
]

function Latest() {
  const [tab, setTab] = useState('videos')
  const cinema = useCinema()
  const gridRef = useRef(null)
  const tabsRef = useRef(null)
  const markerRef = useRef(null)
  const items = useMemo(() => {
    if (tab === 'reviews')
      return reviews.slice(0, 3).map((r) => ({ id: r.id, to: r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies', image: yt(r.youtubeId), kicker: `${r.mediaType} · ${r.year}`, title: r.titleAr || r.title, meta: `★ ${r.rating}/10` }))
    if (tab === 'articles')
      return articles.slice(0, 3).map((a) => ({ id: a.slug, to: `/articles/${a.slug}`, image: a.cover, kicker: a.category, title: a.title, meta: a.date }))
    return videos.slice(0, 3).map((v) => ({ id: v.id, video: v, image: yt(v.youtubeId), kicker: v.category, title: v.title, meta: v.date }))
  }, [tab])

  // القطعة المايلة تحت التبويب النشط
  useEffect(() => {
    const el = tabsRef.current?.querySelector('[aria-selected="true"]')
    if (!el) return
    const pr = tabsRef.current.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    gsap.to(markerRef.current, { x: r.left - pr.left, width: r.width, duration: 0.55, ease: 'power4.inOut' })
  }, [tab])

  // الكروت الجديدة بتدخل بقطعة مايلة ورا بعض
  useEffect(() => {
    const cards = gridRef.current.querySelectorAll('.qz3-card3')
    gsap.fromTo(
      cards,
      { clipPath: 'polygon(0% 100%, 100% 88%, 100% 100%, 0% 100%)', y: 30 },
      { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08, clearProps: 'clipPath,transform' },
    )
  }, [tab])

  return (
    <section className="qz3-latest qz3-wrap" data-gl-bg="series" data-section-theme="dark">
      <Heading eyebrow="الأحدث" title="آخر اللي نزل." />
      <div ref={tabsRef} className="qz3-tabs" role="tablist" aria-label="نوع المحتوى">
        <span ref={markerRef} className="qz3-tabs-marker qz-cut" aria-hidden="true" />
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            <SlotText>{t.label}</SlotText>
          </button>
        ))}
      </div>
      <div ref={gridRef} className="qz3-grid3">
        {items.map((it) => {
          const inner = (
            <>
              <span className="qz3-card3-media">
                <img src={it.image} alt="" loading="lazy" decoding="async" />
                {it.video && <span className="qz3-play" aria-hidden="true">▶</span>}
              </span>
              <span className="qz3-card3-kicker">{it.kicker}</span>
              <span className="qz3-card3-title">{it.title}</span>
              <span className="qz3-card3-meta">{it.meta}</span>
            </>
          )
          return it.video ? (
            <button key={it.id} type="button" className="qz3-card3" onClick={() => cinema.open(it.video)}>
              {inner}
            </button>
          ) : (
            <SmartLink key={it.id} to={it.to} className="qz3-card3">
              {inner}
            </SmartLink>
          )
        })}
      </div>
    </section>
  )
}

function Stories() {
  return (
    <section className="qz3-stories" data-gl-bg="stories" data-section-theme="dark">
      <div className="qz3-wrap">
        <Heading eyebrow="أرشيف الحكايات" title="اسحب، واتفرّج على زمن تاني." to="/stories" />
      </div>
      <div className="qz3-strip" tabIndex={0} aria-label="الحكايات">
        {stories.map((s) => (
          <SmartLink key={s.id} to="/stories" className="qz3-story qz-cut" data-reveal>
            <img src={s.image} alt="" loading="lazy" decoding="async" />
            <span className="qz3-story-year">{s.year}</span>
            <span className="qz3-story-title">{s.title}</span>
            <span className="qz3-story-loc">{s.location}</span>
          </SmartLink>
        ))}
      </div>
    </section>
  )
}

function Closing() {
  const ref = useRef(null)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const el = ref.current.querySelector('.qz3-closing-card')
    const tw = gsap.fromTo(
      el,
      { clipPath: 'polygon(22% 18%, 78% 18%, 78% 70%, 70% 82%, 22% 82%, 22% 30%)' },
      {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 92%, 96% 100%, 0% 100%, 0% 8%)',
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center center', scrub: true },
      },
    )
    return () => {
      tw.scrollTrigger?.kill()
      tw.kill()
    }
  }, [])
  return (
    <section ref={ref} className="qz3-closing qz3-wrap" data-gl-bg="home" data-section-theme="dark">
      <div className="qz3-closing-card">
        <p className="qz3-eyebrow">كل أسبوع</p>
        <WipeText as="h2" className="qz3-title qz3-closing-title">
          حكاية جديدة بالصورة والصوت.
        </WipeText>
        <CutButton to="https://www.youtube.com/@AhmedQassimTV">اشترك على يوتيوب</CutButton>
      </div>
    </section>
  )
}

export default function V3Home() {
  const rootRef = useRef(null)
  useEffect(() => {
    const off = revealCuts(rootRef.current)
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => {
      window.clearTimeout(id)
      off()
    }
  }, [])
  return (
    <div ref={rootRef}>
      <HeroLogo />
      <section className="qz3-manifesto qz3-wrap" data-gl-bg="home" data-section-theme="dark">
        <p className="qz3-eyebrow">قاسمز</p>
        <WipeText className="qz3-manifesto-text">{MANIFESTO}</WipeText>
      </section>
      <Spaces />
      <Latest />
      <Marquee text="حكاية جديدة كل أسبوع · بالصورة والصوت · " className="qz3-band" />
      <Stories />
      <Closing />
    </div>
  )
}
