import { Link } from 'react-router-dom'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { SK } from './sections.js'

/* الفوتر: نفس فوتر EffectDraft (اللوجو والشعار، وأربع عواميد، وسطر تحت) */
const col = (title, items) => (
  <div>
    <h4>{title}</h4>
    <ul>
      {items.map(([n, to]) => (
        <li key={n}>{/^https?:/.test(to) ? <a href={to} target="_blank" rel="noreferrer">{n}</a> : <Link to={to}>{n}</Link>}</li>
      ))}
    </ul>
  </div>
)

export default function EdFooter() {
  return (
    <div className="ed ed-chrome" dir="rtl">
      <footer className="foot">
        <div className="wrap">
          <div className="cols">
            <div>
              <BrandLogo className="foot-logo" />
              <p style={{ marginTop: 16, maxWidth: 300 }}>قناة للصورة والحكاية اللي وراها. كل أسبوع حكاية جديدة بالصوت والصورة.</p>
            </div>
            {col('الأقسام', [[SK.videos.n, SK.videos.to], [SK.stories.n, SK.stories.to], [SK.articles.n, SK.articles.to], [SK.books.n, SK.books.to]])}
            {col('الفِردِكت', [['حُكم السينما', '/verdict/movies'], ['حُكم المسلسلات', '/verdict/series']])}
            {col('مساحة', [[SK.ideas.n, SK.ideas.to], [SK.onair.n, SK.onair.to], [SK.ahmed.n, SK.ahmed.to]])}
            {col('القناة', [['يوتيوب', YOUTUBE_CONFIG.channelUrl], ['اشترك في القناة', `${YOUTUBE_CONFIG.channelUrl}?sub_confirmation=1`]])}
          </div>
          <div className="base">
            <span>© {new Date().getFullYear()} قاسمز. كل الحقوق محفوظة.</span>
            <span className="base-links">
              <Link to="/">الرئيسية</Link>
              <a href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer" dir="ltr">
                {YOUTUBE_CONFIG.channelHandle}
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
