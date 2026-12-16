import { Link } from 'react-router-dom'
import { ArrowUpLeft } from 'lucide-react'
import { Reveal, SplitTitle } from '../components/motion/Motion.jsx'

/* ══ صفحة 404 ════════════════════════════════════════════════════════
   بدل ما أي رابط غلط يرجّع للرئيسية بصمت (وجوجل يعتبره محتوى مكرر)،
   الزائر بيعرف إن الرابط مش موجود وبيلاقي طريقه لأهم الأقسام.
   وسم noindex بيتحط تلقائياً من src/lib/seo.js. */

const LINKS = [
  { to: '/videos', label: 'الفيديوهات' },
  { to: '/articles', label: 'المقالات' },
  { to: '/verdict/movies', label: 'الفِردِكت' },
  { to: '/stories', label: 'الحكايات' },
]

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[62vh] max-w-2xl flex-col items-center justify-center text-center">
      <Reveal y={10}>
        <p
          className="qz-num font-[family-name:var(--font-display)] text-[clamp(5rem,16vw,10rem)] font-black leading-none text-[color:var(--qz-accent)] opacity-90"
          aria-hidden="true"
        >
          404
        </p>
      </Reveal>
      <SplitTitle text="الصفحة دي مش موجودة" className="qz-h1 mt-4" delay={0.05} />
      <Reveal delay={0.25} className="qz-lead mt-5 max-w-lg">
        يمكن الرابط اتغيّر أو اتكتب غلط. ابدأ من الرئيسية، أو اختار قسم من هنا.
      </Reveal>
      <Reveal delay={0.35} className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="qz-btn">
          <ArrowUpLeft className="size-4" aria-hidden="true" />
          <span>الرئيسية</span>
        </Link>
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="qz-btn qz-btn-ghost">
            {l.label}
          </Link>
        ))}
      </Reveal>
    </section>
  )
}
