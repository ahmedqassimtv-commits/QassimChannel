import { useEffect, useRef, useState } from 'react'
import { stories } from '../../data/stories.js'
import Reveal4 from '../../components/v4/Reveal4.jsx'

/* ══ الحكايات ═════════════════════════════════════════════════════════════
   كل حكاية صف واسع: الصورة والسنة والمكان والعنوان. «اقرا الحكاية» بيفتح
   القارئ (<dialog> أصلية: التركيز جوّاه وEsc بيقفل والتركيز بيرجع). */

const years = stories.map((s) => Number(s.year)).filter(Boolean)
const SPAN = years.length ? `${Math.min(...years)} لـ ${Math.max(...years)}` : ''

function Reader({ index, onClose, onMove }) {
  const ref = useRef(null)
  const s = stories[index]
  useEffect(() => {
    ref.current.showModal()
    const d = ref.current
    return () => d.open && d.close()
  }, [])
  return (
    <dialog ref={ref} className="q4-reader" aria-labelledby="q4-reader-title" onClose={onClose} onCancel={onClose}>
      <figure className="q4-reader-media">
        <img src={s.image} alt="" />
      </figure>
      <div className="q4-reader-text">
        <button type="button" className="q4-close" onClick={onClose}>
          إغلاق
        </button>
        <p className="q4-reader-where">
          {s.location}، {s.year}
        </p>
        <h2 id="q4-reader-title" className="q4-h2">
          {s.title}
        </h2>
        <p className="q4-lead">{s.caption}</p>
        <p>{s.story}</p>
        {s.continued && <p>{s.continued}</p>}
        {s.note && <p className="q4-reader-note">{s.note}</p>}
        <div className="q4-reader-nav">
          <button type="button" className="q4-btn q4-btn-ghost" onClick={() => onMove(-1)}>
            الحكاية السابقة
          </button>
          <button type="button" className="q4-btn q4-btn-main" onClick={() => onMove(1)}>
            الحكاية التالية
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default function Stories4() {
  const [open, setOpen] = useState(null)
  const move = (d) => setOpen((i) => (i + d + stories.length) % stories.length)
  return (
    <div className="q4-page">
      <header className="q4-page-head q4-wrap">
        <Reveal4 as="h1" className="q4-h1" mode="sweep" scroll={false}>حكاياتٌ حقيقية على ورق الزمن</Reveal4>
        <p className="q4-lead">
          أرشيف قاسمز بيجمع صور نادرة من مدن عربية، وكل صورة معاها حكايتها الميدانية. {stories.length} حكايات من {SPAN}.
        </p>
      </header>
      <ol className="q4-wrap q4-tales">
        {stories.map((s, i) => (
          <li key={s.id} className="q4-tale">
            <figure className="q4-tale-media">
              <img src={s.image} alt="" loading={i ? 'lazy' : 'eager'} decoding="async" />
            </figure>
            <div className="q4-tale-text">
              <p className="q4-tale-year">{s.year}</p>
              <h2 className="q4-h3">{s.title}</h2>
              <p className="q4-tale-loc">{s.location}</p>
              <p>{s.caption}</p>
              <button type="button" className="q4-link" onClick={() => setOpen(i)}>
                اقرا الحكاية
              </button>
            </div>
          </li>
        ))}
      </ol>
      <section className="q4-section q4-wrap q4-lenses" aria-labelledby="q4-lenses">
        <h2 id="q4-lenses" className="q4-h2">
          الأرشيف مشروحاً
        </h2>
        <dl>
          <div>
            <dt>ذاكرة المكان</dt>
            <dd>المدن بتتغير، لكن الصورة بتحفظ إيقاعها: شارع قبل الزحمة، رصيف ميناء، ومقهى ماكانش لسه عرف السرعة.</dd>
          </div>
          <div>
            <dt>مخطوطة الزمن</dt>
            <dd>كل حكاية هنا صورة ونص ميداني معاها، يتقروا مع بعض بتأنٍّ، زي البطاقات اللي جنب اللوحات في المتاحف.</dd>
          </div>
          <div>
            <dt>حكايات حيّة</dt>
            <dd>لحظة واحدة بتلقطها العدسة، وبعد عقود بتبقى شهادة حيّة، من ضباب الشتا لأشرعة الفلوكة في النيل.</dd>
          </div>
        </dl>
      </section>
      {open !== null && <Reader key={open} index={open} onClose={() => setOpen(null)} onMove={move} />}
    </div>
  )
}
