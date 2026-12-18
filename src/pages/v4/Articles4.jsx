import { useMemo, useState } from 'react'
import { articles } from '../../data/articles.js'
import { A4, fmtDay } from '../../components/v4/Ui4.jsx'
import { ArticleRow } from './Home4.jsx'
import Reveal4 from '../../components/v4/Reveal4.jsx'

/* ══ المقالات ═════════════════════════════════════════════════════════════ */
export default function Articles4() {
  const cats = useMemo(() => ['الكل', ...new Set(articles.map((a) => a.category))], [])
  const [c, setC] = useState('الكل')
  const list = c === 'الكل' ? articles : articles.filter((a) => a.category === c)
  const [lead, ...rest] = list
  return (
    <div className="q4-page">
      <header className="q4-page-head q4-wrap">
        <Reveal4 as="h1" className="q4-h1" mode="sweep" scroll={false}>المقالات</Reveal4>
        <p className="q4-lead">قراءات طويلة ومتأنية في الصورة والسينما وذاكرة المدن، مصحوبة بكادرات تُقرأ على مهل.</p>
      </header>
      <div className="q4-wrap q4-filters" role="group" aria-label="باب المقالات">
        {cats.map((x) => (
          <button key={x} type="button" aria-pressed={c === x} onClick={() => setC(x)}>
            {x}
          </button>
        ))}
      </div>
      {lead && (
        <A4 to={`/articles/${lead.slug}`} className="q4-wrap q4-alead">
          <span className="q4-alead-media">{lead.cover && <img src={lead.cover} alt="" />}</span>
          <span className="q4-alead-text">
            <span className="q4-arow-cat">{lead.category}</span>
            <span className="q4-h2">{lead.title}</span>
            {lead.excerpt && <span className="q4-lead">{lead.excerpt}</span>}
            <span className="q4-arow-meta">{fmtDay(lead.date)}</span>
          </span>
        </A4>
      )}
      <ul className="q4-wrap q4-alist">
        {rest.map((a) => (
          <li key={a.slug}>
            <ArticleRow a={a} />
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="q4-wrap q4-empty">مفيش مقالات في الباب ده لسه.</p>}
    </div>
  )
}
