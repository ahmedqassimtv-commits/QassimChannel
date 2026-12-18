import { videos } from '../../data/videos.js'
import { YOUTUBE_CONFIG } from '../../data/youtubeConfig.js'
import { useCinema } from '../../components/qz/CinemaPlayer.jsx'
import { fmtDay } from '../../components/v4/Ui4.jsx'
import Reveal4 from '../../components/v4/Reveal4.jsx'

/* ══ أون إير: جدول عرض. كل اللي نزل بالترتيب، وأي سطر بيشتغل ═══════════════ */
export default function OnAir4() {
  const cinema = useCinema()
  return (
    <div className="q4-page">
      <header className="q4-page-head q4-wrap">
        <Reveal4 as="h1" className="q4-h1" mode="sweep" scroll={false}>أون إير</Reveal4>
        <p className="q4-lead">مساحة بتلمّ منشورات قاسم اليومية ومقتطفاته وآخر الحلقات، وبتتحدّث كل ما حاجة جديدة تطلع على الهوا.</p>
      </header>
      <section className="q4-wrap" aria-labelledby="q4-onair">
        <h2 id="q4-onair" className="q4-h2">
          على الهوا دلوقتي
        </h2>
        <ol className="q4-schedule">
          {videos.map((v, i) => (
            <li key={v.youtubeId}>
              <button type="button" onClick={() => cinema.open(v)}>
                <span className="q4-schedule-n">{i + 1}</span>
                <img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" loading="lazy" />
                <span className="q4-schedule-title">{v.title}</span>
                <span className="q4-schedule-meta">{v.category}</span>
                <span className="q4-schedule-meta">{fmtDay(v.date)}</span>
              </button>
            </li>
          ))}
        </ol>
        <a className="q4-btn q4-btn-main" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
          اشترك في القناة
        </a>
      </section>
    </div>
  )
}
