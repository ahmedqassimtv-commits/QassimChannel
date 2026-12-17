import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { articles } from '../../data/articles.js'
import { fmtDate, fmtMinutes } from '../../components/qz/Kit.jsx'
import WipeText from '../../components/motion3/WipeText.jsx'
import SlotText from '../../components/motion3/SlotText.jsx'
import Marquee from '../../components/motion3/Marquee.jsx'
import { SmartLink } from '../../components/v3/Bits.jsx'

/* ══ المقالات (الجديدة) ═══════════════════════════════════════════════════
   نفس المحتوى: افتتاحية العدد، أبواب الصحيفة (فلاتر بقطعة مايلة بتتزحلق)،
   والمقالات المصوّرة بتدخل بقطعة مايلة ورا بعض. */

export function ArticleCard({ a, big = false }) {
  return (
    <SmartLink to={`/articles/${a.slug}`} className={`qz3-acard${big ? ' is-big' : ''}`}>
      <span className="qz3-acard-media qz3-card3-media">
        {a.cover ? <img src={a.cover} alt="" loading="lazy" decoding="async" /> : <span className="qz3-acard-blank" />}
      </span>
      <span className="qz3-card3-kicker">{a.category}</span>
      <span className="qz3-acard-title">
        <SlotText>{a.title}</SlotText>
      </span>
      {a.excerpt && <span className="qz3-vcard-sum">{a.excerpt}</span>}
      <span className="qz3-card3-meta">
        {fmtDate(a.date)} · {fmtMinutes(a.minutes)}
      </span>
    </SmartLink>
  )
}

export default function V3Articles() {
  const cats = useMemo(() => ['الكل', ...new Set(articles.map((a) => a.category))], [])
  const [active, setActive] = useState('الكل')
  const list = active === 'الكل' ? articles : articles.filter((a) => a.category === active)
  const filtersRef = useRef(null)
  const markerRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    const move = (instant) => {
      const el = filtersRef.current?.querySelector('[aria-pressed="true"]')
      if (!el) return
      const pr = filtersRef.current.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      gsap.to(markerRef.current, { x: r.left - pr.left, width: r.width, duration: instant ? 0 : 0.55, ease: 'power4.inOut' })
    }
    move(false)
    const onR = () => move(true)
    window.addEventListener('resize', onR)
    document.fonts?.ready.then(onR)
    return () => window.removeEventListener('resize', onR)
  }, [active])

  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll('.qz3-acard')
    if (cards?.length)
      gsap.fromTo(
        cards,
        { clipPath: 'polygon(0% 100%, 100% 88%, 100% 100%, 0% 100%)', y: 30 },
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07, clearProps: 'clipPath,transform' },
      )
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 100)
    return () => window.clearTimeout(id)
  }, [active])

  return (
    <div className="qz3-articles">
      <section className="qz3-page-head qz3-wrap" data-gl-bg="articles" data-section-theme="dark">
        <p className="qz3-eyebrow">طبعة قاسمز المصوّرة</p>
        <WipeText as="h1" className="qz3-title qz3-page-title" scroll={false} delay={0.2}>
          المقالات المصوّرة
        </WipeText>
        <WipeText className="qz3-page-lead" scroll={false} delay={0.35}>
          قراءات طويلة ومتأنية في الصورة والسينما وذاكرة المدن، مصحوبة بـكادرات فوتوغرافية تُقرأ على مهل كما تُقرأ صحف الأحد الكلاسيكية.
        </WipeText>
      </section>

      <section className="qz3-editorial qz3-wrap" data-gl-bg="articles">
        <p className="qz3-eyebrow">افتتاحية العدد</p>
        <WipeText as="h2" className="qz3-title">
          لماذا نكتب عن السينما بالصورة؟
        </WipeText>
        <p className="qz3-editorial-text">
          <span className="qz3-dropcap">ق</span>
          راءة الفيلم لا تنتهي عند نزول شارة النهاية؛ هناك دائماً كادرٌ واحد يظل عالقاً في الذاكرة، أو جملة موسيقية تعيد تشكيل معنى القصة بالكامل. في هذا القسم نجمع المقالات جنباً إلى جنب مع صورها وكادراتها الأصلية.
        </p>
      </section>

      <Marquee text="دفترُ الصُّورةِ والحِكاية · " className="qz3-band" />

      <div className="qz3-filters-bar">
        <div ref={filtersRef} className="qz3-filters qz-cut" role="group" aria-label="أبواب الصحيفة">
          <span ref={markerRef} className="qz3-filters-marker qz-cut" aria-hidden="true" />
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)}>
              <SlotText>{c}</SlotText>
            </button>
          ))}
        </div>
      </div>

      <section ref={gridRef} className="qz3-wrap qz3-agrid" data-gl-bg="series" data-section-theme="dark">
        {list.map((a, i) => (
          <ArticleCard key={a.slug} a={a} big={i === 0 && active === 'الكل'} />
        ))}
        {list.length === 0 && <p className="qz3-empty">لا توجد مقالات مصوّرة في هذا الباب حالياً.</p>}
      </section>
    </div>
  )
}
