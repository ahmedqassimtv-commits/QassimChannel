import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { articles, useArticle } from '../../data/articles.js'
import { fmtMinutes } from '../../components/qz/Kit.jsx'
import { assetUrl } from '../../utils/assets.js'
import { fmtDay } from '../../components/v4/Ui4.jsx'
import { toV4 } from '../../components/v4/routes.js'
import { ArticleRow } from './Home4.jsx'

/* ══ صفحة المقال: قراية مريحة (سطر ~68 حرف، تباعد 2) + فهرس جانبي ════════ */
const slugify = (t) =>
  String(t)
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .toLowerCase()
const textOf = (ch) =>
  (Array.isArray(ch) ? ch : [ch])
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? c : c?.props?.children ? textOf(c.props.children) : ''))
    .join('')
const H2 = ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>
const H3 = ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>

export default function Article4() {
  const { slug } = useParams()
  const a = useArticle(slug)
  const [active, setActive] = useState(null)
  const heads = useMemo(
    () =>
      a
        ? [...a.body.matchAll(/^(##|###)\s+(.+)$/gm)].map((m) => ({
            level: m[1].length,
            text: m[2].replace(/[*_`]/g, '').trim(),
            id: slugify(m[2].replace(/[*_`]/g, '')),
          }))
        : [],
    [a],
  )
  useEffect(() => {
    if (!heads.length) return undefined
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-20% 0px -70% 0px' })
    heads.forEach((h) => {
      const el = document.getElementById(h.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [heads])

  if (!a)
    return (
      <div className="q4-page q4-wrap">
        <h1 className="q4-h1">المقال ده مش موجود</h1>
        <Link className="q4-link" to="/v4/articles">
          ارجع للمقالات
        </Link>
      </div>
    )
  const others = articles.filter((x) => x.slug !== a.slug).slice(0, 3)

  return (
    <article className="q4-page" key={a.slug}>
      <header className="q4-wrap q4-article-head">
        <Link className="q4-link" to="/v4/articles">
          كل المقالات
        </Link>
        <p className="q4-arow-cat">{a.category}</p>
        <h1 className="q4-h1 q4-article-title">{a.title}</h1>
        {a.excerpt && <p className="q4-lead">{a.excerpt}</p>}
        <p className="q4-arow-meta">
          {fmtDay(a.date)}، {fmtMinutes(a.minutes)}
        </p>
      </header>
      {a.cover && (
        <figure className="q4-wrap q4-article-cover">
          <img src={a.cover} alt="" />
        </figure>
      )}
      <div className="q4-wrap q4-article-grid">
        <div className="q4-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: H2,
              h3: H3,
              img: ({ src = '', alt = '' }) => <img src={src.startsWith('/') ? assetUrl(src) : src} alt={alt} loading="lazy" />,
              a: ({ href, children }) => {
                if (href?.startsWith('/') && !href.startsWith('//')) {
                  const v4 = toV4(href)
                  return v4 ? <Link to={v4}>{children}</Link> : <a href={href}>{children}</a>
                }
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                )
              },
            }}
          >
            {a.body}
          </ReactMarkdown>
          {a.tags.length > 0 && (
            <ul className="q4-tags" aria-label="وسوم">
              {a.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
        {heads.length > 1 && (
          <nav className="q4-toc" aria-label="في المقال">
            <p>في المقال</p>
            {heads.map((h) => (
              <a
                key={h.id}
                href={`#${h.id}`}
                aria-current={active === h.id ? 'true' : undefined}
                style={{ paddingInlineStart: h.level === 3 ? 24 : 12 }}
              >
                {h.text}
              </a>
            ))}
          </nav>
        )}
      </div>
      {others.length > 0 && (
        <section className="q4-section q4-wrap" aria-labelledby="q4-more">
          <h2 id="q4-more" className="q4-h2">
            اقرأ كمان
          </h2>
          <ul className="q4-alist">
            {others.map((x) => (
              <li key={x.slug}>
                <ArticleRow a={x} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
