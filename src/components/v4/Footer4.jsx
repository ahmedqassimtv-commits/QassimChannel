import BrandLogo from '../brand/BrandLogo.jsx'
import { NAV } from '../nav/navConfig.js'
import { YOUTUBE_CONFIG } from '../../data/youtubeConfig.js'
import { A4 } from './Ui4.jsx'
import SlotText from '../motion3/SlotText.jsx'

/* الفوتر: اللوجو كبير، الأقسام، والاشتراك */
export default function Footer4() {
  const all = NAV.flatMap((n) => (n.children ? n.children : [n]))
  return (
    <footer className="q4-footer">
      <div className="q4-wrap q4-footer-grid">
        <div className="q4-footer-brand">
          <BrandLogo className="q4-footer-logo" />
          <p>حكايات بالصورة، كل أسبوع.</p>
          <a className="q4-btn q4-btn-main" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
            اشترك على يوتيوب
          </a>
        </div>
        <nav aria-label="روابط الموقع">
          <ul className="q4-footer-links">
            {all.map((n) => (
              <li key={n.to}>
                <A4 to={n.to} className="q4-roll">
                  <SlotText>{n.label}</SlotText>
                </A4>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="q4-wrap q4-footer-copy">© {new Date().getFullYear()} قاسمز</p>
    </footer>
  )
}
