import { useState } from 'react'
import { videos } from '../../data/videos.js'
import { YOUTUBE_CONFIG } from '../../data/youtubeConfig.js'
import { useCinema } from '../../components/qz/CinemaPlayer.jsx'
import { YtImg, fmtDay } from '../../components/v4/Ui4.jsx'
import { EpisodeCard } from './Home4.jsx'
import Reveal4 from '../../components/v4/Reveal4.jsx'

/* ══ الفيديوهات ═══════════════════════════════════════════════════════════ */
const FILTERS = ['الكل', 'حلقات', 'وثائقيات', 'لقطات قصيرة']
const isShort = (v) => v.type === 'short' || v.category === 'لقطات قصيرة'

export default function Videos4() {
  const cinema = useCinema()
  const [f, setF] = useState('الكل')
  const longs = videos.filter((v) => !isShort(v))
  const shorts = videos.filter(isShort)
  const featured = longs[0]
  const grid = f === 'الكل' ? longs.slice(1) : f === 'لقطات قصيرة' ? [] : longs.filter((v) => v.category === f)
  const showShorts = f === 'الكل' || f === 'لقطات قصيرة'

  return (
    <div className="q4-page">
      <header className="q4-page-head q4-wrap">
        <Reveal4 as="h1" className="q4-h1" mode="sweep" scroll={false}>الفيديوهات</Reveal4>
        <p className="q4-lead">أفلام وثائقية، حلقات تحليلية، ولقطات قصيرة تتشاف بتأنٍ. اضغط على أي فيديو يفتح في شاشة السينما.</p>
        <a className="q4-link" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
          القناة على يوتيوب
        </a>
      </header>

      <div className="q4-wrap q4-filters" role="group" aria-label="نوع الفيديو">
        {FILTERS.map((x) => (
          <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(x)}>
            {x}
          </button>
        ))}
      </div>

      {featured && f === 'الكل' && (
        <section className="q4-wrap q4-feature" aria-label="أحدث حلقة">
          <button type="button" className="q4-feature-media" onClick={() => cinema.open(featured)} aria-label={`شاهد ${featured.title}`}>
            <YtImg id={featured.youtubeId} eager hd />
            <span className="q4-ep-play q4-ep-play-lg" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            </span>
          </button>
          <div className="q4-feature-text">
            <h2 className="q4-h2">{featured.title}</h2>
            {featured.summary && <p className="q4-lead">{featured.summary}</p>}
            <p className="q4-ep-meta">
              {featured.category}
              <span aria-hidden="true">،</span> {fmtDay(featured.date)}
            </p>
          </div>
        </section>
      )}

      {grid.length > 0 && (
        <ul className="q4-wrap q4-grid" aria-label="الحلقات">
          {grid.map((v) => (
            <li key={v.youtubeId}>
              <EpisodeCard v={v} />
            </li>
          ))}
        </ul>
      )}
      {f !== 'الكل' && f !== 'لقطات قصيرة' && grid.length === 0 && (
        <p className="q4-wrap q4-empty">
          لسه مفيش فيديوهات في «{f}».{' '}
          <button type="button" className="q4-link" onClick={() => setF('الكل')}>
            اعرض الكل
          </button>
        </p>
      )}

      {showShorts && shorts.length > 0 && (
        <section className="q4-section q4-wrap" aria-labelledby="q4-shorts">
          <h2 id="q4-shorts" className="q4-h2">
            اللقطات القصيرة
          </h2>
          <ul className="q4-shorts">
            {shorts.map((v) => (
              <li key={v.youtubeId}>
                <button type="button" className="q4-short" onClick={() => cinema.open(v)}>
                  <img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
                  <span>{v.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
