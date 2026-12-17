import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { books } from '../../data/books.js'
import WipeText from '../../components/motion3/WipeText.jsx'
import { Heading } from '../../components/v3/Bits.jsx'
import { revealCuts } from '../../engine/Reveal.js'

/* ══ الكتب والقصص (الجديدة) ═══════════════════════════════════════════════
   نفس الرف: كل كتاب ليه عمق (وش + كعب + سُمك صفحات) مايل سنة، ومع الماوس
   بيلف ويواجهك بنعومة. التقييم قطع مايلة زي اللوجو. */

function Rating({ value }) {
  if (!value) return null
  return (
    <span className="qz3-rating" aria-label={`تقييم ${value} من 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} data-on={i < value} />
      ))}
    </span>
  )
}

function Book({ book }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const body = el.querySelector('.qz3-book-body')
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const rx = gsap.quickTo(body, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const ry = gsap.quickTo(body, 'rotationY', { duration: 0.6, ease: 'power3.out' })
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      ry(-24 + x * 40)
      rx(-y * 16)
    }
    const onLeave = () => {
      ry(-24)
      rx(0)
    }
    gsap.set(body, { rotationY: -24, transformPerspective: 900 })
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return (
    <article ref={ref} className="qz3-book" data-reveal>
      <div className="qz3-book-stage">
        <div className="qz3-book-body">
          <img src={book.cover} alt="" loading="lazy" className="qz3-book-cover" />
          <span className="qz3-book-name">{book.title}</span>
          <span className="qz3-book-spine" aria-hidden="true" />
          <span className="qz3-book-pages" aria-hidden="true" />
        </div>
      </div>
      <h3 className="qz3-book-title">{book.title}</h3>
      <p className="qz3-book-author">{book.author}</p>
      <p className="qz3-book-excerpt">{book.excerpt}</p>
      <Rating value={book.rating} />
    </article>
  )
}

export default function V3Books() {
  const rootRef = useRef(null)
  const reads = books.filter((b) => b.category !== 'قصة')
  const tales = books.filter((b) => b.category === 'قصة')
  useEffect(() => revealCuts(rootRef.current), [])
  return (
    <div ref={rootRef} className="qz3-books">
      <section className="qz3-page-head qz3-wrap" data-gl-bg="social" data-section-theme="dark">
        <p className="qz3-eyebrow">مساحة · مكتبة</p>
        <WipeText as="h1" className="qz3-title qz3-page-title" scroll={false} delay={0.2}>
          الكتب والقصص
        </WipeText>
        <WipeText className="qz3-page-lead" scroll={false} delay={0.35}>
          قراءات غيّرت طريقة الشوف، وقصص مكتوبة بلغة الصورة قبل ما تبقى كلام.
        </WipeText>
      </section>
      {reads.length > 0 && (
        <section className="qz3-wrap qz3-shelf" data-gl-bg="social">
          <Heading eyebrow="على الرف" title="قراءات" />
          <div className="qz3-shelf-grid">
            {reads.map((b) => (
              <Book key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
      {tales.length > 0 && (
        <section className="qz3-wrap qz3-shelf" data-gl-bg="stories">
          <Heading eyebrow="بقلم قاسم" title="قصص" />
          <div className="qz3-shelf-grid">
            {tales.map((b) => (
              <Book key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
