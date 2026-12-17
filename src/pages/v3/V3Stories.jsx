import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { stories } from '../../data/stories.js'
import WipeText from '../../components/motion3/WipeText.jsx'
import SlotText from '../../components/motion3/SlotText.jsx'
import Marquee from '../../components/motion3/Marquee.jsx'
import HorizontalGallery from '../../components/motion3/HorizontalGallery.jsx'
import { CutButton, Heading } from '../../components/v3/Bits.jsx'
import { revealCuts } from '../../engine/Reveal.js'
import { getLenis } from '../../engine/SmoothScroll.js'

/* ══ الحكايات (الجديدة) ═══════════════════════════════════════════════════
   نفس الكلام ونفس الأرشيف:
   ١. افتتاحية: «حكاياتٌ حقيقية على ورق الزمن» بالمسحة + الأرقام.
   ٢. «ذاكرةٌ حيّة، تُحفظ بالضوء وتُروى».
   ٣. الحكايات في معرض أفقي متثبّت (سنة ضخمة + صورة بعمق)، أي كارت بيفتح
      القارئ بدايرة من مكانه.
   ٤. «الأرشيف مشروحاً»: تلات عدسات بتتفتح.
   ٥. شريط المدن بسرعة السكرول، والخاتمة. */

const years = stories.map((s) => Number(s.year)).filter(Boolean)
const SPAN = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : ''

const LENSES = [
  { title: 'ذاكرة المكان', more: 'المدن بتتغير، لكن الصورة بتحفظ إيقاعها: شارع قبل الزحمة، رصيف ميناء، ومقهى ماكانش لسه عرف السرعة.' },
  { title: 'مخطوطة الزمن', more: 'كل حكاية هنا صورة ونص ميداني معاها، يتقروا مع بعض بتأنٍّ، زي البطاقات اللي جنب اللوحات في المتاحف.' },
  { title: 'حكايات حيّة', more: 'لحظة واحدة بتلقطها العدسة، وبعد عقود بتبقى شهادة حيّة — من ضباب الشتا لأشرعة الفلوكة في النيل.' },
]

function Reader({ index, origin, onClose, onMove }) {
  const ref = useRef(null)
  const s = stories[index]
  useEffect(() => {
    const el = ref.current
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const m = { r: 0 }
    const set = () => (el.style.clipPath = `circle(${m.r}% at ${origin.x}% ${origin.y}%)`)
    getLenis()?.stop()
    document.documentElement.classList.add('qz3-menu-open')
    const tw = gsap.to(m, { r: 150, duration: reduce ? 0 : 0.85, ease: 'power4.inOut', onUpdate: set })
    set()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onMove(1)
      if (e.key === 'ArrowRight') onMove(-1)
    }
    window.addEventListener('keydown', onKey)
    el.querySelector('.qz3-reader-close')?.focus({ preventScroll: true })
    return () => {
      tw.kill()
      window.removeEventListener('keydown', onKey)
      getLenis()?.start()
      document.documentElement.classList.remove('qz3-menu-open')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // تبديل الحكاية: الكلام بيتمسح ويرجع
  useEffect(() => {
    const items = ref.current.querySelectorAll('.qz3-reader-anim')
    gsap.fromTo(items, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05 })
  }, [index])
  return (
    <div ref={ref} className="qz3-reader" role="dialog" aria-modal="true" aria-label={s.title}>
      <div className="qz3-reader-media qz-cut">
        <img key={s.id} src={s.image} alt="" />
        <span className="qz3-reader-year">{s.year}</span>
      </div>
      <div className="qz3-reader-text">
        <button type="button" className="qz3-reader-close qz-cut" onClick={onClose}>
          <SlotText>إغلاق</SlotText>
        </button>
        <p className="qz3-eyebrow qz3-reader-anim">
          {s.era} · {s.location}
        </p>
        <h2 className="qz3-title qz3-reader-title qz3-reader-anim">{s.title}</h2>
        <p className="qz3-reader-caption qz3-reader-anim">{s.caption}</p>
        <p className="qz3-reader-body qz3-reader-anim">{s.story}</p>
        {s.continued && <p className="qz3-reader-body qz3-reader-anim">{s.continued}</p>}
        {s.note && <p className="qz3-reader-note qz3-reader-anim">{s.note}</p>}
        <div className="qz3-reader-nav">
          <CutButton variant="ghost" onClick={() => onMove(-1)}>
            الحكاية السابقة
          </CutButton>
          <CutButton onClick={() => onMove(1)}>الحكاية التالية</CutButton>
        </div>
      </div>
    </div>
  )
}

export default function V3Stories() {
  const rootRef = useRef(null)
  const [reader, setReader] = useState(null) // { index, origin }
  const [lens, setLens] = useState(-1)

  useEffect(() => revealCuts(rootRef.current), [])

  const openStory = (i, e) => {
    const r = e.currentTarget.getBoundingClientRect()
    setReader({
      index: i,
      origin: { x: ((r.left + r.width / 2) / window.innerWidth) * 100, y: ((r.top + r.height / 2) / window.innerHeight) * 100 },
    })
  }
  const move = (d) => setReader((r) => ({ ...r, index: (r.index + d + stories.length) % stories.length }))

  return (
    <div ref={rootRef} className="qz3-stories-page">
      <section className="qz3-page-head qz3-wrap" data-gl-bg="stories" data-section-theme="dark">
        <p className="qz3-eyebrow">أرشيف الحكايات</p>
        <WipeText as="h1" className="qz3-title qz3-page-title qz3-stories-title" scroll={false} delay={0.2}>
          حكاياتٌ حقيقية على ورق الزمن
        </WipeText>
        <p className="qz3-stats">
          <span>الحكايات: {stories.length}</span>
          <span>الحقبة: {SPAN}</span>
        </p>
        <CutButton
          onClick={() => {
            const el = document.querySelector('.qz3-stories-gal')
            const lenis = getLenis()
            if (lenis) lenis.scrollTo(el)
            else el?.scrollIntoView({ behavior: 'smooth' })
          }}
        >
          ادخل الأرشيف
        </CutButton>
      </section>

      <section className="qz3-statement qz3-wrap" data-gl-bg="stories" data-section-theme="dark">
        <WipeText as="h2" className="qz3-title">
          ذاكرةٌ حيّة، تُحفظ بالضوء وتُروى
        </WipeText>
        <WipeText className="qz3-page-lead">
          أرشيف قاسمز بيجمع صور نادرة من مدن عربية، وكل صورة معاها حكايتها الميدانية — من الثلاثينيات للسبعينيات.
        </WipeText>
      </section>

      <HorizontalGallery
        className="qz3-stories-gal"
        data-gl-bg="home"
        data-section-theme="dark"
        head={
          <div className="qz3-wrap">
            <Heading eyebrow="اقرأ الحكايات" title="صورة واحدة، حكايات لا تنتهي" />
          </div>
        }
      >
        {stories.map((s, i) => (
          <button key={s.id} type="button" className="qz3-tale qz-cut" onClick={(e) => openStory(i, e)}>
            <span className="qz3-tale-media">
              <img data-parallax src={s.image} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="qz3-tale-year">{s.year}</span>
            <span className="qz3-tale-body">
              <span className="qz3-tale-city">{s.city}</span>
              <span className="qz3-tale-title">
                <SlotText>{s.title}</SlotText>
              </span>
              <span className="qz3-tale-cap">{s.caption}</span>
            </span>
          </button>
        ))}
      </HorizontalGallery>

      <section className="qz3-lenses qz3-wrap" data-gl-bg="series" data-section-theme="dark">
        <Heading eyebrow="مدخل إلى الأرشيف" title="ثلاث عدسات: الأرشيف مشروحاً" />
        <p className="qz3-page-lead">الحكاية أكبر من أي لقطة لوحدها. كل صورة في الأرشيف بتفتح باب لمدينة وزمن وناس، والحكايات بتكمّل بعض في مكان واحد.</p>
        <div className="qz3-lens-list">
          {LENSES.map((l, i) => (
            <div key={l.title} className="qz3-lens" data-open={lens === i} data-reveal>
              <button type="button" aria-expanded={lens === i} onClick={() => setLens((o) => (o === i ? -1 : i))}>
                <span className="qz3-lens-n">0{i + 1}</span>
                <span className="qz3-lens-title">
                  <SlotText>{l.title}</SlotText>
                </span>
                <span className="qz3-lens-plus qz-cut" aria-hidden="true" />
              </button>
              <div className="qz3-lens-more">
                <p>{l.more}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Marquee text={`من أرشيف المدن · ${stories.map((s) => s.city).join(' · ')} · `} className="qz3-band" />

      <section className="qz3-closing qz3-wrap" data-gl-bg="stories" data-section-theme="dark">
        <div className="qz3-closing-card">
          <WipeText as="h2" className="qz3-title qz3-closing-title">
            حكايات حقيقية، تستحق أن تُروى
          </WipeText>
          <CutButton
            onClick={(e) => openStory(0, e)}
          >
            ابدأ من أول حكاية
          </CutButton>
        </div>
      </section>

      {reader && <Reader index={reader.index} origin={reader.origin} onClose={() => setReader(null)} onMove={move} />}
    </div>
  )
}
