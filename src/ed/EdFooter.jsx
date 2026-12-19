import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Clapperboard, Clock, Radio } from 'lucide-react'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { nextEpisode, SCHEDULE, timeLabel } from '../data/schedule.js'
import Roll from './Roll.jsx'
import { SK } from './sections.js'

/* الفوتر بنفس شكل فوتر «عن أحمد»: لوح بني غامق بحواف مدوّرة جوه برواز ذهبي.
   فوق: توقيع قاسمز الذهبي والعنوان الكبير (الكلمات بتطلع ورا بعض لما يبان).
   على الجنبين: عنوان ذهبي صغير وتحته روابط كبيرة بتلف حرف حرف لما الماوس يعدّي.
   في النص: الحلقة الجاية بعد قد إيه. تحت: شريط مواعيد عرض الحلقات ماشي، وزرار ذهبي. */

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

const HEAD = 'مساحة للصورة، والحكاية اللي وراها.'
const GOLD_WORDS = new Set(['للصورة،', 'وراها.'])
const iconOf = (w) => (w === 'حلقة جديدة' ? Clapperboard : w === 'أون إير' ? Radio : Clock)

function Countdown() {
  const [n, setN] = useState(nextEpisode)
  useEffect(() => {
    const t = setInterval(() => setN(nextEpisode()), 30000)
    return () => clearInterval(t)
  }, [])
  if (!n) return null
  const d = Math.floor(n.mins / 1440)
  const h = Math.floor((n.mins % 1440) / 60)
  const m = n.mins % 60
  return (
    <div className="gf-next">
      <span className="gf-eyebrow">
        <CalendarClock aria-hidden="true" /> الحلقة الجاية
      </span>
      <div className="gf-count" aria-label={`بعد ${d} يوم و${h} ساعة و${m} دقيقة`}>
        {[
          [d, 'يوم'],
          [h, 'ساعة'],
          [m, 'دقيقة'],
        ].map(([v, u]) => (
          <span key={u}>
            <b>{v}</b>
            <i>{u}</i>
          </span>
        ))}
      </div>
      <p>
        {n.e.day} · {timeLabel(n.e)} بتوقيت القاهرة
      </p>
    </div>
  )
}

export default function EdFooter() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    // كل عنصر بيتحرك لما يبان هو نفسه فعلًا (مش أول ما طرف الفوتر يدخل الشاشة)
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.querySelectorAll('.gsl').forEach((x) => x.classList.add('go'))
          io.unobserve(e.target)
        }),
      { threshold: 0.5, rootMargin: '0px 0px -6% 0px' },
    )
    // بنراقب الحاوية (العنصر نفسه مقصوص بالـ clip-path فمساحته الظاهرة صفر)
    io.observe(el.querySelector('.gf-top'))
    el.classList.add('in')
    return () => io.disconnect()
  }, [])
  const times = [0, 1, 2, 3].flatMap((r) =>
    SCHEDULE.map((e, i) => {
      const Icon = iconOf(e.what)
      return (
        <span key={`${r}-${i}`} className="gf-slot" aria-hidden={r ? 'true' : undefined}>
          <Icon aria-hidden="true" />
          <b>{e.what}</b>
          <span>
            {e.day} · {timeLabel(e)}
          </span>
        </span>
      )
    }),
  )
  return (
    <div className="ed ed-chrome gf-frame" dir="rtl">
      <footer className="gf" ref={ref}>
        <div className="gf-panel">
          <div className="gf-top">
            {/* اللوجو والعنوان بنفس حركة عناوين الموقع: شريط لون بيكشفهم وبعدين بينسحب */}
            <span className="gsl" style={{ '--c': '#E8C96A', '--d': '0ms' }}>
              <BrandLogo className="gf-logo" />
              <i className="bar" aria-hidden="true" />
            </span>
            <h2 aria-label={HEAD}>
              <span className="gsl" aria-hidden="true" style={{ '--c': '#D08A5A', '--d': '150ms' }}>
                {HEAD.split(' ').map((w, i) => (
                  <Fragment key={i}>
                    <span className={GOLD_WORDS.has(w) ? 'is-gold' : undefined}>{w}</span>{' '}
                  </Fragment>
                ))}
                <i className="bar" aria-hidden="true" />
              </span>
            </h2>
          </div>
          <div className="gf-grid">
            <nav className="gf-col" aria-label="روابط سريعة">
              <p className="gf-eyebrow">روابط سريعة</p>
              <L to={YOUTUBE_CONFIG.channelUrl}>يوتيوب</L>
              <L to={SK.videos.to}>{SK.videos.n}</L>
              <L to={SK.onair.to}>{SK.onair.n}</L>
              <L to={SK.ahmed.to}>{SK.ahmed.n}</L>
              <L to={SK.books.to} gold>
                {SK.books.n}
              </L>
            </nav>
            <Countdown />
            <nav className="gf-col" aria-label="الأقسام">
              <p className="gf-eyebrow">الأقسام</p>
              <L to="/">الرئيسية</L>
              <L to={SK.stories.to}>{SK.stories.n}</L>
              <L to={SK.articles.to}>{SK.articles.n}</L>
              <L to="/verdict/movies">{SK.verdict.n}</L>
              <L to={SK.ideas.to} gold>
                {SK.ideas.n}
              </L>
            </nav>
          </div>
          <div className="gf-sched">
            <p className="gf-sched-t">مواعيد عرض الحلقات</p>
            <div className="gf-strip">
              <div className="gf-marq">{times}</div>
            </div>
          </div>
          <a className="btn gf-cta" href={`${YOUTUBE_CONFIG.channelUrl}?sub_confirmation=1`} target="_blank" rel="noreferrer">
            <Roll>اشترك في القناة</Roll>
          </a>
        </div>
        <div className="gf-base">
          <span>© {new Date().getFullYear()} قاسمز. كل الحقوق محفوظة.</span>
          <a href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer" dir="ltr">
            {YOUTUBE_CONFIG.channelHandle}
          </a>
        </div>
      </footer>
    </div>
  )
}
