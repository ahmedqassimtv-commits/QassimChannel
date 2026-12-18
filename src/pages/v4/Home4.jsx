import { useRef, useState } from 'react'
import { videos } from '../../data/videos.js'
import { reviews } from '../../data/reviews.js'
import { articles } from '../../data/articles.js'
import { stories } from '../../data/stories.js'
import { useCinema } from '../../components/qz/CinemaPlayer.jsx'
import { A4, Head4, YtImg, fmtDay } from '../../components/v4/Ui4.jsx'
import HeroFluid from '../../components/v4/HeroFluid.jsx'
import Reveal4 from '../../components/v4/Reveal4.jsx'

/* ══ الرئيسية ═════════════════════════════════════════════════════════════
   ١. العرض: أحدث حلقة بعرض الشاشة، وشرايط الشاشة السينمائية بتتفتح مرة
      واحدة أول ما الصفحة تفتح (الحركة المميزة الوحيدة في الموقع).
   ٢. الحلقات: شريط بيتسحب.
   ٣. الفِردِكت: آخر الأحكام والتقييم كبير.
   ٤. جملة القناة.
   ٥. الحكايات: قايمة سنين، والصورة بتتبدل مع الهوفر أو التركيز.
   ٦. المقالات. */

const longs = videos.filter((v) => v.type !== 'short')
const featured = longs[0] ?? videos[0]

function Hero() {
  const cinema = useCinema()
  return (
    <section className="q4-hero" aria-labelledby="q4-hero-title">
      <div className="q4-hero-media">
        <YtImg id={featured.youtubeId} eager hd />
        <HeroFluid src={`https://i.ytimg.com/vi/${featured.youtubeId}/maxresdefault.jpg`} />
      </div>
      <span className="q4-letterbox q4-letterbox-top" aria-hidden="true" />
      <span className="q4-letterbox q4-letterbox-bottom" aria-hidden="true" />
      <div className="q4-wrap q4-hero-text">
        <p className="q4-hero-kicker">أحدث حلقة</p>
        <Reveal4 as="h1" id="q4-hero-title" className="q4-hero-title" scroll={false}>
          {featured.title}
        </Reveal4>
        {featured.summary && <p className="q4-hero-sum">{featured.summary}</p>}
        <div className="q4-hero-actions">
          <button type="button" className="q4-btn q4-btn-main" onClick={() => cinema.open(featured)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
            شاهد الحلقة
          </button>
          <A4 to="/videos" className="q4-btn q4-btn-ghost">
            كل الفيديوهات
          </A4>
        </div>
        <p className="q4-hero-meta">
          <span>{featured.category}</span>
          <span>{fmtDay(featured.date)}</span>
        </p>
      </div>
    </section>
  )
}

export function Rail({ label, children }) {
  const ref = useRef(null)
  const go = (dir) => {
    const el = ref.current
    // RTL: اللي جاي على الشمال
    el.scrollBy({ left: -dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }
  return (
    <div className="q4-rail-wrap">
      <div className="q4-rail-ctrl">
        <button type="button" className="q4-icon" aria-label={`السابق في ${label}`} onClick={() => go(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
        <button type="button" className="q4-icon" aria-label={`التالي في ${label}`} onClick={() => go(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
      </div>
      <ul ref={ref} className="q4-rail" aria-label={label}>
        {children}
      </ul>
    </div>
  )
}

export function EpisodeCard({ v }) {
  const cinema = useCinema()
  return (
    <button type="button" className="q4-ep" onClick={() => cinema.open(v)}>
      <span className="q4-ep-media">
        <YtImg id={v.youtubeId} />
        <span className="q4-ep-play" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
        </span>
      </span>
      <span className="q4-ep-title">{v.title}</span>
      <span className="q4-ep-meta">
        {v.category}
        <span aria-hidden="true">،</span> {fmtDay(v.date)}
      </span>
    </button>
  )
}

function Episodes() {
  return (
    <section className="q4-section q4-wrap">
      <Head4 title="الحلقات" sub="كل اللي نزل على القناة، من الأحدث." to="/videos" more="كل الفيديوهات" />
      <Rail label="الحلقات">
        {videos.map((v) => (
          <li key={v.youtubeId}>
            <EpisodeCard v={v} />
          </li>
        ))}
      </Rail>
    </section>
  )
}

function Verdict() {
  const list = reviews.slice(0, 4)
  return (
    <section className="q4-section q4-wrap">
      <Head4 title="الفِردِكت" sub="أحكامنا على الأفلام والمسلسلات، بعد ما الكادر يتشرّح." to="/verdict/movies" more="كل الأحكام" />
      <ul className="q4-verdicts">
        {list.map((r) => (
          <li key={r.id}>
            <A4 to={`${r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies'}?review=${encodeURIComponent(r.id)}`} className="q4-verdict">
              <span className="q4-verdict-media">
                <YtImg id={r.youtubeId} />
              </span>
              <span className="q4-verdict-score" aria-label={`التقييم ${r.rating} من 10`}>
                {r.rating}
              </span>
              <span className="q4-verdict-title">{r.titleAr || r.title}</span>
              <span className="q4-verdict-meta">
                <span lang="en" dir="ltr">
                  {r.title}
                </span>
                <span>{r.year}</span>
              </span>
              {r.verdict && <span className="q4-verdict-line">{r.verdict}</span>}
            </A4>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Manifesto() {
  return (
    <section className="q4-manifesto q4-wrap" aria-label="عن قاسمز">
      <Reveal4 as="p" mode="sweep">
        قاسمز مساحة للي بيحب الصورة: كل حلقة بتبدأ بسؤال بصري، وكل مراجعة بتتكتب بعد ما الكادر يتشرّح، وكل حكاية بتتحكي بإيقاع يحترم عينك ووقتك.
      </Reveal4>
    </section>
  )
}

function Stories() {
  const [i, setI] = useState(0)
  return (
    <section className="q4-section q4-wrap">
      <Head4 title="من أرشيف الحكايات" sub="صور من مدن وأزمنة تانية، وكل صورة وراها حكاية." to="/stories" more="الأرشيف كله" />
      <div className="q4-archive">
        <div className="q4-archive-media">
          {stories.map((s, k) => (
            <img key={s.id} src={s.image} alt="" loading="lazy" decoding="async" data-on={k === i} />
          ))}
        </div>
        <ol className="q4-archive-list">
          {stories.map((s, k) => (
            <li key={s.id}>
              <A4 to="/stories" onPointerEnter={() => setI(k)} onFocus={() => setI(k)} aria-current={k === i ? 'true' : undefined}>
                <span className="q4-archive-year">{s.year}</span>
                <span className="q4-archive-title">{s.title}</span>
                <span className="q4-archive-loc">{s.location}</span>
              </A4>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function ArticleRow({ a }) {
  return (
    <A4 to={`/articles/${a.slug}`} className="q4-arow">
      <span className="q4-arow-media">{a.cover ? <img src={a.cover} alt="" loading="lazy" decoding="async" /> : null}</span>
      <span className="q4-arow-body">
        <span className="q4-arow-cat">{a.category}</span>
        <span className="q4-arow-title">{a.title}</span>
        {a.excerpt && <span className="q4-arow-ex">{a.excerpt}</span>}
        <span className="q4-arow-meta">{fmtDay(a.date)}</span>
      </span>
    </A4>
  )
}

function Articles() {
  return (
    <section className="q4-section q4-wrap">
      <Head4 title="اقرأ" sub="كتابة عن الصورة والسينما والأرشيف." to="/articles" more="كل المقالات" />
      <ul className="q4-alist">
        {articles.slice(0, 3).map((a) => (
          <li key={a.slug}>
            <ArticleRow a={a} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Home4() {
  return (
    <>
      <Hero />
      <Episodes />
      <Verdict />
      <Manifesto />
      <Stories />
      <Articles />
    </>
  )
}
