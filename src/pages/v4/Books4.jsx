import { books } from '../../data/books.js'
import Reveal4 from '../../components/v4/Reveal4.jsx'

/* ══ الكتب والقصص ═════════════════════════════════════════════════════════ */
function Shelf({ title, list }) {
  if (!list.length) return null
  return (
    <section className="q4-section q4-wrap" aria-label={title}>
      <h2 className="q4-h2">{title}</h2>
      <ul className="q4-books">
        {list.map((b) => (
          <li key={b.id} className="q4-book">
            <img src={b.cover} alt="" loading="lazy" />
            <h3 className="q4-h3">{b.title}</h3>
            <p className="q4-book-author">{b.author}</p>
            <p>{b.excerpt}</p>
            {b.rating ? <p className="q4-book-rating">تقييمنا {b.rating} من 5</p> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Books4() {
  return (
    <div className="q4-page">
      <header className="q4-page-head q4-wrap">
        <Reveal4 as="h1" className="q4-h1" mode="sweep" scroll={false}>الكتب والقصص</Reveal4>
        <p className="q4-lead">قراءات غيّرت طريقة الشوف، وقصص مكتوبة بلغة الصورة قبل ما تبقى كلام.</p>
      </header>
      <Shelf title="قراءات" list={books.filter((b) => b.category !== 'قصة')} />
      <Shelf title="قصص بقلم قاسم" list={books.filter((b) => b.category === 'قصة')} />
    </div>
  )
}
