import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpLeft, Menu, Play, Star } from 'lucide-react'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { CinemaThumb, useCinema } from '../components/qz/CinemaPlayer.jsx'
import { fmtDate } from '../components/qz/Kit.jsx'
import { assetUrl } from '../utils/assets.js'
import { videos } from '../data/videos.js'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'

/* ══ أون إير — هوية خاصة بالقسم ═══════════════════════════════════════════
   أسود عميق (#050505) وبرتقالي محروق (#FF4500)، وعناوين بالخط السيريف،
   وحبيبات خفيفة فوق الصفحة كلها. نافبار شفاف بيتحوّل لزجاج غامق أول ما
   تنزل، هيرو فيه بكرة الفيلم والإيد طايرين ببطء فوق صورة المكتب، والكلام
   بيظهر وهو طالع لفوق، وكارتين بيتحركوا عكس بعض مع السكرول.
   الصور كلها بتاعة القسم نفسه (المكتب، البكرة، الإيد). */

const IMG = (n) => assetUrl(`/images/onair/${n}`)
const latest = videos.find((v) => v.type !== 'short') ?? videos[0]
const second = videos.find((v) => v !== latest && v.type !== 'short') ?? videos[1]
const categories = [...new Set(videos.map((v) => v.category))].slice(0, 4)

/* بيظهر وهو طالع لفوق أول ما يدخل الشاشة (مرة واحدة) */
function useReveal(root) {
  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    const items = el.querySelectorAll('.oa-reveal')
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      items.forEach((n) => n.classList.add('is-in'))
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }),
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    )
    items.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [root])
}

/* السكرول: النافبار والبارالاكس (متغيرات CSS بس، من غير re-render) */
function useScrollFx(root) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const run = () => {
      raf = 0
      const y = window.scrollY
      setSolid(y > 50)
      if (reduce) return
      el.style.setProperty('--oa-up', `${(y * -0.05).toFixed(1)}px`)
      el.style.setProperty('--oa-down', `${(y * 0.05).toFixed(1)}px`)
      if (y < 1000) {
        el.style.setProperty('--oa-hero-y', `${(y * 0.4).toFixed(1)}px`)
        el.style.setProperty('--oa-hero-o', String(Math.max(0, 1 - y / 600)))
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    run()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [root])
  return solid
}

/* الساعة بتوقيت القاهرة، بتتحدّث كل دقيقة */
function useCairoTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = window.setInterval(() => setT(fmt()), 30000)
    return () => window.clearInterval(id)
  }, [])
  return t
}

export default function OnAir() {
  const root = useRef(null)
  const cinema = useCinema()
  const solid = useScrollFx(root)
  const time = useCairoTime()
  useReveal(root)

  const play = (v) => v && cinema?.open?.(v)
  // قايمة الموقع (التنقل المختصر) بتطلع من زرار النافبار بتاعنا
  const openSiteMenu = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const from = `${Math.round(r.left + r.width / 2)}px ${Math.round(r.top + r.height / 2)}px`
    window.dispatchEvent(new CustomEvent('qz:menu', { detail: { from } }))
  }

  return (
    <div ref={root} className="oa" dir="rtl">
      <div className="oa-noise" aria-hidden="true" />

      {/* النافبار */}
      <header className={`oa-nav${solid ? ' is-solid' : ''}`}>
        <div className="oa-container oa-nav-row">
          <Link to="/" className="oa-logo" aria-label="قاسمز — الرئيسية">
            <BrandLogo className="oa-logo-svg" />
          </Link>
          <nav className="oa-links" aria-label="أقسام أون إير">
            <a href="#oa-idea">الفكرة</a>
            <a href="#oa-works">على الهوا</a>
            <a href="#oa-episodes">الحلقات</a>
          </nav>
          <div className="oa-nav-end">
            <a className="oa-cta" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
              اشترك في القناة
            </a>
            <button type="button" className="oa-menu" aria-label="قائمة الموقع" aria-haspopup="dialog" onClick={openSiteMenu}>
              <Menu aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* الهيرو */}
      <section className="oa-hero" aria-labelledby="oa-title">
        <div className="oa-atmos" aria-hidden="true">
          <img src={IMG('desk-1536.webp')} srcSet={`${IMG('desk-1536.webp')} 1536w, ${IMG('desk-2560.webp')} 2560w`} sizes="100vw" alt="" data-no-tint="true" fetchPriority="high" />
          <span className="oa-atmos-fade" />
        </div>

        <div className="oa-float oa-float-a" aria-hidden="true">
          <img src={IMG('cork-tilt-900.webp')} alt="" data-no-tint="true" />
        </div>
        <div className="oa-float oa-float-b" aria-hidden="true">
          <img src={IMG('cork-hand-700.webp')} alt="" data-no-tint="true" />
        </div>

        <div className="oa-container oa-hero-body">
          <div className="oa-hero-inner">
            <div className="oa-reveal">
              <h1 id="oa-title" className="oa-hero-h">
                أون إير.
                <br />
                <span className="oa-light">على الهوا، كل يوم.</span>
              </h1>
            </div>
            <div className="oa-reveal" style={{ transitionDelay: '200ms' }}>
              <p className="oa-hero-p">
                مساحة بتلمّ منشورات قاسم اليومية ومقتطفاته وآخر الحلقات، وبتتحدّث كل ما حاجة جديدة تطلع على الهوا.
              </p>
            </div>
            <div className="oa-reveal oa-hero-actions" style={{ transitionDelay: '400ms' }}>
              <button type="button" className="oa-enter" onClick={() => play(latest)} data-qz-silent>
                <span className="oa-enter-glow" aria-hidden="true" />
                <span className="oa-enter-pill">
                  <Play className="size-3.5 fill-current" aria-hidden="true" />
                  شغّل آخر حلقة
                </span>
              </button>
              <p className="oa-meta">
                <span className="qz-num">{time}</span>
                <span className="oa-meta-sep" aria-hidden="true" />
                <span>القاهرة، مصر</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* الفكرة */}
      <section id="oa-idea" className="oa-section oa-idea">
        <div className="oa-container">
          <div className="oa-idea-text oa-reveal">
            <h2 className="oa-h2">بنصوّر المساحة الفاضية اللي الحكاية بتعيش فيها.</h2>
            <p className="oa-lead">الهدوء اختيار. بنشيل الدوشة عشان الحكاية توصل واضحة، من غير ما حد يعلّي صوته.</p>
          </div>
          <ul className="oa-words">
            {categories.map((c, i) => (
              <li key={c} className="oa-reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* على الهوا: كارتين */}
      <section id="oa-works" className="oa-section oa-works">
        <div className="oa-container oa-works-inner">
          <div className="oa-reveal oa-works-head">
            <h2 className="oa-h-big">
              على الهوا
              <br />
              <span className="oa-light">دلوقتي</span>
            </h2>
          </div>

          <div className="oa-cards">
            <div className="oa-par-down">
              <button type="button" className="oa-card oa-card-hot oa-reveal" onClick={() => play(latest)} data-qz-silent>
                <span className="oa-card-top">
                  <span className="oa-card-ico oa-spin">
                    <Star aria-hidden="true" />
                  </span>
                  <span className="oa-card-n qz-num">01</span>
                </span>
                <span>
                  <span className="oa-card-h">
                    آخر
                    <br />
                    حلقة
                  </span>
                  <span className="oa-card-p">{latest?.title}. {latest?.summary}</span>
                </span>
                <span className="oa-card-rule" aria-hidden="true" />
              </button>
            </div>

            <div className="oa-par-up oa-cards-offset">
              <button
                type="button"
                className="oa-card oa-card-dark oa-reveal"
                style={{ transitionDelay: '150ms' }}
                onClick={() => play(second)}
                data-qz-silent
              >
                <span className="oa-card-top">
                  <span className="oa-card-ico oa-grow">
                    <ArrowUpLeft aria-hidden="true" />
                  </span>
                  <span className="oa-card-n qz-num">02</span>
                </span>
                <span>
                  <span className="oa-card-h">
                    من
                    <br />
                    الأرشيف
                  </span>
                  <span className="oa-card-p">{second?.title}. {second?.summary}</span>
                </span>
                <span className="oa-card-rule" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div className="oa-dots" aria-hidden="true" />
      </section>

      {/* الحلقات */}
      <section id="oa-episodes" className="oa-section oa-eps" aria-labelledby="oa-eps-h">
        <div className="oa-container">
          <h2 id="oa-eps-h" className="oa-h2 oa-reveal">كل اللي نزل على الهوا.</h2>
          <ol className="oa-rows">
            {videos.map((v, i) => (
              <li key={v.id} className="oa-reveal" style={{ transitionDelay: `${Math.min(i, 6) * 60}ms` }}>
                <button type="button" className="oa-row" onClick={() => play(v)} data-qz-silent>
                  <span className="oa-row-n qz-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="oa-row-t">{v.title}</span>
                  <span className="oa-row-c">{v.category}</span>
                  <span className="oa-row-d qz-num">{fmtDate(v.date)}</span>
                  <span className="oa-row-img" aria-hidden="true">
                    <CinemaThumb video={v} scope={`oa-row-${i}`} className="oa-row-thumb" />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* الفوتر */}
      <footer className="oa-footer">
        <div className="oa-container oa-footer-row">
          <p className="oa-wordmark" aria-hidden="true">
            أون إير.
          </p>
          <div className="oa-footer-end">
            <nav className="oa-footer-links" aria-label="روابط">
              <a href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
                يوتيوب
              </a>
              <Link to="/videos">الفيديوهات</Link>
              <Link to="/">الرئيسية</Link>
            </nav>
            <p className="oa-copy qz-num">© {new Date().getFullYear()} قاسمز. كل الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
