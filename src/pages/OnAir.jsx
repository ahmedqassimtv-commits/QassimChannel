import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Star } from 'lucide-react'
import { useCinema } from '../components/qz/CinemaPlayer.jsx'
import { assetUrl } from '../utils/assets.js'
import { videos } from '../data/videos.js'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'

/* ══ أون إير — هوية خاصة بالقسم (نفس تصميم «The Void» بالملي) ═════════════
   أسود #050505 وبرتقالي #FF4500، عناوين سيريف، حبيبات فوق الصفحة كلها،
   نافبار شفاف بيتحوّل لزجاج غامق بعد 50px، هيرو فيه الأفق الأحمر والإيدين
   طايرين ببطء (12 و14 ثانية)، الكلام بيظهر وهو طالع 30px، الهيرو بيطلع
   لفوق ويختفي مع السكرول، والكارتين بيتحركوا عكس بعض (±0.05 من السكرول). */

const IMG = (n) => assetUrl(`/images/onair/void/${n}`)
const latest = videos.find((v) => v.type !== 'short') ?? videos[0]
const second = videos.find((v) => v !== latest && v.type !== 'short') ?? videos[1]
const WORDS = ['وثائقيات', 'حلقات', 'لقطات', 'حكايات']

/* بيظهر وهو طالع لفوق أول ما يدخل الشاشة */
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
          if (e.isIntersecting) e.target.classList.add('is-in')
        }),
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    )
    items.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [root])
}

/* السكرول: النافبار، بارالاكس الكروت، والهيرو (متغيرات CSS، من غير re-render) */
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
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = window.setInterval(() => setT(fmt()), 60000)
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

  return (
    <div ref={root} className="oa" dir="rtl">
      {/* حبيبات فوق الصفحة كلها */}
      <div className="oa-noise" aria-hidden="true" />

      {/* النافبار */}
      <header className={`oa-nav${solid ? ' is-solid' : ''}`}>
        <div className="oa-container oa-nav-row">
          <Link to="/" className="oa-logo" aria-label="قاسمز — الرئيسية">
            قاسمز.
          </Link>
          <nav className="oa-links" aria-label="أقسام أون إير">
            <a href="#oa-idea">الفكرة</a>
            <a href="#oa-works">على الهوا</a>
            <a href="#oa-perspectives">الحلقات</a>
          </nav>
          <a className="oa-cta" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
            اشترك في القناة
          </a>
        </div>
      </header>

      {/* الهيرو */}
      <section className="oa-hero" aria-labelledby="oa-title">
        <div className="oa-atmos" aria-hidden="true">
          <div className="oa-atmos-img">
            <img src={IMG('atmos.webp')} alt="" width="1536" height="1024" data-no-tint="true" fetchPriority="high" />
          </div>
          <div className="oa-atmos-fade" />
        </div>

        <div className="oa-hand oa-hand-reach" aria-hidden="true">
          <img src={IMG('hand-reach.webp')} alt="" width="1540" height="1320" data-no-tint="true" />
        </div>
        <div className="oa-hand oa-hand-receive" aria-hidden="true">
          <img src={IMG('hand-receive.webp')} alt="" width="1542" height="1002" data-no-tint="true" />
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
                بنحوّل اللي محدش شايفه لحاجة متتنسيش. مساحة بتلمّ منشورات قاسم اليومية ومقتطفاته وآخر الحلقات.
              </p>
            </div>
            <div className="oa-reveal oa-hero-actions" style={{ transitionDelay: '400ms' }}>
              <button type="button" className="oa-enter" onClick={() => play(latest)} data-qz-silent>
                <span className="oa-enter-glow" aria-hidden="true" />
                <span className="oa-enter-pill">ادخل البث</span>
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
      <section id="oa-idea" className="oa-idea">
        <div className="oa-container">
          <div className="oa-idea-text oa-reveal">
            <h2 className="oa-h2">بنصوّر المساحة الفاضية اللي الحكاية بتعيش فيها.</h2>
            <p className="oa-lead">الهدوء اختيار. بنشيل الدوشة عشان الحكاية توصل بوضوح كامل.</p>
          </div>
          <ul className="oa-words">
            {WORDS.map((w, i) => (
              <li key={w} className="oa-reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* الكروت */}
      <section id="oa-works" className="oa-works">
        <div className="oa-container oa-works-inner">
          <div className="oa-reveal oa-works-head">
            <h2 className="oa-h-big">
              على الهوا
              <br />
              <span className="oa-light">دلوقتي</span>
            </h2>
          </div>

          <div id="oa-perspectives" className="oa-cards">
            <div className="oa-par-down">
              <button type="button" className="oa-reveal oa-card oa-card-hot" onClick={() => play(latest)} data-qz-silent>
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
                  <span className="oa-card-p">{latest?.summary}</span>
                </span>
                <span className="oa-card-rule" aria-hidden="true" />
              </button>
            </div>

            <div className="oa-par-up oa-cards-offset">
              <button
                type="button"
                className="oa-reveal oa-card oa-card-dark"
                style={{ transitionDelay: '150ms' }}
                onClick={() => play(second)}
                data-qz-silent
              >
                <span className="oa-card-top">
                  <span className="oa-card-ico oa-grow">
                    <ArrowLeft aria-hidden="true" className="oa-arrow" />
                  </span>
                  <span className="oa-card-n qz-num">02</span>
                </span>
                <span>
                  <span className="oa-card-h">
                    من
                    <br />
                    الأرشيف
                  </span>
                  <span className="oa-card-p">{second?.summary}</span>
                </span>
                <span className="oa-card-rule" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div className="oa-dots" aria-hidden="true" />
      </section>

      {/* الفوتر */}
      <footer className="oa-footer">
        <div className="oa-container oa-footer-row">
          <div className="oa-footer-word">
            <p className="oa-wordmark" aria-hidden="true">
              قاسمز.
            </p>
          </div>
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
