/* بلاطة القسم: نفس بلاطة برامج EffectDraft (مربع بزوايا 22.3% بلون القسم،
   حافة بيضا خفيفة، والرمز غامق فوقها جوه .gl عشان يطفو مع الماوس).
   الرمز هنا أيقونة القسم. */
export default function Tile({ s, size = 56, className = '' }) {
  const Icon = s.icon
  return (
    <svg className={`tile ${className}`} width={size} height={size} viewBox="0 0 1024 1024" aria-hidden="true">
      <rect width="1024" height="1024" rx="228" fill={s.c} />
      <rect width="1024" height="1024" rx="228" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="8" />
      <g className="gl">
        <Icon x="272" y="272" width="480" height="480" color="#101114" strokeWidth={2.1} absoluteStrokeWidth={false} />
      </g>
    </svg>
  )
}

/* صورة مربعة بنفس شكل البلاطة (للمحتوى: حلقة، مراجعة، حكاية...) */
export function Thumb({ src, size = 56, alt = '' }) {
  return (
    <span className="tile qz-thumb" style={{ width: size, height: size }}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </span>
  )
}
