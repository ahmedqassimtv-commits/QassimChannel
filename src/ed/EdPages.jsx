import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ChevronLeft, ChevronRight, Play, Star, X } from 'lucide-react'
import { useCinema } from '../components/qz/CinemaPlayer.jsx'
import { fmtDate, fmtMinutes } from '../components/qz/Kit.jsx'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { videos } from '../data/videos.js'
import { stories } from '../data/stories.js'
import { articles, useArticle } from '../data/articles.js'
import { books } from '../data/books.js'
import NotFound from '../pages/NotFound.jsx'
import Tile, { Thumb } from './Tile.jsx'
import Roll from './Roll.jsx'
import { mountFluid } from './fluid.js'
import { useEdMotion } from './motion.js'
import { ALL, DESK, SECTIONS, SK, sized, yt } from './sections.js'
import { ContentCards, Filters, FluidShot, More, Subscribe } from './EdHome.jsx'

/* ══ الصفحات الداخلية بنظام EffectDraft ══════════════════════════════════
   كل صفحة: رأس (phero) بكلام صغير وعنوان بكشف بيضاوي وفقرة، وبعدين أقسام
   من نفس مكونات الرئيسية. الحركات في كل صفحة بتاخد لون القسم (--acc). */

export function Page({ k, children }) {
  const root = useRef(null)
  useEdMotion(root, k)
  return (
    <div className="ed ed-page" dir="rtl" ref={root}>
      {children}
    </div>
  )
}

export function Phero({ kicker, title, lead, children, noise = false, crumbs, accent }) {
  const ref = useRef(null)
  useEffect(() => (noise ? mountFluid(ref.current) : undefined), [noise])
  return (
    <section className="phero" data-noise={noise ? '' : undefined} ref={ref} style={accent ? { '--acc': accent, '--mc': accent } : undefined}>
      <div className="wrap">
        {crumbs}
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  )
}

/* معرض بأزرار السابق والتالي (صح في العربي) */
function Gallery({ items, onPick }) {
  const ref = useRef(null)
  const step = (d) => {
    const g = ref.current
    g.scrollBy({ left: d * g.clientWidth * 0.86 * -1, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return (
    <>
      <div className="gnav">
        <button type="button" aria-label="السابق" onClick={() => step(-1)}>
          <ChevronRight className="icon" aria-hidden="true" />
        </button>
        <button type="button" aria-label="التالي" onClick={() => step(1)}>
          <ChevronLeft className="icon" aria-hidden="true" />
        </button>
      </div>
      <div
        className="gallery"
        tabIndex={0}
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(1)
          if (e.key === 'ArrowRight') step(-1)
        }}
      >
        {items.map((it, i) => (
          <figure key={it.src || it.cap}>
            <div className="shot" role={onPick ? 'button' : undefined} tabIndex={onPick ? 0 : undefined} onClick={onPick ? () => onPick(i) : undefined} onKeyDown={onPick ? (e) => e.key === 'Enter' && onPick(i) : undefined} style={{ cursor: onPick ? 'pointer' : undefined }}>
              <img src={it.src} alt={it.cap} loading="lazy" decoding="async" width="1440" height="810" />
            </div>
            <figcaption>{it.cap}</figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}

/* باقي الأقسام: كروت بالبلاطة */
export function MoreSections({ not, title = 'كمان من قاسمز' }) {
  return (
    <section className="all sec">
      <div className="wrap">
        <p className="kicker reveal">الأقسام</p>
        <h2 className="reveal" style={{ marginTop: 10 }}>
          {title}
        </h2>
        <div className="apps">
          {SECTIONS.filter((s) => s.k !== not)
            .slice(0, 4)
            .map((s) => (
              <Link key={s.k} className="app" to={s.to} style={{ '--c': s.c }}>
                <Tile s={s} size={48} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b>{s.n}</b>
                  <span>{s.d}</span>
                </div>
              </Link>
            ))}
        </div>
        <div className="row" style={{ marginTop: 32 }}>
          <More to="/">كل الأقسام</More>
        </div>
      </div>
    </section>
  )
}

/* ── الفيديوهات ── */
export function EdVideos({ shorts = false }) {
  const cinema = useCinema()
  const cats = useMemo(() => [['all', 'الكل'], ...[...new Set(videos.map((v) => v.category))].map((c) => [c, c])], [])
  const [cat, setCat] = useState(shorts ? 'لقطات قصيرة' : 'all')
  const items = ALL.filter((a) => a.kind === 'videos' && (cat === 'all' || a.cat === cat))
  const latest = videos.find((v) => v.type !== 'short') ?? videos[0]
  return (
    <Page k="videos">
      <Phero kicker="الفيديوهات" title="حكايات بالصوت والصورة." lead="وثائقيات وحلقات تحليلية ولقطات قصيرة. دوس على أي حلقة وتشتغل هنا من غير ما تسيب الموقع.">
        <div className="row">
          <button type="button" className="btn" onClick={() => latest && cinema?.open?.(latest)} data-qz-silent>
            <Play className="icon" style={{ width: 16, height: 16, fill: 'currentColor' }} aria-hidden="true" />
            <Roll>شغّل آخر حلقة</Roll>
          </button>
          <a className="btn ghost" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
            <Roll>القناة على يوتيوب</Roll>
          </a>
        </div>
      </Phero>
      <section>
        <div className="wrap">
          <Gallery items={videos.map((v) => ({ src: yt(v.youtubeId, v.type === 'short' ? 'hqdefault' : 'maxresdefault'), cap: `${v.title} · ${v.category}` }))} onPick={(i) => cinema?.open?.(videos[i])} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <p className="kicker reveal">الحلقات</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            كل اللي نزل على القناة.
          </h2>
          <Filters kinds={cats} value={cat} onChange={setCat} />
          <div className="apps">
            <ContentCards items={items} play={(v) => cinema?.open?.(v)} />
          </div>
        </div>
      </section>
      <MoreSections not="videos" />
      <section className="sec plans" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Subscribe />
        </div>
      </section>
    </Page>
  )
}

/* ── الحكايات ── */
export function EdStories() {
  const [open, setOpen] = useState(-1)
  return (
    <Page k="stories">
      <Phero kicker="الحكايات" title="صور قديمة، وحكايتها كاملة." lead="من أرشيف الصور: المكان والسنة والناس اللي كانوا فيها. دوس على أي صورة وتتفتح الحكاية." />
      <section>
        <div className="wrap">
          <Gallery items={stories.map((s) => ({ src: sized(s.image, 1440, 810), cap: `${s.title} · ${s.year} · ${s.location}` }))} onPick={setOpen} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <p className="kicker reveal">الأرشيف</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            كل الحكايات بالترتيب.
          </h2>
          <ol className="rows">
            {stories.map((s, i) => (
              <li key={s.id}>
                <button type="button" className="row" onClick={() => setOpen(i)}>
                  <span className="rn num">{String(i + 1).padStart(2, '0')}</span>
                  <b>{s.title}</b>
                  <span className="rc">{s.location}</span>
                  <span className="rd num">{s.year}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <MoreSections not="stories" />
      {open >= 0 && <Reader i={open} setI={setOpen} />}
    </Page>
  )
}

function Reader({ i, setI }) {
  const ref = useRef(null)
  const s = stories[i]
  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
    return () => d.open && d.close()
  }, [])
  const go = (d) => setI((i + d + stories.length) % stories.length)
  return (
    <dialog
      ref={ref}
      className="ed-reader"
      aria-label={s.title}
      onCancel={(e) => {
        e.preventDefault()
        setI(-1)
      }}
      onClick={(e) => e.target === e.currentTarget && setI(-1)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          setI(-1)
        }
        if (e.key === 'ArrowLeft') go(1)
        if (e.key === 'ArrowRight') go(-1)
      }}
    >
      <div className="ed-reader-card" key={s.id}>
        <button type="button" className="ed-reader-x" aria-label="إغلاق" onClick={() => setI(-1)}>
          <X aria-hidden="true" />
        </button>
        <img src={sized(s.image, 1400, 900)} alt={s.title} loading="eager" decoding="async" />
        <div className="ed-reader-text">
          <p className="ed-reader-meta">
            {s.year} · {s.era} · {s.location}
          </p>
          <h2>{s.title}</h2>
          <p className="ed-reader-cap">{s.caption}</p>
          <p className="ed-reader-body">{s.story}</p>
          <div className="ed-reader-nav">
            <button type="button" className="btn ghost" onClick={() => go(-1)}>
              <Roll>الحكاية اللي فاتت</Roll>
            </button>
            <button type="button" className="btn" onClick={() => go(1)}>
              <Roll>الحكاية اللي بعدها</Roll>
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}

/* ── المقالات ── */
export function EdArticles() {
  const cats = useMemo(() => [['all', 'الكل'], ...[...new Set(articles.map((a) => a.category))].map((c) => [c, c])], [])
  const [cat, setCat] = useState('all')
  const items = ALL.filter((a) => a.kind === 'articles' && (cat === 'all' || a.cat === cat))
  const top = articles[0]
  return (
    <Page k="articles">
      <Phero kicker="المقالات" title="قراءات عن الصورة والسينما." lead="مقالات طويلة ومتأنية عن الصورة والسينما وذاكرة المدن، معاها صور بتتقري زي ما بتتقري الكلمات." />
      {top && (
        <section className="sec suite" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="splash" style={{ marginTop: 0 }}>
              <div className="shot">
                <img src={top.cover} alt={top.title} loading="lazy" decoding="async" width="1440" height="900" />
              </div>
              <div>
                <p className="kicker reveal">
                  {top.category} · {fmtDate(top.date)}
                </p>
                <h2 className="reveal" style={{ fontSize: 'clamp(28px,3.4vw,44px)', marginTop: 10 }}>
                  {top.title}
                </h2>
                <p className="lead reveal">{top.excerpt}</p>
                <div className="row" style={{ marginTop: 24 }}>
                  <Link className="btn" to={`/articles/${top.slug}`}>
                    <Roll>اقرا المقال</Roll>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      <section className="all sec">
        <div className="wrap">
          <p className="kicker reveal">كل المقالات</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            {articles.length} مقالات مصوّرة.
          </h2>
          <Filters kinds={cats} value={cat} onChange={setCat} />
          <div className="apps">
            <ContentCards items={items} />
          </div>
        </div>
      </section>
      <MoreSections not="articles" />
    </Page>
  )
}

/* ── مقال واحد ── */
const slugOf = (t) => String(t).trim().replace(/\s+/g, '-')
function ArticleH2({ children }) {
  const text = String(Array.isArray(children) ? children.join('') : children)
  return (
    <h2 id={slugOf(text)} className="lg-h">
      {children}
    </h2>
  )
}
export function EdArticle() {
  const { slug } = useParams()
  const a = useArticle(slug)
  const toc = useMemo(() => (a ? [...a.body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()) : []), [a])
  if (!a) return <NotFound />
  const others = ALL.filter((x) => x.kind === 'articles' && x.id !== a.slug).slice(0, 4)
  return (
    <Page k="articles">
      <Phero
        kicker={`${a.category} · ${fmtDate(a.date)} · ${fmtMinutes(a.minutes)}`}
        title={a.title}
        lead={a.excerpt}
        crumbs={
          <div className="crumbs">
            <Link to="/articles">المقالات</Link>
            <span>/</span>
            <span>{a.title}</span>
          </div>
        }
      />
      <section>
        <div className="wrap">
          <div className="shot">
            <img src={a.cover} alt={a.title} width="1440" height="810" loading="eager" decoding="async" />
          </div>
        </div>
      </section>
      <section className="sec lg">
        <div className="wrap lg-grid">
          {toc.length > 0 ? (
            <nav className="lg-toc" aria-label="في المقال">
              <ol>
                {toc.map((t) => (
                  <li key={t}>
                    <a href={`#${slugOf(t)}`}>{t}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <span />
          )}
          <article className="lg-body ed-md">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h2: ArticleH2 }}>
              {a.body}
            </ReactMarkdown>
          </article>
        </div>
      </section>
      <section className="all sec">
        <div className="wrap">
          <p className="kicker reveal">المقالات</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            اقرا كمان.
          </h2>
          <div className="apps">
            <ContentCards items={others} />
          </div>
        </div>
      </section>
    </Page>
  )
}

/* ── الكتب ── */
export function EdBooks() {
  return (
    <Page k="books">
      <Phero kicker="الكتب" title="قراءات وقصص." lead="كتب عن الصورة والبطء والحكايات، وقصص قصيرة من ورا الكاميرا." />
      <section className="all" style={{ padding: '0 0 clamp(80px,12vw,160px)', background: 'none' }}>
        <div className="wrap">
          <div className="apps">
            {books.map((b) => (
              <article key={b.id} className="app" style={{ '--c': SK.books.c }}>
                <Thumb src={b.cover} size={72} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b>{b.title}</b>
                  <span>{b.author}</span>
                  <span>{b.excerpt}</span>
                </div>
                <i>
                  {b.rating ? (
                    <span className="ed-stars" aria-label={`${b.rating} من 5`}>
                      {Array.from({ length: 5 }, (_, j) => (
                        <Star key={j} className={j < b.rating ? 'on' : ''} aria-hidden="true" />
                      ))}
                    </span>
                  ) : (
                    b.category
                  )}
                </i>
              </article>
            ))}
          </div>
        </div>
      </section>
      <MoreSections not="books" />
    </Page>
  )
}

/* ── أون إير ── */
export function EdOnAir() {
  const cinema = useCinema()
  const latest = videos.find((v) => v.type !== 'short') ?? videos[0]
  return (
    <Page k="onair">
      <Phero noise accent="#F3743F" kicker="أون إير" title="على الهوا، كل يوم." lead="مساحة بتلمّ منشورات قاسم اليومية ومقتطفاته وآخر الحلقات، وبتتحدّث كل ما حاجة جديدة تطلع على الهوا.">
        <div className="row">
          <button type="button" className="btn" onClick={() => latest && cinema?.open?.(latest)} data-qz-silent>
            <Roll>شغّل آخر حلقة</Roll>
          </button>
          <a className="btn ghost" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
            <Roll>القناة على يوتيوب</Roll>
          </a>
        </div>
      </Phero>
      <section className="engine" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <div className="facts" style={{ marginTop: 0 }}>
            <div>
              <b>{videos.length}</b>
              <span>حلقات ولقطات على الهوا</span>
            </div>
            <div>
              <b>{videos.filter((v) => v.type !== 'short').length}</b>
              <span>حلقات طويلة</span>
            </div>
            <div>
              <b>{videos.filter((v) => v.type === 'short').length}</b>
              <span>لقطات قصيرة</span>
            </div>
            <div>
              <b>1</b>
              <span>قناة على يوتيوب</span>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <p className="kicker reveal">آخر ما نزل</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            كل اللي نزل على الهوا، بالترتيب.
          </h2>
          <ol className="rows">
            {videos.map((v, i) => (
              <li key={v.id}>
                <button type="button" className="row" onClick={() => cinema?.open?.(v)} data-qz-silent>
                  <span className="rn num">{String(i + 1).padStart(2, '0')}</span>
                  <b>{v.title}</b>
                  <span className="rc">{v.category}</span>
                  <span className="rd num">{fmtDate(v.date)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="sec alt">
        <div className="wrap">
          <p className="kicker reveal">إزاي بيشتغل</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            من الكاميرا للهوا.
          </h2>
          <div className="cards3">
            <div>
              <b>كل يوم</b>
              <span>منشور أو مقتطف جديد من الكواليس، قبل ما يبقى حلقة.</span>
            </div>
            <div>
              <b>كل أسبوع</b>
              <span>حلقة أو وثائقي على القناة، بيوصل هنا أول ما ينزل.</span>
            </div>
            <div>
              <b>بعدين في مكانه</b>
              <span>كل حاجة بتتنقل لقسمها: الفيديوهات أو الفِردِكت أو الحكايات.</span>
            </div>
          </div>
          <FluidShot a={DESK.mono} b={DESK.color} alt="كاميرا قديمة على مكتب خشب جنب شمعة" />
        </div>
      </section>
      <section className="sec plans">
        <div className="wrap">
          <Subscribe />
        </div>
      </section>
    </Page>
  )
}
