import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { videos as localVideos } from '../../data/videos.js'
import { YOUTUBE_CONFIG } from '../../data/youtubeConfig.js'
import { CinemaThumb, useCinema } from '../../components/qz/CinemaPlayer.jsx'
import WipeText from '../../components/motion3/WipeText.jsx'
import SlotText from '../../components/motion3/SlotText.jsx'
import Marquee from '../../components/motion3/Marquee.jsx'
import HorizontalGallery from '../../components/motion3/HorizontalGallery.jsx'
import { CutButton, Heading } from '../../components/v3/Bits.jsx'
import { revealCuts } from '../../engine/Reveal.js'

/* ══ الفيديوهات (الجديدة) ═════════════════════════════════════════════════
   نفس المحتوى ونفس الفلاتر: الحلقة الأحدث بعرض كبير (بتفتح شاشة السينما)،
   فلاتر بقطعة مايلة بتتزحلق، شبكة الحلقات بتظهر بقطعة مايلة، والشورتس في
   معرض أفقي متثبّت. /v3/videos/shorts = نفس الصفحة بفلتر الشورتس. */

const FILTERS = ['الكل', 'حلقات', 'وثائقيات', 'لقطات قصيرة']
const isShort = (v) => v.type === 'short' || v.category === 'لقطات قصيرة'

function VideoCard({ video, size = 'md', priority = false }) {
  const cinema = useCinema()
  return (
    <button type="button" className={`qz3-vcard qz3-vcard-${size}`} onClick={() => cinema.open(video)} data-reveal={size === 'md' ? '' : undefined}>
      <span className="qz3-vcard-media qz-cut">
        <CinemaThumb video={video} priority={priority} className="qz3-vcard-thumb" />
        <span className="qz3-play" aria-hidden="true">▶</span>
      </span>
      <span className="qz3-vcard-meta">
        <span className="qz3-vcard-cat">{video.category}</span>
        <span className="qz3-vcard-date">{video.date}</span>
      </span>
      <span className="qz3-vcard-title">
        <SlotText>{video.title}</SlotText>
      </span>
      {video.summary && <span className="qz3-vcard-sum">{video.summary}</span>}
    </button>
  )
}

function ShortCard({ video }) {
  const cinema = useCinema()
  return (
    <button type="button" className="qz3-short qz-cut" onClick={() => cinema.open(video)}>
      <span className="qz3-short-media" data-parallax>
        <CinemaThumb video={video} scope="short" className="qz3-short-thumb" />
      </span>
      <span className="qz3-short-title">{video.title}</span>
    </button>
  )
}

export default function V3Videos({ shorts = false }) {
  const navigate = useNavigate()
  const rootRef = useRef(null)
  const filtersRef = useRef(null)
  const markerRef = useRef(null)
  const gridRef = useRef(null)
  const [active, setActive] = useState(shorts ? 'لقطات قصيرة' : 'الكل')
  const [remote, setRemote] = useState([])

  useEffect(() => setActive(shorts ? 'لقطات قصيرة' : 'الكل'), [shorts])

  // أحدث فيديوهات القناة من الـ Worker لو متضبط، والمحلي احتياطي
  useEffect(() => {
    if (!YOUTUBE_CONFIG.workerFeedUrl) return undefined
    let ignore = false
    fetch(YOUTUBE_CONFIG.workerFeedUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ignore && Array.isArray(data?.items)) setRemote(data.items)
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [])

  const all = useMemo(() => {
    const ids = new Set(localVideos.map((v) => v.youtubeId))
    return [...remote.filter((v) => !ids.has(v.youtubeId)), ...localVideos]
  }, [remote])
  const longs = all.filter((v) => !isShort(v))
  const shortsList = all.filter(isShort)
  const featured = longs[0]
  const grid = active === 'الكل' ? longs.slice(1) : active === 'لقطات قصيرة' ? [] : longs.filter((v) => v.category === active)
  const showShorts = active === 'الكل' || active === 'لقطات قصيرة'

  const onFilter = (value) => {
    setActive(value)
    if (value === 'لقطات قصيرة' && !shorts) navigate('/v3/videos/shorts', { replace: true })
    else if (value !== 'لقطات قصيرة' && shorts) navigate('/v3/videos', { replace: true })
  }

  // القطعة المايلة تحت الفلتر النشط
  useEffect(() => {
    const move = (instant) => {
      const el = filtersRef.current?.querySelector('[aria-pressed="true"]')
      if (!el) return
      const pr = filtersRef.current.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      gsap.to(markerRef.current, { x: r.left - pr.left, width: r.width, duration: instant ? 0 : 0.55, ease: 'power4.inOut' })
    }
    move(false)
    const onR = () => move(true)
    window.addEventListener('resize', onR)
    document.fonts?.ready.then(onR)
    return () => window.removeEventListener('resize', onR)
  }, [active])

  // الشبكة بعد الفلتر: الكروت بتدخل بقطعة مايلة
  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll('.qz3-vcard')
    if (cards?.length)
      gsap.fromTo(
        cards,
        { clipPath: 'polygon(0% 100%, 100% 88%, 100% 100%, 0% 100%)', y: 30 },
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08, clearProps: 'clipPath,transform' },
      )
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 100)
    return () => window.clearTimeout(id)
  }, [active])

  useEffect(() => revealCuts(rootRef.current, '.qz3-vcard-lg'), [])

  return (
    <div ref={rootRef} className="qz3-videos">
      <section className="qz3-page-head qz3-wrap" data-gl-bg="videos" data-section-theme="dark">
        <p className="qz3-eyebrow">المكتبة المرئية</p>
        <WipeText as="h1" className="qz3-title qz3-page-title" scroll={false} delay={0.2}>
          الفيديوهات
        </WipeText>
        <WipeText className="qz3-lead qz3-page-lead" scroll={false} delay={0.35}>
          أفلام وثائقية، حلقات تحليلية، ولقطات قصيرة تتشاف بتأنٍ. اضغط على أي فيديو يفتح في شاشة السينما.
        </WipeText>
        <CutButton to={YOUTUBE_CONFIG.channelUrl} variant="ghost">
          القناة على يوتيوب
        </CutButton>
      </section>

      {featured && active === 'الكل' && (
        <section className="qz3-wrap qz3-featured" data-gl-bg="videos">
          <VideoCard video={featured} size="lg" priority />
        </section>
      )}

      <div className="qz3-filters-bar">
        <div ref={filtersRef} className="qz3-filters qz-cut" role="group" aria-label="تصفية الفيديوهات">
          <span ref={markerRef} className="qz3-filters-marker qz-cut" aria-hidden="true" />
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={active === f} onClick={() => onFilter(f)}>
              <SlotText>{f}</SlotText>
            </button>
          ))}
        </div>
      </div>

      {grid.length > 0 && (
        <section className="qz3-wrap qz3-vgrid" ref={gridRef} data-gl-bg="series">
          {grid.map((v) => (
            <VideoCard key={v.youtubeId} video={v} />
          ))}
        </section>
      )}
      {active !== 'الكل' && active !== 'لقطات قصيرة' && grid.length === 0 && (
        <p className="qz3-empty qz3-wrap">لسه مفيش فيديوهات في «{active}». قريب.</p>
      )}

      <Marquee text="اضغط وشوف · شاشة السينما · " className="qz3-band" reverse />

      {showShorts && shortsList.length > 0 && (
        <HorizontalGallery
          data-gl-bg="stories"
          data-section-theme="dark"
          head={
            <div className="qz3-wrap">
              <Heading eyebrow="أقل من دقيقة" title="اللقطات القصيرة" />
            </div>
          }
        >
          {shortsList.map((v) => (
            <ShortCard key={v.youtubeId} video={v} />
          ))}
        </HorizontalGallery>
      )}
    </div>
  )
}
