import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { articles, useArticle } from '../../data/articles.js'
import { fmtDate, fmtMinutes } from '../../components/qz/Kit.jsx'
import { assetUrl } from '../../utils/assets.js'
import WipeText from '../../components/motion3/WipeText.jsx'
import SlotText from '../../components/motion3/SlotText.jsx'
import { getLenis } from '../../engine/SmoothScroll.js'
import { toV3 } from '../../components/v3/routes.js'
import { ArticleCard } from './V3Articles.jsx'

/* ══ صفحة المقال (الجديدة) ════════════════════════════════════════════════
   العنوان بالمسحة، الغلاف بيتكشف بقطعة مايلة، شريط تقدّم بلون الثيم فوق،
   فهرس جانبي بيتابع العنوان اللي إنت فيه، والجمل المقتبسة بيتعلّم عليها
   بشريط الثيم (نفس المسحة) لما توصلها. */

const slugify = (text) =>
  String(text)
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .toLowerCase()
const textOf = (children) =>
  (Array.isArray(children) ? children : [children])
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? c : c?.props?.children ? textOf(c.props.children) : ''))
    .join('')

function H2({ children }) {
  return <h2 id={slugify(textOf(children))}>{children}</h2>
}
function H3({ children }) {
  return <h3 id={slugify(textOf(children))}>{children}</h3>
}
function Quote({ children }) {
  return <blockquote className="qz3-quote">{children}</blockquote>
}

function Progress() {
  const ref = useRef(null)
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (ref.current) ref.current.style.transform = `scaleX(${self.progress.toFixed(4)})`
      },
    })
    return () => st.kill()
  }, [])
  return createPortal(<div ref={ref} className="qz3-progress" aria-hidden="true" />, document.body)
}

export default function V3Article() {
  const { slug } = useParams()
  const article = useArticle(slug)
  const bodyRef = useRef(null)
  const coverRef = useRef(null)
  const [copied, setCopied] = useState(false)

  const headings = useMemo(() => {
    if (!article) return []
    return [...article.body.matchAll(/^(##|###)\s+(.+)$/gm)].map((m) => ({
      level: m[1].length,
      text: m[2].replace(/[*_`]/g, '').trim(),
      id: slugify(m[2].replace(/[*_`]/g, '')),
    }))
  }, [article])
  const [active, setActive] = useState(null)

  useEffect(() => {
    if (!headings.length) return undefined
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [headings])

  // الغلاف بقطعة مايلة + الاقتباسات بتتعلّم بالشريط
  useEffect(() => {
    if (!article || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const tws = []
    if (coverRef.current)
      tws.push(
        gsap.fromTo(
          coverRef.current,
          { clipPath: 'polygon(0% 100%, 100% 80%, 100% 100%, 0% 100%)' },
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.2, ease: 'power4.inOut', delay: 0.4 },
        ),
      )
    bodyRef.current?.querySelectorAll('.qz3-quote').forEach((q) => {
      tws.push(
        gsap.fromTo(q, { '--qz-mark': 0 }, { '--qz-mark': 1, duration: 0.9, ease: 'power3.inOut', scrollTrigger: { trigger: q, start: 'top 80%', once: true } }),
      )
    })
    return () => tws.forEach((t) => (t.scrollTrigger?.kill(), t.kill()))
  }, [article])

  if (!article)
    return (
      <section className="qz3-page-head qz3-wrap" data-gl-bg="articles">
        <WipeText as="h1" className="qz3-title" scroll={false}>
          المقال ده مش موجود.
        </WipeText>
        <Link to="/v3/articles" className="qz3-more qz-cut">
          <SlotText>كل المقالات</SlotText>
        </Link>
      </section>
    )

  const others = articles.filter((a) => a.slug !== article.slug).slice(0, 3)
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: article.title, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      }
    } catch {
      /* الزائر لغى المشاركة */
    }
  }

  return (
    <article className="qz3-article" key={article.slug}>
      <Progress />
      <header className="qz3-article-head qz3-wrap" data-gl-bg="articles" data-section-theme="dark">
        <Link to="/v3/articles" className="qz3-back">
          <SlotText>→ كل المقالات</SlotText>
        </Link>
        <p className="qz3-eyebrow">{article.category}</p>
        <WipeText as="h1" className="qz3-title qz3-article-title" scroll={false} delay={0.15}>
          {article.title}
        </WipeText>
        {article.excerpt && (
          <WipeText className="qz3-page-lead" scroll={false} delay={0.3}>
            {article.excerpt}
          </WipeText>
        )}
        <p className="qz3-article-meta">
          <span>{fmtDate(article.date)}</span>
          <span aria-hidden="true">·</span>
          <span>{fmtMinutes(article.minutes)}</span>
          <button type="button" className="qz3-more qz-cut" onClick={share}>
            <SlotText>{copied ? 'اتنسخ الرابط' : 'شارك'}</SlotText>
          </button>
        </p>
      </header>

      {article.cover && (
        <div ref={coverRef} className="qz3-article-cover qz3-wrap">
          <img src={article.cover} alt="" />
        </div>
      )}

      <div className="qz3-article-grid qz3-wrap" data-gl-bg="articles">
        <div ref={bodyRef} className="qz3-prose" dir="rtl">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              blockquote: Quote,
              h2: H2,
              h3: H3,
              img: ({ src = '', alt = '' }) => <img src={src.startsWith('/') ? assetUrl(src) : src} alt={alt} loading="lazy" />,
              a: ({ href, children }) => {
                if (href?.startsWith('/') && !href.startsWith('//')) {
                  const v3 = toV3(href)
                  return v3 ? <Link to={v3}>{children}</Link> : <a href={href}>{children}</a>
                }
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                )
              },
            }}
          >
            {article.body}
          </ReactMarkdown>
          {article.tags.length > 0 && (
            <div className="qz3-tags">
              {article.tags.map((t) => (
                <span key={t} className="qz-cut">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        {headings.length > 1 && (
          <aside className="qz3-toc">
            <nav aria-label="محتويات المقال">
              <p>في المقال</p>
              {headings.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  data-active={active === h.id ? 'true' : undefined}
                  style={{ paddingInlineStart: h.level === 3 ? 26 : 14 }}
                  onClick={(e) => {
                    e.preventDefault()
                    const el = document.getElementById(h.id)
                    const lenis = getLenis()
                    if (lenis) lenis.scrollTo(el, { offset: -110 })
                    else el?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  {h.text}
                </a>
              ))}
            </nav>
          </aside>
        )}
      </div>

      {others.length > 0 && (
        <section className="qz3-wrap qz3-more-reads" data-gl-bg="series">
          <p className="qz3-eyebrow">اقرأ كمان</p>
          <div className="qz3-grid3">
            {others.map((a) => (
              <ArticleCard key={a.slug} a={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
