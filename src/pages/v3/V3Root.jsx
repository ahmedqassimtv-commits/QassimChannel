import { useEffect } from 'react'
import BrandLogo from '../../components/brand/BrandLogo.jsx'
import StageCanvas from '../../components/stage/StageCanvas.jsx'
import FluidTouchToggle from '../../components/stage/FluidTouchToggle.jsx'
import QassimzStage from '../../engine/QassimzStage.js'
import { THEMES, setTheme, useTheme } from '../../utils/theme.js'

const NAMES = { green: 'أخضر', red: 'أحمر', gold: 'ذهبي' }
import '../../styles/v3.css'

/* ══ /v3 — الموقع الجديد (مرحلة ١: المسرح + السكرول + الخلفية + الماوس) ══
   صفحة تجربة مخفية عن جوجل. */
export default function V3Root() {
  const theme = useTheme()

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('qz3-root')
    let off = () => {}
    // الأقسام بتتسجل بعد أول رسم
    const id = requestAnimationFrame(() => {
      off = QassimzStage.get().observeSections(document.querySelector('.qz3'))
    })
    return () => {
      cancelAnimationFrame(id)
      off()
      root.classList.remove('qz3-root')
    }
  }, [])

  return (
    <div className="qz3" data-qz-silent>
      <StageCanvas />
      <div className="qz3-content">
        <section className="qz3-hero" data-section-theme="dark" data-gl-bg="home">
          <div>
            <BrandLogo className="qz3-hero-logo" />
            <p className="qz3-kicker">المرحلة الأولى · المسرح والخلفية الزجاجية</p>
            <p className="qz3-lead">نفس خلفيات الموقع، بس الزجاج المضلّع بقى حقيقي: حرّك الماوس والزجاج يتموّج ويلقط نور.</p>
          </div>
        </section>

        <section className="qz3-section" data-section-theme="dark" data-gl-bg="movies">
          <div className="qz3-card qz-cut">
            <h2 className="qz3-big">خلفية الأفلام</h2>
            <p className="qz3-lead">كل قسم ليه صورته زي الموقع الحالي. لما القسم يوصل نص الشاشة، الصورة الجديدة بتدوب فوق القديمة.</p>
          </div>
        </section>

        <section className="qz3-section" data-section-theme="dark" data-gl-bg="series">
          <div className="qz3-card qz-cut">
            <h2 className="qz3-big">خلفية المسلسلات</h2>
            <p className="qz3-lead">كل شريحة زجاج عدسة بتكسر الصورة اللي وراها، وعلى حرفها لمعة رفيعة وظل.</p>
          </div>
        </section>

        <section className="qz3-section" data-section-theme="dark" data-gl-bg="stories">
          <div className="qz3-card qz-cut">
            <h2 className="qz3-big">جرّب الثيمات</h2>
            <p className="qz3-lead">من الشريط تحت: أخضر، أحمر، ذهبي. الصبغة بتتحرك لبعض في أقل من نص ثانية.</p>
          </div>
        </section>

        <section className="qz3-section" data-section-theme="dark" data-gl-bg="home">
          <div className="qz3-card qz-cut">
            <h2 className="qz3-big">الجاي</h2>
            <p className="qz3-lead">صورة أحمد بعمق حقيقي، والكاب اللي بيظهر بأثر الماوس، وشاشة البداية باللوجو.</p>
          </div>
        </section>
      </div>

      <div className="qz3-dock qz-cut" role="group" aria-label="الثيم">
        {THEMES.map((t) => (
          <button key={t} type="button" className="qz-cut" aria-pressed={theme === t} onClick={() => setTheme(t)}>
            {NAMES[t] ?? t}
          </button>
        ))}
      </div>
      <FluidTouchToggle />
    </div>
  )
}
