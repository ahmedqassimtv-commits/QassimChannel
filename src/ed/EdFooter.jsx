import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Clapperboard, Clock, Radio } from 'lucide-react'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { nextEpisode, SCHEDULE, timeLabel } from '../data/schedule.js'
import Roll from './Roll.jsx'
import { SK } from './sections.js'
import { assetUrl } from '../utils/assets.js'

/* ══ الفوتر بنفس تقسيمة فوتر «عن أحمد» ═══════════════════════════════════
   لوح غامق بشكله (لسان في النص فوق وحافة أعمق تحت)، والذهبي نور ناعم ورا اللوح
   من الجنبين ومن تحت (مش برواز). جوّه:
   فوق في النص: توقيع «أحمد» الذهبي وتحته العنوان، والكلمات الذهبي متمّيزة.
   على الجنبين قريب من تحت: عمودين روابط كبيرة تحت عنوان ذهبي صغير، بتلف حرف حرف.
   في النص من تحت: صورة أحمد طالعة من الحافة، وعليها زرار «اشترك في القناة».
   ورا الصورة: شريط مواعيد عرض الحلقات ماشي. والحقوق في الركنين تحت اللوح.
   الشكل والمقاسات معمولين هنا من الأول على نفس التقسيمة (من غير نقل كود الصفحة). */

const L = ({ to, children, gold }) => {
  const inner = <Roll>{children}</Roll>
  return /^https?:/.test(to) ? (
    <a href={to} target="_blank" rel="noreferrer" className={gold ? 'is-gold' : undefined}>
      {inner}
    </a>
  ) : (
    <Link to={to} className={gold ? 'is-gold' : undefined}>
      {inner}
    </Link>
  )
}

const iconOf = (w) => (w === 'حلقة جديدة' ? Clapperboard : w === 'أون إير' ? Radio : Clock)

function useNext() {
  const [n, setN] = useState(nextEpisode)
  useEffect(() => {
    const t = setInterval(() => setN(nextEpisode()), 30000)
    return () => clearInterval(t)
  }, [])
  return n
}

export default function EdFooter() {
  const ref = useRef(null)
  const next = useNext()
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.querySelectorAll('.gsl').forEach((x) => x.classList.add('go'))
          io.unobserve(e.target)
        }),
      { threshold: 0.4 },
    )
    const statement = el.querySelector('.qf-statement')
    io.observe(statement)
    const fallback = setTimeout(() => {
      statement?.querySelectorAll('.gsl').forEach((x) => x.classList.add('go'))
    }, 900)
    return () => {
      io.disconnect()
      clearTimeout(fallback)
    }
  }, [])

  const items = [
    next && { k: 'next', Icon: CalendarClock, b: 'الحلقة الجاية', s: `بعد ${Math.floor(next.mins / 1440)} يوم و${Math.floor((next.mins % 1440) / 60)} ساعة` },
    ...SCHEDULE.map((e, i) => ({ k: i, Icon: iconOf(e.what), b: e.what, s: `${e.day} · ${timeLabel(e)}` })),
  ].filter(Boolean)
  const strip = [0, 1, 2].flatMap((r) =>
    items.map(({ k, Icon, b, s }) => (
      <span key={`${r}-${k}`} className="qf-slot">
        <Icon aria-hidden="true" />
        <b>{b}</b>
        <span>{s}</span>
      </span>
    )),
  )

  return (
    <div className="ed ed-chrome qf" dir="rtl">
      <footer className="qf-sec" ref={ref}>
        <div className="qf-glow" aria-hidden="true" />
        <div className="qf-wrap">
          <div className="qf-clip">
            <div className="qf-pattern" aria-hidden="true" />

            <div className="qf-statement">
              <span className="gsl qf-sign-w" style={{ '--c': '#E8C96A', '--d': '0ms' }}>
                <img className="qf-sign" src={assetUrl('/images/ed/qz-signature.svg')} alt="" width="300" height="112" decoding="async" />
                <i className="bar" aria-hidden="true" />
              </span>
              <h2>
                <span className="gsl" style={{ '--c': '#D08A5A', '--d': '160ms' }}>
                  مساحة <em>للصورة</em>، والحكاية اللي <em>وراها</em>.
                  <i className="bar" aria-hidden="true" />
                </span>
              </h2>
            </div>

            <div className="qf-links">
              <nav className="qf-col" aria-label="روابط سريعة">
                <p className="qf-eyebrow">روابط سريعة</p>
                <div className="qf-list">
                  <L to={YOUTUBE_CONFIG.channelUrl}>يوتيوب</L>
                  <L to={SK.videos.to}>{SK.videos.n}</L>
                  <L to={SK.articles.to}>{SK.articles.n}</L>
                  <L to={SK.onair.to}>{SK.onair.n}</L>
                </div>
                <L to={SK.ahmed.to} gold>
                  {SK.ahmed.n}
                </L>
              </nav>
              <nav className="qf-col" aria-label="الأقسام">
                <p className="qf-eyebrow">الأقسام</p>
                <div className="qf-list">
                  <L to="/">الرئيسية</L>
                  <L to={SK.stories.to}>{SK.stories.n}</L>
                  <L to="/verdict/movies">{SK.verdict.n}</L>
                  <L to={SK.books.to}>{SK.books.n}</L>
                </div>
                <L to={SK.ideas.to} gold>
                  {SK.ideas.n}
                </L>
              </nav>
            </div>

            <div className="qf-marquee" aria-label="مواعيد عرض الحلقات">
              <div className="qf-marq">{strip}</div>
            </div>

            <div className="qf-photo">
              <img src={assetUrl('/images/ed/ahmed-footer.webp')} alt="أحمد قاسم" width="1400" height="1045" loading="lazy" decoding="async" />
              <a className="btn qf-cta" href={`${YOUTUBE_CONFIG.channelUrl}?sub_confirmation=1`} target="_blank" rel="noreferrer">
                <Roll>اشترك في القناة</Roll>
              </a>
            </div>
          </div>

          <div className="qf-legal">
            <span>
              <b>© {new Date().getFullYear()} قاسمز.</b> كل الحقوق محفوظة
            </span>
            <a href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer" dir="ltr">
              {YOUTUBE_CONFIG.channelHandle}
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
