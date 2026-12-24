import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Award, Check, Sparkles } from 'lucide-react'
import { LOGO_PATH } from '../components/brand/BrandLogo.jsx'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { useCinema } from '../components/qz/CinemaPlayer.jsx'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { stories } from '../data/stories.js'
import { articles } from '../data/articles.js'
import { books } from '../data/books.js'
import { FIGURES } from '../data/figures.js'
import Tile, { Thumb } from './Tile.jsx'
import Roll from './Roll.jsx'
import { mountFluid } from './fluid.js'
import { mountHeroField } from './heroField.js'
import { useEdMotion } from './motion.js'
import { ALL, DESK, SECTIONS, SK, shot, sized, unsplash, yt } from './sections.js'
import { assetUrl } from '../utils/assets.js'

/* ══ الرئيسية: نفس صفحة EffectDraft الرئيسية بهوية قاسمز ═════════════════ */

const LOGO_W = 1483
const LOGO_H = 558
const AR_ = LOGO_H / LOGO_W
// أعمق نقطة جوه اللوجو (أكبر دايرة جوه حروفه): الزوم بيبقى حواليها، فالحروف بتطلع برّه الشاشة
const FX = 0.8857
const FY = 0.6613
const RF = 0.0369 // نص قطر الدايرة دي كنسبة من عرض اللوجو

export const More = ({ to, children }) => (
  <Link className="more" to={to}>
    <Roll>{children}</Roll> <ArrowLeft className="icon" aria-hidden="true" />
  </Link>
)

/* ── الافتتاحية: خريطة كنتور حيّة بلون واحد جوه لوجو قاسمز، واللوجو بيتفتح مع السكرول ── */
function Hero() {
  // ريفرش الصفحة: نبدأ من فوق دايمًا (مايرجعش لنص الافتتاحية واللوجو متكبّر)
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.__qzLenis?.scrollTo?.(0, { immediate: true })
    window.scrollTo(0, 0)
  }, [])
  const heroRef = useRef(null)
  const pinRef = useRef(null)
  const photoRef = useRef(null)
  const wallRef = useRef(null)
  const clipRef = useRef(null)
  const glowRef = useRef(null)
  // كلام الافتتاحية بيظهر بنفس حركة عناوين الموقع (شريط لون يكشفه وبعدين ينسحب)
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => pinRef.current?.querySelectorAll('.hero-copy .gsl').forEach((x) => x.classList.add('go'))))
    return () => cancelAnimationFrame(r)
  }, [])
  const figRef = useRef(null)
  const [fig, setFig] = useState(0)

  /* لما اللوجو يتفتح: كل ما الماوس يعدّي على حتة جديدة من الخريطة تظهر شخصية أثّرت
     في الصورة والحكاية، والكارت بيمشي ورا الماوس بنعومة. والنور الذهبي بيتبع الماوس فوق. */
  useEffect(() => {
    const pin = pinRef.current
    const glow = glowRef.current
    const card = figRef.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch = matchMedia('(hover: none)').matches
    let tx = innerWidth / 2
    let ty = innerHeight * 0.4
    let x = tx
    let y = ty
    let cell = -1
    let raf = 0
    let visible = true
    let auto = 0
    const loop = () => {
      const k = still ? 1 : 0.12
      x += (tx - x) * k
      y += (ty - y) * k
      glow.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      pin.style.setProperty('--mx', ((x / innerWidth) * 2 - 1).toFixed(3))
      pin.style.setProperty('--my', ((y / innerHeight) * 2 - 1).toFixed(3))
      const cw = card.offsetWidth || 320
      const ch = card.offsetHeight || 160
      const cx = touch ? innerWidth / 2 - cw / 2 : Math.min(innerWidth - cw - 16, Math.max(16, x - cw - 28))
      const cy = touch ? innerHeight * 0.18 : Math.min(innerHeight - ch - 16, Math.max(80, y - ch / 2))
      card.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`
      raf = visible && (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) ? requestAnimationFrame(loop) : 0
    }
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop)
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      tx = e.clientX
      ty = e.clientY
      const c = Math.floor((e.clientX / innerWidth) * 6) + 6 * Math.floor((e.clientY / innerHeight) * 4)
      if (c !== cell) {
        if (cell !== -1 && pin.dataset.figs === 'on') setFig((i) => (i + 1) % FIGURES.length)
        cell = c
      }
      kick()
    }
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting
      if (visible) kick()
    })
    io.observe(pin)
    addEventListener('pointermove', onMove, { passive: true })
    if (touch && !still) auto = setInterval(() => pin.dataset.figs === 'on' && setFig((i) => (i + 1) % FIGURES.length), 3600)
    kick()
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(auto)
      io.disconnect()
      removeEventListener('pointermove', onMove)
    }
  }, [])

  useEffect(() => {
    const hero = heroRef.current
    const pin = pinRef.current
    const photo = photoRef.current
    const wall = wallRef.current
    const clip = clipRef.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const startW = () => Math.min(innerWidth * (innerWidth < 760 ? 0.84 : 0.46), 640)
    let field = null
    let heroSpan = 1
    let heroTop = 0
    let targetP = 0
    let curP = 0
    let heroRaf = 0
    let lastT = 0
    const measure = () => {
      heroTop = hero.offsetTop
      heroSpan = Math.max(1, hero.offsetHeight - innerHeight)
    }
    const render = (p) => {
      const W = innerWidth
      const H = innerHeight
      const sw = startW()
      const sh = sw * AR_
      const cx = W / 2 + (FX - 0.5) * sw
      // على الموبايل اللوجو يطلع تحت النافبار، عشان العنوان ما يغطّيهوش
      const cy = W < 760 ? Math.max(78, H * 0.11) + FY * sh : H * 0.36 + (FY - 0.5) * sh
      const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy))
      const K = ((far / (RF * sw)) * 1.04 - 1) / 0.94 ** 2.4
      const size = sw * (1 + p ** 2.4 * K)
      photo.classList.toggle('open', RF * size > far)
      const k = size / LOGO_W
      clip.setAttribute('transform', `translate(${(cx - FX * size).toFixed(2)} ${(cy - FY * size * AR_).toFixed(2)}) scale(${k.toFixed(5)})`)
      pin.style.setProperty('--p', p.toFixed(3))
      document.documentElement.classList.toggle('qz-hero-live', p < 0.92)
      pin.dataset.figs = p > 0.74 && p < 0.97 ? 'on' : ''
      // الصورتين في أول الافتتاحية بس: بيبعدوا للجنب ويختفوا وانت بتدخل جوه اللوجو
      const sm = (a, b, x) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
        return t * t * (3 - 2 * t)
      }
      pin.style.setProperty('--out', sm(0.04, 0.4, p).toFixed(3))
      photo.dataset.ready = '1'
      field?.setProgress(p)
    }
    const loop = (t) => {
      const dt = Math.min(0.05, (t - (lastT || t)) / 1000)
      lastT = t
      curP += (targetP - curP) * (1 - Math.exp(-dt * 11))
      if (Math.abs(targetP - curP) < 0.0004) {
        curP = targetP
        heroRaf = 0
        lastT = 0
        render(curP)
        return
      }
      render(curP)
      heroRaf = requestAnimationFrame(loop)
    }
    const queue = () => {
      targetP = Math.min(1, Math.max(0, (scrollY - heroTop) / heroSpan))
      if (still) {
        curP = targetP
        render(curP)
        return
      }
      if (!heroRaf) {
        lastT = 0
        heroRaf = requestAnimationFrame(loop)
      }
    }

    field = mountHeroField(wall, { tint: '#E8C96A' })

    measure()
    const onResize = () => {
      measure()
      queue()
    }
    if (!still) addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', onResize)
    queue()
    curP = targetP
    render(curP)
    const io = new IntersectionObserver((es) => photo.classList.toggle('off', !es[0].isIntersecting))
    io.observe(hero)
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', onResize)
      cancelAnimationFrame(heroRaf)
      field.destroy()
      io.disconnect()
      document.documentElement.classList.remove('qz-hero-live')
    }
  }, [])

  return (
    <section className="hero" id="top" aria-label="قاسمز" ref={heroRef}>
      <svg className="hero-clip-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <clipPath id="qzHeroClip" clipPathUnits="userSpaceOnUse">
          <path ref={clipRef} d={LOGO_PATH} clipRule="evenodd" fillRule="evenodd" />
        </clipPath>
      </svg>
      <div className="hero-pin" id="heroPin" ref={pinRef}>
        <div className="hero-glow" ref={glowRef} aria-hidden="true" />
        <div className="hero-photo" id="heroPhoto" ref={photoRef}>
          <canvas className="hero-field" aria-hidden="true" ref={wallRef} />
        </div>
        <div className="hero-shade" />
        <div className="hero-copy">
          <h1 className="hero-h1">
            <span className="gsl" style={{ '--c': '#E8C96A', '--d': '250ms' }}>
              مساحة للصورة، والحكاية اللي وراها.
              <i className="bar" aria-hidden="true" />
            </span>
          </h1>
          <p>
            <span className="gsl" style={{ '--c': '#D08A5A', '--d': '520ms' }}>
              أفلام ووثائقيات، مراجعات صادقة، ومقالات عن الحاجات اللي بتخلّي المشاهدة تجربة متتنسيش.
              <i className="bar" aria-hidden="true" />
            </span>
          </p>
          <div className="row">
            <Link className="btn" to="/videos">
              <Roll>اكتشف الفيديوهات</Roll>
            </Link>
            <Link className="btn ghost" to="/articles">
              <Roll>اقرأ المقالات</Roll>
            </Link>
          </div>
        </div>
        {/* صورتين أحمد في وش بعض: بيدخلوا من الجنبين لما اللوجو يتفتح، وبيتحركوا مع الماوس */}
        <div className="hero-duo" aria-hidden="true">
          {[
            ['hd-l', assetUrl('/images/ed/ahmed-right.webp')],
            ['hd-r', assetUrl('/images/ed/ahmed-left.webp')],
          ].map(([c, src]) => (
            <div key={c} className={`hd ${c}`} style={{ '--src': `url(${src})` }}>
              <img src={src} alt="" width="705" height="1500" decoding="async" fetchPriority="high" />
              <i className="hd-tone" />
              <i className="hd-grain" />
            </div>
          ))}
        </div>
        <figure className="hero-fig" ref={figRef} aria-live="polite">
          <div key={fig} className="hero-fig-in">
            <span className="hf-y">
              {FIGURES[fig].y} · {FIGURES[fig].f}
            </span>
            <b className="hf-n">{FIGURES[fig].n}</b>
            <p className="hf-d">{FIGURES[fig].did}</p>
            {FIGURES[fig].prize && (
              <p className="hf-p">
                <Award aria-hidden="true" />
                {FIGURES[fig].prize}
              </p>
            )}
          </div>
        </figure>
        <div className="hero-end">
          <div className="wrap">
            <h2>ثمانية أقسام. قناة واحدة.</h2>
            <p>فيديوهات ومراجعات وحكايات ومقالات وأفكار، كلها من صنع قاسمز.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── الشريط: صفين من المحتوى ماشيين عكس بعض ── */
function Strip() {
  const ref = useRef(null)
  const half = Math.ceil(ALL.length / 2)
  // الماوس فوق الشريط: بيهدى بالراحة لحد ما يقف، وبيرجع يمشي بالراحة (مش وقفة مفاجئة)
  useEffect(() => {
    const sec = ref.current
    if (!sec || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let want = 1
    let rate = 1
    let raf = 0
    let last = 0
    const anims = () => [...sec.querySelectorAll('.marq')].flatMap((m) => m.getAnimations())
    const tick = (t) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000)
      last = t
      rate += (want - rate) * (1 - Math.exp(-dt * 3.2))
      if (Math.abs(want - rate) < 0.004) rate = want
      for (const a of anims()) a.playbackRate = rate
      raf = rate === want ? 0 : requestAnimationFrame(tick)
    }
    const to = (v) => {
      want = v
      if (!raf) {
        last = 0
        raf = requestAnimationFrame(tick)
      }
    }
    const enter = (e) => e.pointerType === 'mouse' && to(0)
    const leave = () => to(1)
    sec.addEventListener('pointerenter', enter)
    sec.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      sec.removeEventListener('pointerenter', enter)
      sec.removeEventListener('pointerleave', leave)
    }
  }, [])
  const chips = (xs) =>
    [0, 1, 2].flatMap((rep) =>
      xs.map((a) => {
        const s = SK[a.kind]
        return (
          <Link key={`${rep}-${a.kind}-${a.id}`} className="chip-app" style={{ '--c': s.c }} to={a.to || s.to} tabIndex={rep ? -1 : undefined} aria-hidden={rep ? 'true' : undefined}>
            <Thumb src={a.img} size={40} />
            {a.title}
          </Link>
        )
      }),
    )
  return (
    <section className="strip" aria-label="المحتوى" ref={ref}>
      <p>حلقات ومراجعات وحكايات ومقالات. قناة واحدة.</p>
      <div className="marq">{chips(ALL.slice(0, half))}</div>
      <div className="marq rev">{chips(ALL.slice(half))}</div>
    </section>
  )
}

/* ── الأقسام الرئيسية: الصورة بتتبع القسم اللي بتقرا عنه ── */
const latestVideo = videos.find((v) => v.type !== 'short') ?? videos[0]
const FLAG = [
  { k: 'videos', h: 'الحكاية بالصوت والصورة.', img: latestVideo ? yt(latestVideo.youtubeId, 'maxresdefault') : shot('desk.jpg'), cap: latestVideo ? `الفيديوهات · ${latestVideo.title}` : 'الفيديوهات', pts: ['وثائقيات وحلقات تحليلية بتتشاف بتأنّي', 'لقطات قصيرة من كواليس كل يوم', 'كل حلقة بتشتغل هنا من غير ما تسيب الموقع'] },
  { k: 'verdict', h: 'حُكم صادق على كل فيلم.', img: shot('verdict.jpg'), cap: 'الفِردِكت · حُكم السينما', pts: ['مراجعات للأفلام والمسلسلات بتقييم واضح', 'التصوير والصوت والقصة، كل حاجة ليها حُكمها', 'الإعلان والمراجعة في مكان واحد'] },
  { k: 'ideas', h: 'المسودات قبل ما تبقى حلقات.', img: shot('ideas.jpg'), cap: 'قاع الأفكار · دفتر المسودات', pts: ['دفاتر بتتفتح وتتقلّب صفحة صفحة', 'أفكار حلقات وتجارب بصرية لسه بتتكتب', 'اقترح فكرة وممكن تبقى الحلقة الجاية'] },
  { k: 'verdict', h: 'والمسلسلات ليها حُكمها.', img: shot('series.jpg'), cap: 'الفِردِكت · حُكم المسلسلات', pts: ['قراءات في المواسم والحلقات', 'من أول حلقة لآخر موسم', 'نفس الصدق، ونفس الميزان'] },
]
function Flag() {
  const secRef = useRef(null)
  const [cur, setCur] = useState(0)
  useEffect(() => {
    const sec = secRef.current
    const steps = [...sec.querySelectorAll('.step')]
    const so = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setCur(+e.target.dataset.i)), { rootMargin: '-45% 0px -45% 0px' })
    steps.forEach((s) => so.observe(s))
    return () => so.disconnect()
  }, [])
  return (
    <section className="flag sec" id="sections" aria-label="الأقسام الرئيسية" ref={secRef}>
      <div className="wrap">
        <p className="kicker reveal">الأقسام الرئيسية</p>
        <h2 className="reveal" style={{ maxWidth: 820, marginTop: 10 }}>
          كل قسم ليه هويته، وكلهم بيحكوا نفس الحكاية.
        </h2>
        <div className="grid">
          <div className="steps" id="steps">
            {FLAG.map((f, i) => {
              const s = SK[f.k]
              return (
                <article key={i} className={`step${cur === i ? ' on' : ''}`} data-i={i} style={{ '--c': s.c }}>
                  <span className="name">
                    <Tile s={s} size={36} />
                    {s.n}
                  </span>
                  <h3>{f.h}</h3>
                  <ul>
                    {f.pts.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <More to={s.to}>المزيد عن {s.n}</More>
                  <img className="mshot" src={f.img} alt={f.cap} loading="lazy" decoding="async" width="1440" height="900" style={{ display: 'none' }} />
                </article>
              )
            })}
          </div>
          <div className="frame" aria-hidden="true">
            <div className="shots" id="shots">
              {FLAG.map((f, i) => (
                <img key={f.k + f.cap} src={f.img} alt="" loading="lazy" decoding="async" width="1440" height="900" className={cur === i ? 'on' : undefined} />
              ))}
            </div>
            <span className="cap" id="shotCap">
              {FLAG[cur].cap}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── القناة: الشاشة بتقف وهي داخلة ── */
function Channel() {
  const stageRef = useRef(null)
  useEffect(() => {
    const stage = stageRef.current
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.style.setProperty('--t', 0)
      return undefined
    }
    let last = ''
    let q = false
    const tilt = () => {
      q = false
      const r = stage.getBoundingClientRect()
      const v = Math.min(1, Math.max(0, (r.top - innerHeight * 0.2) / (innerHeight * 0.7))).toFixed(3)
      if (v !== last) {
        last = v
        stage.style.setProperty('--t', v)
      }
    }
    const on = () => {
      if (!q) {
        q = true
        requestAnimationFrame(tilt)
      }
    }
    addEventListener('scroll', on, { passive: true })
    tilt()
    return () => removeEventListener('scroll', on)
  }, [])
  const feats = [
    ['وثائقيات', 'أفلام قصيرة عن المدن والناس والذاكرة، بتتصور بتأنّي.'],
    ['حلقات تحليلية', 'حديث عن اللقطة والإيقاع، والحاجات اللي الكلام مبيقولهاش.'],
    ['لقطات قصيرة', 'تفاصيل صغيرة من يوم طويل، زي ما الكاميرا شافتها.'],
    ['على الهوا', 'كل جديد بيوصل أون إير الأول، وبعدين بيتحط في مكانه.'],
  ]
  return (
    <section className="suite sec" id="channel" aria-label="القناة">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="kicker reveal">القناة</p>
            <h2 className="reveal" style={{ marginTop: 10 }}>
              مكان واحد لكل حلقة وحكاية ومراجعة.
            </h2>
            <p className="lead reveal">كل اللي بينزل على يوتيوب بيتشاف هنا، ومعاه المراجعات والمقالات والحكايات اللي ورا كل حلقة.</p>
          </div>
          <span className="mark reveal" data-speed=".14">
            <BrandLogo />
          </span>
        </div>
        <div className="stage" id="stage" ref={stageRef}>
          <div className="win">
            {latestVideo && (
              <img src={yt(latestVideo.youtubeId, 'maxresdefault')} alt={`آخر حلقة: ${latestVideo.title}`} loading="lazy" decoding="async" width="1280" height="720" />
            )}
          </div>
        </div>
        <div className="feat">
          {feats.map(([a, b]) => (
            <div key={a} className="reveal">
              <b>{a}</b>
              <span>{b}</span>
            </div>
          ))}
        </div>
        <div className="splash">
          <img className="reveal" src={assetUrl('/images/onair/cork-front-900.webp')} alt="بكرة فيلم من الفلين، رمز أون إير" loading="lazy" decoding="async" width="720" height="720" />
          <div className="reveal">
            <h3 style={{ fontSize: 'clamp(26px,3vw,38px)' }}>على يوتيوب، وهنا.</h3>
            <p className="lead">اشترك في القناة عشان كل حلقة جديدة توصلك أول ما تنزل، وتعالى هنا عشان الحكاية كاملة.</p>
            <div className="row" style={{ marginTop: 24 }}>
              <a className="btn" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
                <Roll>اشترك في القناة</Roll>
              </a>
              <Link className="btn ghost" to="/videos">
                <Roll>كل الفيديوهات</Roll>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── قاسم الافتراضي: بيكتب الطلب ويوريك النتيجة ── */
const PROMPTS = [
  ['شغّلّي آخر حلقة', latestVideo ? yt(latestVideo.youtubeId, 'maxresdefault') : shot('desk.jpg'), latestVideo ? `الفيديوهات · ${latestVideo.title}` : 'الفيديوهات'],
  [`إيه رأيك في ${reviews[0]?.titleAr || reviews[0]?.title || 'آخر مراجعة'}؟`, shot('verdict.jpg'), `الفِردِكت · ${reviews[0]?.titleAr || 'حُكم السينما'}`],
  ['وديني لقاع الأفكار', shot('ideas.jpg'), 'قاع الأفكار · دفتر المسودات'],
  ['عايز حكاية من الأرشيف', stories[0] ? sized(stories[0].image, 1400, 875) : shot('ideas.jpg'), stories[0] ? `الحكايات · ${stories[0].title}` : 'الحكايات'],
]
function Host() {
  const secRef = useRef(null)
  const [pi, setPi] = useState(0)
  const [typed, setTyped] = useState('')
  const [started, setStarted] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es[0].isIntersecting && (setStarted(true), io.disconnect()), { threshold: 0.3 })
    io.observe(secRef.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!started) return undefined
    const txt = PROMPTS[pi][0]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(txt)
      return undefined
    }
    let n = 0
    let t = 0
    const tick = () => {
      setTyped(txt.slice(0, ++n))
      if (n < txt.length) t = setTimeout(tick, 34)
      else t = setTimeout(() => setPi((pi + 1) % PROMPTS.length), 3200)
    }
    tick()
    return () => clearTimeout(t)
  }, [pi, started])
  return (
    <section className="ai sec" id="host" aria-label="قاسم الافتراضي" ref={secRef}>
      <div className="wrap">
        <p className="kicker reveal">قاسم الافتراضي</p>
        <h2 className="reveal" style={{ marginTop: 10, maxWidth: 860 }}>
          اطلبها بكلمة، وقاسم يوديك لها.
        </h2>
        <div className="grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="prompt reveal">
              <div className="typed" aria-live="polite">
                {typed}
              </div>
              <div className="bar">
                <span>{PROMPTS[pi][2]}</span>
                <button type="button" className="btn shine" style={{ minHeight: 36, padding: '0 16px', fontSize: 14 }} onClick={() => window.dispatchEvent(new CustomEvent('qz:host'))}>
                  <Sparkles className="icon" style={{ width: 16, height: 16 }} aria-hidden="true" />
                  <Roll>اسأل قاسم</Roll>
                </button>
              </div>
            </div>
            <div className="uses reveal">
              <span>بيشغّل الحلقات</span>
              <span>بيلاقي المراجعة</span>
              <span>بيوديك لأي قسم</span>
              <span>بيتكلم ويرد بصوته</span>
            </div>
          </div>
          <div>
            <div className="gens" id="gens">
              {PROMPTS.map((x, i) => (
                <img key={x[0]} src={x[1]} alt={x[2]} loading="lazy" decoding="async" className={i === pi ? 'on' : undefined} />
              ))}
            </div>
            <p className="note">{PROMPTS[pi][2]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── من أرشيف الحكايات: عناوين الحكايات بخطوط قاسمز، واحد ورا التاني ── */
const FONTS = [
  ['Thmanyah Display', 'ثمانية عرض', 'سيريف للعناوين'],
  ['Thmanyah Sans', 'ثمانية', 'بلا تذييل'],
  ['Thmanyah Text', 'ثمانية نص', 'سيريف للقراءة'],
]
function Specimen() {
  const [i, setI] = useState(0)
  const [show, setShow] = useState(true)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = setInterval(() => {
      setShow(false)
      setTimeout(() => {
        setI((x) => x + 1)
        setShow(true)
      }, 350)
    }, 2400)
    return () => clearInterval(id)
  }, [])
  const s = stories[i % stories.length]
  const f = FONTS[i % FONTS.length]
  return (
    <section className="fonts sec" id="stories" aria-label="الحكايات">
      <div className="wrap">
        <p className="kicker reveal">من أرشيف الحكايات</p>
        <h2 className="reveal" style={{ marginTop: 10, maxWidth: 880 }}>
          صور قديمة، وحكايات بتتحكي من أول وجديد.
        </h2>
        <p className="lead reveal">كل صورة من الأرشيف ليها حكاية: المكان والسنة والناس اللي كانوا فيها، مكتوبة عشان تتقري بهدوء.</p>
        <div className="spec reveal">
          <div className="word" style={{ opacity: show ? 1 : 0, fontFamily: `'${f[0]}', serif` }}>
            {s.title}
          </div>
          <div className="meta">
            <span>
              <b>{s.year}</b> · <span>{s.location}</span>
            </span>
            <span>
              {f[1]} · {f[2]}
            </span>
          </div>
        </div>
        <div className="row reveal">
          <Link className="btn" to="/stories">
            <Roll>كل الحكايات</Roll>
          </Link>
          <Link className="btn ghost" to="/articles">
            <Roll>المقالات</Roll>
          </Link>
          <Link className="btn ghost" to="/masaha/books">
            <Roll>المكتبة</Roll>
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ── كل المحتوى: فلاتر وكروت بتنوّر بلونها ── */
const KINDS = [['all', 'الكل'], ...SECTIONS.filter((s) => ALL.some((a) => a.kind === s.k)).map((s) => [s.k, s.n])]
export function ContentCards({ items, play }) {
  return items.map((a) => {
    const s = SK[a.kind]
    const inner = (
      <>
        <Thumb src={a.img} size={56} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <b>{a.title}</b>
          <span>{a.sub}</span>
        </div>
        <i>{a.cat}</i>
      </>
    )
    if (a.video)
      return (
        <button key={`${a.kind}-${a.id}`} type="button" className="app" style={{ '--c': s.c }} data-cat={a.kind} onClick={() => play(a.video)} data-qz-silent>
          {inner}
        </button>
      )
    return (
      <Link key={`${a.kind}-${a.id}`} className="app" style={{ '--c': s.c }} data-cat={a.kind} to={a.to}>
        {inner}
      </Link>
    )
  })
}
export function Filters({ kinds, value, onChange }) {
  return (
    <div className="filters reveal" role="group" aria-label="تصفية">
      {kinds.map(([k, n]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>
          {n}
        </button>
      ))}
    </div>
  )
}
function AllContent() {
  const cinema = useCinema()
  const [kind, setKind] = useState('all')
  const items = useMemo(() => ALL.filter((a) => kind === 'all' || a.kind === kind), [kind])
  return (
    <section className="all sec" id="all" aria-label="كل المحتوى">
      <div className="wrap">
        <p className="kicker reveal">كل المحتوى</p>
        <h2 className="reveal" style={{ marginTop: 10 }}>
          {ALL.length} حكاية، بشكل واحد.
        </h2>
        <p className="lead reveal">الحلقات والمراجعات والحكايات والمقالات والكتب في مكان واحد. اختار النوع، أو اتفرّج على الكل.</p>
        <Filters kinds={KINDS} value={kind} onChange={setKind} />
        <div className="apps" id="appGrid">
          <ContentCards items={items} play={(v) => cinema?.open?.(v)} />
        </div>
      </div>
    </section>
  )
}

/* ── بالأرقام: والصورة بتتلوّن مكان ما الماوس يعدّي ── */
export function FluidShot({ a, b, alt }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return undefined
    return mountFluid(ref.current)
  }, [])
  return (
    <div className="engine shot" data-fluid={b} ref={ref}>
      <img src={a} alt={alt} loading="lazy" decoding="async" width="1920" height="1280" crossOrigin="anonymous" />
    </div>
  )
}
function Numbers() {
  return (
    <section className="engine sec" id="numbers" aria-label="بالأرقام">
      <div className="wrap">
        <p className="kicker reveal">بالأرقام</p>
        <h2 className="reveal" style={{ marginTop: 10, maxWidth: 900 }}>
          بنصوّر بتأنّي، وبنكتب أكتر ما بنصوّر.
        </h2>
        <p className="lead reveal">كل حلقة وراها مراجعات ومقالات وحكايات. حرّك الماوس على الصورة تحت: الألوان بتظهر مكان ما تعدّي، ودوسة بتكشفها كلها.</p>
        <div className="facts">
          <div className="reveal">
            <b data-count={reviews.length}>{reviews.length}</b>
            <span>مراجعات في الفِردِكت</span>
          </div>
          <div className="reveal">
            <b data-count={articles.length}>{articles.length}</b>
            <span>مقالات مصوّرة</span>
          </div>
          <div className="reveal">
            <b>{stories.length}</b>
            <span>حكايات من الأرشيف</span>
          </div>
          <div className="reveal">
            <b>{videos.length}</b>
            <span>حلقات ولقطات على الهوا</span>
          </div>
        </div>
        <FluidShot a={DESK.mono} b={DESK.color} alt="كاميرا قديمة على مكتب خشب جنب شمعة" />
        <div className="row" style={{ marginTop: 40 }}>
          <Link className="btn ghost" to="/masaha/on-air">
            <Roll>أون إير</Roll>
          </Link>
          <Link className="btn ghost" to="/masaha/ahmed">
            <Roll>عن أحمد</Roll>
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ── ابدأ من هنا: أربع طرق للدخول، واشترك ── */
const PATHS = [
  ['أول مرة هنا؟', 'ابدأ بآخر حلقة', ['آخر وثائقي على القناة', 'وبعدها الحكاية اللي وراه', 'وقاسم الافتراضي يوديك لأي حاجة'], false, '/videos'],
  ['بتحب السينما', 'الفِردِكت', ['حُكم السينما وحُكم المسلسلات', 'تقييم واضح لكل عمل', 'الإعلان والمراجعة مع بعض'], true, '/verdict/movies'],
  ['بتحب القراية', 'المكتبة والمقالات', [`${articles.length} مقالات مصوّرة`, `${books.length} كتب وقصص`, 'رفوف ومجلدات في قاعة واحدة'], false, '/masaha/books'],
  ['بتحب الحكايات', 'الحكايات وقاع الأفكار', ['صور من الأرشيف وحكايتها', 'دفاتر المسودات', 'أفكار الحلقات الجاية'], false, '/stories'],
]
function Start() {
  return (
    <section className="plans sec" id="start" aria-label="ابدأ من هنا">
      <div className="wrap">
        <p className="kicker reveal">ابدأ من هنا</p>
        <h2 className="reveal" style={{ marginTop: 10 }}>
          اختار من فين تبدأ، أو خدها كلها.
        </h2>
        <p className="lead reveal">كل قسم بيوصلك للتاني. اختار اللي يشبهك، وكمّل من هناك.</p>
        <div className="cards">
          {PATHS.map(([a, b, xs, m, to]) => (
            <Link key={a} to={to} className={`plan${m ? ' main' : ''}`}>
              <h3>{a}</h3>
              <span className="price">{b}</span>
              <ul>
                {xs.map((x) => (
                  <li key={x}>
                    <Check className="icon" style={{ width: 16, height: 16 }} aria-hidden="true" />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
              <span style={{ marginTop: 'auto', fontSize: 14, color: 'var(--dim)' }}>ادخل القسم</span>
            </Link>
          ))}
        </div>
        <Subscribe />
      </div>
    </section>
  )
}
export function Subscribe() {
  return (
    <div className="wl reveal" id="subscribe">
      <div>
        <h3 style={{ fontSize: 'clamp(24px,2.6vw,32px)' }}>اشترك في القناة</h3>
        <p className="lead" style={{ marginTop: 10 }}>
          كل حلقة جديدة توصلك أول ما تنزل على يوتيوب.
        </p>
      </div>
      <div className="row">
        <a className="btn wlb" href={`${YOUTUBE_CONFIG.channelUrl}?sub_confirmation=1`} target="_blank" rel="noreferrer">
          <Roll>اشترك على يوتيوب</Roll>
        </a>
        <Link className="btn ghost" to="/videos">
          <Roll>كل الفيديوهات</Roll>
        </Link>
      </div>
    </div>
  )
}

export default function EdHome() {
  const root = useRef(null)
  useEdMotion(root, 'home')
  return (
    <div className="ed ed-page" dir="rtl" ref={root}>
      <Hero />
      <Strip />
      <Flag />
      <Channel />
      <Host />
      <Specimen />
      <AllContent />
      <Numbers />
      <Start />
    </div>
  )
}

export { unsplash }
