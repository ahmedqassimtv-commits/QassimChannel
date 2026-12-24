import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { articles } from '../data/articles.js'
import { books } from '../data/books.js'
import { stories } from '../data/stories.js'
import { lockScroll, unlockScroll } from '../lib/scroll.js'
import { Page, Phero, MoreSections } from './EdPages.jsx'
import Roll from './Roll.jsx'
import '../styles/library.css'

/* ══ مكتبة قاسمز ═══════════════════════════════════════════════════════
   قاعة قراءة حقيقية: رفوف خشب، كتب بسمك وكعب، ومجلدات للمقالات والحكايات.
   السحب من الرف بيفتح بطاقة قراءة من غير ما يطلع الزائر من المكتبة. */

const SPINES = [
  '#5a2e1c',
  '#243f32',
  '#6a261e',
  '#1e3346',
  '#4a3420',
  '#4a2430',
  '#1e3a32',
  '#4e3c18',
]

function volumeFromBook(book, i) {
  return {
    id: book.id,
    kind: book.category === 'قصة' ? 'قصة' : 'قراءة',
    title: book.title,
    author: book.author,
    excerpt: book.excerpt,
    cover: book.cover,
    rating: book.rating,
    spine: SPINES[i % SPINES.length],
    tall: 168 + ((i * 17) % 36),
  }
}

function volumeFromArticle(article, i) {
  return {
    id: `article-${article.slug}`,
    kind: 'مقال',
    title: article.title,
    author: 'قاسمز',
    excerpt: article.excerpt,
    cover: article.cover,
    to: `/articles/${article.slug}`,
    spine: SPINES[(i + 3) % SPINES.length],
    tall: 176 + ((i * 13) % 28),
    meta: article.category,
  }
}

function volumeFromStory(story, i) {
  return {
    id: story.id,
    kind: 'حكاية',
    title: story.title,
    author: story.city,
    excerpt: story.caption,
    cover: story.image,
    to: '/stories',
    spine: SPINES[(i + 5) % SPINES.length],
    tall: 160 + ((i * 11) % 32),
    meta: story.year,
  }
}

function Shelf({ title, note, items, onOpen }) {
  return (
    <section className="qz-lib-bay" aria-label={title}>
      <header className="qz-lib-bay-head">
        <p>{note}</p>
        <h2>{title}</h2>
      </header>
      <div className="qz-lib-case">
        <div className="qz-lib-rail" aria-hidden="true" />
        <div className="qz-lib-row">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="qz-lib-volume"
              style={{ '--spine': item.spine, '--h': `${item.tall}px`, '--i': i }}
              aria-label={item.title}
              onClick={() => onOpen(item)}
            >
              <span className="qz-lib-pages" aria-hidden="true" />
              <span className="qz-lib-cover">
                <img
                  src={item.cover}
                  alt=""
                  width="220"
                  height="330"
                  loading="lazy"
                  decoding="async"
                />
                <b>{item.title}</b>
              </span>
              <span className="qz-lib-spine">
                <em>{item.title}</em>
              </span>
            </button>
          ))}
        </div>
        <div className="qz-lib-plank" aria-hidden="true" />
      </div>
    </section>
  )
}

export default function EdLibrary() {
  const [open, setOpen] = useState(null)
  const reads = useMemo(() => books.filter((b) => b.category !== 'قصة').map(volumeFromBook), [])
  const tales = useMemo(() => books.filter((b) => b.category === 'قصة').map(volumeFromBook), [])
  const papers = useMemo(() => articles.map(volumeFromArticle), [])
  const albums = useMemo(() => stories.map(volumeFromStory), [])

  useEffect(() => {
    const lead = document.querySelector('.ed-page .phero .lead')
    if (!lead || lead.dataset.lw) return undefined
    const plain = lead.textContent.trim()
    lead.dataset.lw = '1'
    lead.dataset.plain = plain
    lead.replaceChildren(
      ...plain.split(/\s+/).flatMap((word, i, all) => {
        const span = document.createElement('span')
        span.className = 'lw'
        span.style.setProperty('--i', String(i))
        span.textContent = word
        return i < all.length - 1 ? [span, document.createTextNode(' ')] : [span]
      }),
    )
    return () => {
      lead.textContent = plain
      delete lead.dataset.lw
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    lockScroll()
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      unlockScroll()
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <Page k="books">
      <Phero
        kicker="المكتبة"
        title="قاعة الكتب والحكايات."
        lead="رفوف للقراءات اللي غيّرت طريقة الشوف، وقصص قاسم، ومجلدات المقالات، وألبومات الحكايات المصوّرة."
      />

      <div className="qz-lib">
        <div className="qz-lib-lamp" aria-hidden="true" />
        <Shelf title="قراءات" note="على الرف الأول" items={reads} onOpen={setOpen} />
        <Shelf title="قصص قاسم" note="بقلم صاحب القناة" items={tales} onOpen={setOpen} />
        <Shelf title="مجلدات المقالات" note="الجريدة المصوّرة" items={papers} onOpen={setOpen} />
        <Shelf title="ألبومات الحكايات" note="صور قديمة وحكايتها" items={albums} onOpen={setOpen} />

        <div className="qz-lib-table">
          <p>طاولة القراءة</p>
          <h2>اختار مجلد، اسحبه من الرف، واقرا على مهلك.</h2>
          <div className="row">
            <Link className="btn" to="/articles">
              <Roll>كل المقالات</Roll>
            </Link>
            <Link className="btn ghost" to="/stories">
              <Roll>معرض الحكايات</Roll>
            </Link>
          </div>
        </div>
      </div>

      <MoreSections not="books" />

      {open && (
        <div
          className="qz-lib-stage"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qz-lib-open-title"
        >
          <button
            type="button"
            className="qz-lib-backdrop"
            aria-label="إغلاق الكتاب"
            onClick={() => setOpen(null)}
          />
          <article className="qz-lib-open dlg">
            <button
              type="button"
              className="qz-lib-close"
              onClick={() => setOpen(null)}
              aria-label="إغلاق"
            >
              <X aria-hidden="true" />
            </button>
            <div className="qz-lib-open-cover">
              <img src={open.cover} alt="" width="360" height="540" />
            </div>
            <div className="qz-lib-open-copy">
              <p>
                {open.kind}
                {open.meta ? ` · ${open.meta}` : ''}
              </p>
              <h2 id="qz-lib-open-title">{open.title}</h2>
              <span>{open.author}</span>
              <p className="lead">{open.excerpt}</p>
              {open.rating ? (
                <p className="qz-lib-rate">
                  {'★'.repeat(open.rating)}
                  {'☆'.repeat(5 - open.rating)}
                </p>
              ) : null}
              {open.to ? (
                <Link className="btn" to={open.to} onClick={() => setOpen(null)}>
                  <Roll>{open.kind === 'مقال' ? 'اقرأ المقال' : 'افتح المعرض'}</Roll>
                </Link>
              ) : (
                <button type="button" className="btn" onClick={() => setOpen(null)}>
                  <Roll>رجّع الكتاب للرف</Roll>
                </button>
              )}
            </div>
          </article>
        </div>
      )}
    </Page>
  )
}
