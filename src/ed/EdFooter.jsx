import { Link } from 'react-router-dom'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import Tile from './Tile.jsx'
import { SECTIONS, SK } from './sections.js'

/* الفوتر بتنسيق صفحة «عن أحمد»: لوح بني غامق بحواف مدوّرة جوه برواز ذهبي،
   عنوان كبير في النص وزرار ذهبي، وعلى الجنبين روابط كبيرة تحت عنوان ذهبي صغير،
   وشريط أقسام ماشي، وتحت سطر الحقوق على الذهبي. */

const L = ({ to, children, gold }) =>
  /^https?:/.test(to) ? (
    <a href={to} target="_blank" rel="noreferrer" className={gold ? 'is-gold' : undefined}>
      {children}
    </a>
  ) : (
    <Link to={to} className={gold ? 'is-gold' : undefined}>
      {children}
    </Link>
  )

export default function EdFooter() {
  const strip = [0, 1].flatMap((r) =>
    SECTIONS.map((s) => (
      <Link key={`${r}-${s.k}`} to={s.to} className="gf-chip" tabIndex={r ? -1 : undefined} aria-hidden={r ? 'true' : undefined}>
        <Tile s={s} size={26} />
        {s.n}
      </Link>
    )),
  )
  return (
    <div className="ed ed-chrome gf-frame" dir="rtl">
      <footer className="gf">
        <div className="gf-panel">
          <div className="gf-grid">
            <nav className="gf-col" aria-label="القناة">
              <p className="gf-eyebrow">روابط سريعة</p>
              <L to={YOUTUBE_CONFIG.channelUrl}>يوتيوب</L>
              <L to={SK.videos.to}>{SK.videos.n}</L>
              <L to={SK.onair.to}>{SK.onair.n}</L>
              <L to={SK.ahmed.to}>{SK.ahmed.n}</L>
            </nav>
            <div className="gf-mid">
              <BrandLogo className="gf-logo" />
              <h2>
                مساحة <em>للصورة</em>، والحكاية اللي <em>وراها</em>.
              </h2>
              <a className="btn gf-cta" href={`${YOUTUBE_CONFIG.channelUrl}?sub_confirmation=1`} target="_blank" rel="noreferrer">
                اشترك في القناة
              </a>
            </div>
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
          <div className="gf-strip" aria-label="كل الأقسام">
            <div className="gf-marq">{strip}</div>
          </div>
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
